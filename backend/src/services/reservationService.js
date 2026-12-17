// Réservation de sièges. Deux protections contre les accès concurrents :
//  1. verrou SELECT ... FOR UPDATE sur le trajet dans une transaction ;
//  2. index unique partiel en base (tickets_one_person_per_seat).
import { sequelize, Trip, Vehicle, LineStop, Line, Passenger, Reservation, Ticket } from '../models/index.js';
import { HttpError, findOr404, notFound } from '../utils/errors.js';
import { addMinutes } from '../utils/time.js';
import { priceFor } from './pricing.js';

/** Verrouille le trajet : les réservations du même trajet passent une par une */
const lockTrip = (tripId, transaction) =>
  Trip.findByPk(tripId, { transaction, lock: transaction.LOCK.UPDATE });

async function assertOpen(trip, fromStationId, transaction) {
  if (trip.status !== 'scheduled') throw new HttpError(409, 'Ce trajet est annulé');
  const stop = await LineStop.findOne({ where: { lineId: trip.lineId, stationId: fromStationId }, transaction });
  if (addMinutes(trip.departureAt, stop?.minutesFromStart ?? 0) <= new Date()) {
    throw new HttpError(409, 'Ce bus est déjà parti');
  }
}

async function assertSeats(trip, seats, ownerId, transaction, ignoreTicketId = null) {
  const vehicle = await Vehicle.findByPk(trip.vehicleId, { transaction });
  const tooHigh = seats.find((s) => s.seatNumber > vehicle.capacity);
  if (tooHigh) throw new HttpError(422, `Le siège ${tooHigh.seatNumber} n’existe pas (bus de ${vehicle.capacity} places)`);

  const passengers = await Passenger.count({
    where: { id: seats.map((s) => s.passengerId), userId: ownerId }, transaction,
  });
  if (passengers !== seats.length) throw new HttpError(422, 'Passager inconnu pour ce compte');

  const active = (await Ticket.findAll({ where: { tripId: trip.id, status: 'active' }, transaction }))
    .filter((t) => t.id !== ignoreTicketId);
  if (active.length + seats.length > vehicle.capacity) throw new HttpError(409, 'Il n’y a plus assez de places');
  const taken = seats.filter((s) => active.some((t) => t.seatNumber === s.seatNumber)).map((s) => s.seatNumber);
  if (taken.length) throw new HttpError(409, `Siège(s) déjà réservé(s) : ${taken.join(', ')}`);
  if (seats.some((s) => active.some((t) => t.passengerId === s.passengerId))) {
    throw new HttpError(409, 'Ce passager a déjà un siège sur ce trajet');
  }
}

/** Numéro unique, ex. BUS-2026-000042 */
async function nextTicketNumber(transaction) {
  const [{ value }] = await sequelize.query("SELECT nextval('ticket_number_seq') AS value",
    { type: sequelize.QueryTypes.SELECT, transaction });
  return `BUS-${new Date().getUTCFullYear()}-${String(value).padStart(6, '0')}`;
}

export function createReservation(userId, { tripId, fromStationId, toStationId, seats }) {
  return sequelize.transaction(async (transaction) => {
    const trip = await lockTrip(tripId, transaction);
    if (!trip) throw notFound('Trajet');

    const line = await Line.findByPk(trip.lineId, { include: [{ model: LineStop, as: 'stops' }], transaction });
    const origin = line.stops.find((s) => s.stationId === fromStationId);
    const destination = line.stops.find((s) => s.stationId === toStationId);
    if (!origin || !destination || origin.position >= destination.position) {
      throw new HttpError(422, 'Ce trajet ne relie pas ces deux stations dans ce sens');
    }
    await assertOpen(trip, fromStationId, transaction);
    await assertSeats(trip, seats, userId, transaction);

    const reservation = await Reservation.create({
      userId, tripId, fromStationId, toStationId, unitPrice: priceFor(line, origin, destination),
    }, { transaction });
    for (const seat of seats) {
      await Ticket.create({
        ...seat, tripId, reservationId: reservation.id, number: await nextTicketNumber(transaction),
      }, { transaction });
    }
    return reservation.id;
  });
}

/** Trouve un billet et contrôle que l'utilisateur a le droit d'y toucher */
export async function findOwnedTicket(ticketId, user, options = {}) {
  const ticket = await findOr404(Ticket, ticketId, 'Billet', options);
  const reservation = await Reservation.findByPk(ticket.reservationId, { transaction: options.transaction });
  if (user.role !== 'admin' && reservation.userId !== user.id) throw notFound('Billet');
  return { ticket, reservation };
}

/** Changement de siège ou de passager */
export function updateTicket(ticketId, user, data) {
  return sequelize.transaction(async (transaction) => {
    const { ticket, reservation } = await findOwnedTicket(ticketId, user, { transaction });
    const trip = await lockTrip(ticket.tripId, transaction);
    await ticket.reload({ transaction });
    if (ticket.status !== 'active') throw new HttpError(409, 'Ce billet est annulé');
    await assertOpen(trip, reservation.fromStationId, transaction);
    await assertSeats(trip, [data], reservation.userId, transaction, ticket.id);
    await ticket.update(data, { transaction });
    return ticket;
  });
}

/** Annule un billet (ticketId) ou toute la réservation : les sièges redeviennent libres */
export function cancel(reservationId, user, ticketId = null) {
  return sequelize.transaction(async (transaction) => {
    const found = await Reservation.findByPk(reservationId, { transaction });
    if (!found || (user.role !== 'admin' && found.userId !== user.id)) throw notFound('Réservation');
    const trip = await lockTrip(found.tripId, transaction);
    await found.reload({ transaction });
    if (found.status === 'cancelled') throw new HttpError(409, 'Réservation déjà annulée');
    await assertOpen(trip, found.fromStationId, transaction);

    const where = { reservationId: found.id, status: 'active', ...(ticketId && { id: ticketId }) };
    const [count] = await Ticket.update({ status: 'cancelled' }, { where, transaction });
    if (!count) throw new HttpError(409, 'Billet déjà annulé');
    const left = await Ticket.count({ where: { reservationId: found.id, status: 'active' }, transaction });
    if (!left) await found.update({ status: 'cancelled' }, { transaction });
  });
}
