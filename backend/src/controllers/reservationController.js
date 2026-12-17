import QRCode from 'qrcode';
import * as service from '../services/reservationService.js';
import { Reservation, Ticket, Trip, Line, Station, Passenger, User } from '../models/index.js';
import { notFound } from '../utils/errors.js';
import { pageParams, paginated } from '../utils/pagination.js';

const include = [
  { model: Ticket, as: 'tickets', include: [{ model: Passenger, as: 'passenger' }] },
  { model: Trip, as: 'trip', include: [{ model: Line, as: 'line' }] },
  { model: Station, as: 'fromStation' },
  { model: Station, as: 'toStation' },
  { model: User, as: 'user', attributes: ['id', 'fullName', 'email'] },
];

async function findVisible(id, user) {
  const reservation = await Reservation.findByPk(id, { include });
  if (!reservation || (user.role !== 'admin' && reservation.userId !== user.id)) throw notFound('Réservation');
  return reservation;
}

export async function list(req, res) {
  const paging = pageParams(req.filters);
  const { status, tripId, userId } = req.filters;
  const where = {
    ...(status && { status }),
    ...(tripId && { tripId }),
    // Un utilisateur ne voit que ses réservations, quel que soit le filtre demandé
    ...(req.user.role === 'admin' ? userId && { userId } : { userId: req.user.id }),
  };
  const { rows, count } = await Reservation.findAndCountAll({
    where, include, distinct: true, order: [['id', 'DESC']], limit: paging.limit, offset: paging.offset,
  });
  res.json(paginated(rows, count, paging));
}

export const get = async (req, res) => res.json(await findVisible(req.params.id, req.user));

export async function create(req, res) {
  const id = await service.createReservation(req.user.id, req.body);
  res.status(201).json(await findVisible(id, req.user));
}

export async function cancel(req, res) {
  await service.cancel(req.params.id, req.user);
  res.json(await findVisible(req.params.id, req.user));
}

export async function updateTicket(req, res) {
  res.json(await service.updateTicket(req.params.id, req.user, req.body));
}

export async function cancelTicket(req, res) {
  const { ticket } = await service.findOwnedTicket(req.params.id, req.user);
  await service.cancel(ticket.reservationId, req.user, ticket.id);
  res.json(await ticket.reload());
}

/** Billet imprimable avec QR code (bonus) */
export async function getTicket(req, res) {
  const { ticket } = await service.findOwnedTicket(req.params.id, req.user);
  const reservation = await findVisible(ticket.reservationId, req.user);
  const data = reservation.tickets.find((t) => t.id === ticket.id);
  const qrCode = await QRCode.toDataURL(JSON.stringify({
    billet: data.number, trajet: reservation.tripId, siege: data.seatNumber, statut: data.status,
  }));
  res.json({ ...data.toJSON(), qrCode });
}
