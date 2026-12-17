// Schémas de validation côté serveur (Zod), messages en français
import { z } from 'zod';

z.config(z.locales.fr());

const text = (min, max) => z.string().trim()
  .min(min, `Au moins ${min} caractère(s)`).max(max, `Au plus ${max} caractères`);
const id = z.number().int().positive();
const email = z.string().trim().toLowerCase().pipe(z.email('Adresse e-mail invalide').max(150));
const password = z.string()
  .min(8, 'Au moins 8 caractères').max(72, 'Au plus 72 caractères')
  .regex(/[A-Z]/, 'Au moins une majuscule').regex(/[0-9]/, 'Au moins un chiffre');
const phone = z.string().trim().regex(/^\+?[0-9 ]{6,20}$/, 'Numéro de téléphone invalide').nullable().optional();
const dateTime = z.iso.datetime({ offset: true, message: 'Date ISO attendue, ex. 2026-12-20T07:00:00+02:00' });

export const registerSchema = z.strictObject({ fullName: text(2, 100), email, password });
export const loginSchema = z.strictObject({ email, password: z.string().min(1, 'Mot de passe requis').max(72) });
export const userSchema = z.strictObject({ fullName: text(2, 100), email, role: z.enum(['admin', 'user']) });
export const newUserSchema = userSchema.extend({ password });
export const passengerSchema = z.strictObject({ fullName: text(2, 100), phone });
export const stationSchema = z.strictObject({ name: text(2, 100), city: text(2, 100), address: z.string().trim().max(200).nullable().optional() });
export const vehicleSchema = z.strictObject({ plateNumber: text(3, 20), model: text(2, 80), capacity: z.number().int().min(1).max(100) });

export const lineSchema = z.strictObject({
  code: text(1, 20),
  name: text(2, 120),
  pricePerKm: z.number().positive().max(100000),
  stops: z.array(z.strictObject({
    stationId: id,
    distanceKm: z.number().min(0).max(100000),
    minutesFromStart: z.number().int().min(0).max(10000),
  })).min(2, 'Une ligne comporte au moins deux arrêts').max(50),
}).superRefine((line, ctx) => {
  const fail = (index, field, message) => ctx.addIssue({ code: 'custom', path: ['stops', index, field], message });
  const seen = new Set();
  line.stops.forEach((stop, i) => {
    if (seen.has(stop.stationId)) fail(i, 'stationId', 'Station en double');
    seen.add(stop.stationId);
    const previous = line.stops[i - 1];
    if (!previous && (stop.distanceKm !== 0 || stop.minutesFromStart !== 0)) fail(i, 'distanceKm', 'Le premier arrêt commence à 0 km et 0 min');
    if (previous && stop.distanceKm <= previous.distanceKm) fail(i, 'distanceKm', 'La distance doit augmenter');
    if (previous && stop.minutesFromStart <= previous.minutesFromStart) fail(i, 'minutesFromStart', 'La durée doit augmenter');
  });
});

export const tripSchema = z.strictObject({
  lineId: id, vehicleId: id, departureAt: dateTime,
  status: z.enum(['scheduled', 'cancelled']).optional(),
});

const seat = z.strictObject({ passengerId: id, seatNumber: z.number().int().min(1).max(100) });
export const reservationSchema = z.strictObject({
  tripId: id, fromStationId: id, toStationId: id,
  seats: z.array(seat).min(1, 'Choisissez au moins un siège').max(6, 'Six places maximum par réservation'),
}).superRefine((r, ctx) => {
  for (const [field, message] of [['seatNumber', 'Siège demandé deux fois'], ['passengerId', 'Passager présent deux fois']]) {
    if (new Set(r.seats.map((s) => s[field])).size !== r.seats.length) {
      ctx.addIssue({ code: 'custom', path: ['seats'], message });
    }
  }
});
export const ticketSchema = seat;

const page = { page: z.string().optional(), limit: z.string().optional() };
const queryId = z.coerce.number().int().positive().optional();
const day = z.iso.date('Date attendue au format AAAA-MM-JJ').optional();
export const listQuery = z.object({ ...page, q: z.string().max(100).optional() });
export const stationQuery = listQuery.extend({ city: z.string().max(100).optional() });
export const userQuery = listQuery.extend({ role: z.enum(['admin', 'user']).optional() });
export const vehicleQuery = listQuery.extend({ minCapacity: queryId });
export const tripQuery = z.object({
  ...page, from: queryId, to: queryId, date: day, lineId: queryId,
  status: z.enum(['scheduled', 'cancelled']).optional(),
}).refine((f) => Boolean(f.from) === Boolean(f.to), { path: ['to'], message: 'Indiquez le départ ET l’arrivée' });
export const reservationQuery = z.object({
  ...page, status: z.enum(['confirmed', 'cancelled']).optional(), tripId: queryId, userId: queryId,
});
