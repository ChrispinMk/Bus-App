// Tests d'intégration sur une vraie base PostgreSQL (busapp_test)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import request from 'supertest';

process.env.NODE_ENV = 'test';
const { default: app } = await import('../src/app.js');
const { sequelize } = await import('../src/models/index.js');

const api = request(app);
const url = (path) => `/api/v1${path}`;
let admin; let ali; let marie;

const call = (method, path, token, body) => {
  const r = api[method](url(path));
  if (token) r.set('Authorization', `Bearer ${token}`);
  return body ? r.send(body) : r;
};
const login = async (email, password) => (await call('post', '/auth/login', null, { email, password })).body.token;
const book = (token, passengerId, seatNumber, tripId = 2) => call('post', '/reservations', token, {
  tripId, fromStationId: 1, toStationId: 6, seats: [{ passengerId, seatNumber }],
});

before(async () => {
  const run = (cmd) => execSync(`npx sequelize-cli ${cmd} --env test`, { stdio: 'pipe' });
  run('db:migrate:undo:all'); run('db:migrate'); run('db:seed:all');
  admin = await login('admin@busapp.bi', 'Admin123!');
  ali = await login('ali@busapp.bi', 'User1234!');
  marie = await login('marie@busapp.bi', 'User1234!');
});
after(() => sequelize.close());

test('inscription : le mot de passe est haché et le rôle admin est refusé', async () => {
  const data = { fullName: 'Jean Test', email: 'jean@test.bi', password: 'Secret123' };
  assert.equal((await call('post', '/auth/register', null, { ...data, role: 'admin' })).status, 422);
  const created = await call('post', '/auth/register', null, data);
  assert.equal(created.status, 201);
  assert.equal(created.body.user.role, 'user');
  assert.equal(created.body.user.passwordHash, undefined);
  const [rows] = await sequelize.query("SELECT password_hash FROM users WHERE email = 'jean@test.bi'");
  assert.match(rows[0].password_hash, /^\$2[aby]\$12\$/);
  assert.equal((await call('post', '/auth/register', null, data)).status, 409);
});

test('mauvais mot de passe : 401 ; déconnexion : jeton invalidé', async () => {
  assert.equal((await call('post', '/auth/login', null, { email: 'ali@busapp.bi', password: 'faux' })).status, 401);
  const token = await login('jean@test.bi', 'Secret123');
  assert.equal((await call('post', '/auth/logout', token)).status, 204);
  assert.equal((await call('get', '/auth/me', token)).status, 401);
});

test('seul l’administrateur modifie les bus et les horaires', async () => {
  const bus = { plateNumber: 'Z0000Z', model: 'Test', capacity: 10 };
  assert.equal((await call('post', '/vehicles', null, bus)).status, 401);
  assert.equal((await call('post', '/vehicles', ali, bus)).status, 403);
  assert.equal((await call('delete', '/trips/3', ali)).status, 403);
  assert.equal((await call('post', '/vehicles', admin, bus)).status, 201);
});

