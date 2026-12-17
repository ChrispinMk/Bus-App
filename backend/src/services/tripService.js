// Règles métier des trajets : recherche, planification, statistiques
import { Op } from 'sequelize';
import { sequelize, Trip, Line, LineStop, Station, Vehicle, Ticket, Reservation } from '../models/index.js';
import { HttpError, findOr404, notFound } from '../utils/errors.js';
import { addMinutes, dayBounds } from '../utils/time.js';
import { priceFor } from './pricing.js';

export const tripInclude = [
  { model: Line, as: 'line', include: [{ model: LineStop, as: 'stops', include: [{ model: Station, as: 'station' }] }] },
  { model: Vehicle, as: 'vehicle' },
];

/** Nombre de sièges occupés pour chaque trajet demandé */
export async function occupiedByTrip(tripIds, transaction) {
  const rows = await Ticket.count({
    where: { tripId: tripIds, status: 'active' }, group: ['tripId'], transaction,
  });
  return new Map(rows.map((r) => [r.tripId, Number(r.count)]));
}

/** Construit la vue d'un trajet, éventuellement pour un tronçon from → to */
export function presentTrip(trip, occupied, from, to) {
  const stops = [...trip.line.stops].sort((a, b) => a.position - b.position);
  const origin = from ? stops.find((s) => s.stationId === from) : stops[0];
  const destination = to ? stops.find((s) => s.stationId === to) : stops.at(-1);
  const departureAt = addMinutes(trip.departureAt, origin.minutesFromStart);
  return {
    id: trip.id,
    status: trip.status,
    tripDepartureAt: trip.departureAt,
    departureAt,
    arrivalAt: addMinutes(trip.departureAt, destination.minutesFromStart),
    line: { id: trip.line.id, code: trip.line.code, name: trip.line.name },
    vehicle: trip.vehicle,
    origin: origin.station,
    destination: destination.station,
    price: priceFor(trip.line, origin, destination),
    capacity: trip.vehicle.capacity,
    occupiedSeats: occupied,
    availableSeats: trip.vehicle.capacity - occupied,
    isFull: occupied >= trip.vehicle.capacity,
    stops: stops.map((s) => ({
      station: s.station,
      distanceKm: s.distanceKm,
      time: addMinutes(trip.departureAt, s.minutesFromStart),
    })),
  };
}

/** Recherche « je veux aller d'ici à là-bas, ce jour-là » */
export async function searchTrips({ from, to, date, lineId, status }, { offset, limit }) {
  if (from && from === to) throw new HttpError(422, 'Le départ et l’arrivée doivent être différents');

  const conditions = [];
  const replacements = {};
  if (lineId) conditions.push('t.line_id = :lineId');
  if (status) conditions.push('t.status = :status');
  Object.assign(replacements, { lineId, status, from, to, limit, offset });

  // Heure de passage à la station de départ (et non au terminus d'origine)
  let departure = 't.departure_at';
  let join = '';
  if (from) {
    join = `JOIN line_stops a ON a.line_id = t.line_id AND a.station_id = :from
            JOIN line_stops b ON b.line_id = t.line_id AND b.station_id = :to AND b.position > a.position`;
    departure = "(t.departure_at + a.minutes_from_start * interval '1 minute')";
    // Un voyageur ne doit voir que des départs encore à venir
    conditions.push(`${departure} > now()`);
  }
  if (date) {
    [replacements.start, replacements.end] = dayBounds(date);
    conditions.push(`${departure} BETWEEN :start AND :end`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  // Requête préparée : les valeurs passent par « replacements », jamais par concaténation
  const rows = await sequelize.query(
    `SELECT t.id, count(*) OVER() AS total FROM trips t ${join} ${where}
     ORDER BY ${departure}, t.id LIMIT :limit OFFSET :offset`,
    { replacements, type: sequelize.QueryTypes.SELECT },
  );
  const ids = rows.map((r) => r.id);
  const trips = await Trip.findAll({ where: { id: ids }, include: tripInclude });
  const occupied = await occupiedByTrip(ids);
  const byId = new Map(trips.map((t) => [t.id, t]));
  return {
    total: rows.length ? Number(rows[0].total) : 0,
    trips: ids.map((id) => presentTrip(byId.get(id), occupied.get(id) || 0, from, to)),
  };
}

export async function getTrip(id, from, to) {
  const trip = await findOr404(Trip, id, 'Trajet', { include: tripInclude });
  if (from) {
    const stops = trip.line.stops;
    const a = stops.find((s) => s.stationId === from);
    const b = stops.find((s) => s.stationId === to);
    if (!a || !b || a.position >= b.position) throw notFound('Tronçon');
  }
  const occupied = await occupiedByTrip([trip.id]);
  const tickets = await Ticket.findAll({ where: { tripId: trip.id, status: 'active' }, attributes: ['seatNumber'] });
  return {
    ...presentTrip(trip, occupied.get(trip.id) || 0, from, to),
    takenSeats: tickets.map((t) => t.seatNumber).sort((x, y) => x - y),
  };
}

/** Refuse qu'un même véhicule effectue deux trajets en même temps */
async function checkVehicleFree({ lineId, vehicleId, departureAt }, ignoreTripId, transaction) {
  // Le verrou sur le véhicule sérialise les planifications simultanées
  const vehicle = await Vehicle.findByPk(vehicleId, { transaction, lock: transaction.LOCK.UPDATE });
  if (!vehicle) throw new HttpError(422, 'Véhicule inconnu');
  const stops = await LineStop.findAll({ where: { lineId }, transaction });
  if (!stops.length) throw new HttpError(422, 'Ligne inconnue');

  const start = new Date(departureAt);
  const end = addMinutes(start, Math.max(...stops.map((s) => s.minutesFromStart)));
  const [conflict] = await sequelize.query(
    `SELECT t.id FROM trips t
     JOIN (SELECT line_id, max(minutes_from_start) AS duration FROM line_stops GROUP BY line_id) d
       ON d.line_id = t.line_id
     WHERE t.vehicle_id = :vehicleId AND t.status = 'scheduled' AND t.id <> :ignore
       AND t.departure_at < :end AND t.departure_at + d.duration * interval '1 minute' > :start
     LIMIT 1`,
    { replacements: { vehicleId, ignore: ignoreTripId, start, end }, type: sequelize.QueryTypes.SELECT, transaction },
  );
  if (conflict) throw new HttpError(409, `Ce véhicule est déjà affecté au trajet n°${conflict.id} à cet horaire`);
  return vehicle;
}

export function createTrip(data) {
  if (new Date(data.departureAt) <= new Date()) throw new HttpError(422, 'Le départ doit être dans le futur');
  return sequelize.transaction(async (transaction) => {
    await checkVehicleFree(data, 0, transaction);
    return Trip.create({ ...data, status: 'scheduled' }, { transaction });
  });
}

export async function cancelBookings(tripId, transaction) {
  await Ticket.update({ status: 'cancelled' }, { where: { tripId, status: 'active' }, transaction });
  await Reservation.update({ status: 'cancelled' }, { where: { tripId, status: 'confirmed' }, transaction });
}

export function updateTrip(id, data) {
  return sequelize.transaction(async (transaction) => {
    // Même verrou que la réservation : pas de vente pendant la modification
    const trip = await findOr404(Trip, id, 'Trajet', { transaction, lock: transaction.LOCK.UPDATE });
    const status = data.status ?? trip.status;
    if (trip.status === 'cancelled' && status === 'scheduled') {
      throw new HttpError(409, 'Un trajet annulé ne peut pas être réactivé : créez-en un nouveau');
    }
    const sold = await Ticket.findAll({ where: { tripId: trip.id, status: 'active' }, transaction });
    if (status === 'scheduled') {
      const moved = data.lineId !== trip.lineId || new Date(data.departureAt).getTime() !== trip.departureAt.getTime();
      if (sold.length && moved) throw new HttpError(409, 'Des billets sont vendus : la ligne et l’horaire sont figés');
      const vehicle = await checkVehicleFree(data, trip.id, transaction);
      if (sold.some((t) => t.seatNumber > vehicle.capacity)) {
        throw new HttpError(409, 'Ce véhicule est trop petit pour les sièges déjà vendus');
      }
    } else {
      await cancelBookings(trip.id, transaction);
    }
    return trip.update({ ...data, status }, { transaction });
  });
}

export function deleteTrip(id) {
  return sequelize.transaction(async (transaction) => {
    const trip = await findOr404(Trip, id, 'Trajet', { transaction, lock: transaction.LOCK.UPDATE });
    if (await Reservation.count({ where: { tripId: trip.id }, transaction })) {
      throw new HttpError(409, 'Des réservations existent : annulez le trajet au lieu de le supprimer');
    }
    await trip.destroy({ transaction });
  });
}

/** Taux de remplissage par trajet */
export async function occupancyStats({ offset, limit }) {
  const rows = await sequelize.query(
    `SELECT t.id AS "tripId", l.code AS "lineCode", l.name AS "lineName",
            t.departure_at AS "departureAt", t.status, v.capacity,
            count(k.id)::int AS "occupiedSeats",
            round(100.0 * count(k.id) / v.capacity, 1)::float AS "fillRate",
            count(*) OVER()::int AS total
     FROM trips t
     JOIN lines l ON l.id = t.line_id
     JOIN vehicles v ON v.id = t.vehicle_id
     LEFT JOIN tickets k ON k.trip_id = t.id AND k.status = 'active'
     GROUP BY t.id, l.id, v.id
     ORDER BY "fillRate" DESC, t.departure_at, t.id
     LIMIT :limit OFFSET :offset`,
    { replacements: { limit, offset }, type: sequelize.QueryTypes.SELECT },
  );
  return { total: rows[0]?.total ?? 0, rows: rows.map(({ total, ...row }) => row) };
}