test('recherche d’un voyage avec prix selon la distance', async () => {
  const trip = (await call('get', '/trips/2')).body;
  const date = trip.departureAt.slice(0, 10);
  const res = await call('get', `/trips?from=1&to=6&date=${date}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.meta.total, 1);
  assert.equal(res.body.data[0].price, 12500);
  assert.equal((await call('get', `/trips?from=6&to=1&date=${date}`)).body.meta.total, 0);
  assert.equal((await call('get', '/trips?from=1')).status, 400);
});

test('UN SIÈGE = UNE PERSONNE : Marie ne peut pas prendre le siège d’Ali', async () => {
  const first = await book(ali, 1, 5);
  assert.equal(first.status, 201);
  assert.match(first.body.tickets[0].number, /^BUS-\d{4}-\d{6}$/);
  const second = await book(marie, 2, 5);
  assert.equal(second.status, 409);
  assert.match(second.body.error, /déjà réservé/);
});

test('accès concurrents : 10 demandes simultanées, un seul gagnant', async () => {
  const passengers = [];
  for (let i = 0; i < 10; i += 1) {
    passengers.push((await call('post', '/passengers', ali, { fullName: `Passager ${i}` })).body.id);
  }
  const results = await Promise.all(passengers.map((id) => book(ali, id, 20)));
  assert.equal(results.filter((r) => r.status === 201).length, 1);
  assert.equal(results.filter((r) => r.status === 409).length, 9);
  const [rows] = await sequelize.query("SELECT count(*)::int AS n FROM tickets WHERE trip_id = 2 AND seat_number = 20 AND status = 'active'");
  assert.equal(rows[0].n, 1);
});

test('la base refuse elle-même un doublon de siège', async () => {
  await assert.rejects(sequelize.query(`INSERT INTO tickets (reservation_id, trip_id, passenger_id, seat_number, number, status)
    SELECT reservation_id, trip_id, passenger_id, seat_number, 'DOUBLON', 'active' FROM tickets WHERE status = 'active' LIMIT 1`),
  { name: 'SequelizeUniqueConstraintError' });
});

test('annulation : la place est libérée ; un autre compte ne peut pas y toucher', async () => {
  const mine = (await book(ali, 1, 8, 7)).body;
  assert.equal((await call('delete', `/reservations/${mine.id}`, marie)).status, 404);
  assert.equal((await call('get', `/tickets/${mine.tickets[0].id}`, marie)).status, 404);
  assert.equal((await call('delete', `/reservations/${mine.id}`, ali)).status, 200);
  assert.equal((await call('delete', `/reservations/${mine.id}`, ali)).status, 409);
  assert.equal((await book(marie, 2, 8, 7)).status, 201);
});

test('billet avec QR code et changement de siège', async () => {
  const ticket = (await book(marie, 2, 9, 12)).body.tickets[0];
  const detail = await call('get', `/tickets/${ticket.id}`, marie);
  assert.match(detail.body.qrCode, /^data:image\/png;base64,/);
  const moved = await call('put', `/tickets/${ticket.id}`, marie, { passengerId: 2, seatNumber: 10 });
  assert.equal(moved.body.seatNumber, 10);
});

test('bus complet et capacité contrôlés', async () => {
  const bus = (await call('post', '/vehicles', admin, { plateNumber: 'MINI1', model: 'Mini', capacity: 1 })).body;
  const trip = (await call('post', '/trips', admin, { lineId: 2, vehicleId: bus.id, departureAt: '2030-01-01T07:00:00+02:00' })).body;
  assert.equal((await book(ali, 1, 2, trip.id)).status, 422);
  assert.equal((await book(ali, 1, 1, trip.id)).status, 201);
  assert.equal((await call('get', `/trips/${trip.id}`)).body.isFull, true);
  assert.equal((await book(marie, 2, 1, trip.id)).status, 409);
  const overlap = await call('post', '/trips', admin, { lineId: 2, vehicleId: bus.id, departureAt: '2030-01-01T08:00:00+02:00' });
  assert.equal(overlap.status, 409);
  assert.equal((await call('delete', `/trips/${trip.id}`, admin)).status, 409);
  const cancelled = await call('put', `/trips/${trip.id}`, admin,
    { lineId: 2, vehicleId: bus.id, departureAt: '2030-01-01T07:00:00+02:00', status: 'cancelled' });
  assert.equal(cancelled.body.occupiedSeats, 0);
});

test('CRUD d’une ligne, pagination, statistiques et codes d’erreur', async () => {
  const stops = [{ stationId: 1, distanceKm: 0, minutesFromStart: 0 }, { stationId: 8, distanceKm: 150, minutesFromStart: 180 }];
  const line = await call('post', '/lines', admin, { code: 'T1', name: 'Test', pricePerKm: 80, stops });
  assert.equal(line.status, 201);
  assert.equal((await call('put', `/lines/${line.body.id}`, admin, { code: 'T1', name: 'Test 2', pricePerKm: 80, stops })).body.name, 'Test 2');
  assert.equal((await call('delete', `/lines/${line.body.id}`, admin)).status, 204);
  assert.equal((await call('delete', '/stations/1', admin)).status, 409);
  const page = (await call('get', '/stations?limit=3&page=2')).body;
  assert.equal(page.data.length, 3);
  assert.equal(page.meta.total, 8);
  assert.equal((await call('get', '/stats/occupancy', admin)).status, 200);
  assert.equal((await call('get', '/stations/abc')).status, 400);
  assert.equal((await call('get', '/stations/999')).status, 404);
  assert.equal((await call('post', '/stations', admin, { name: '' })).status, 422);
  const bad = await api.post(url('/auth/login')).set('Content-Type', 'application/json').send('{');
  assert.equal(bad.status, 400);
});
