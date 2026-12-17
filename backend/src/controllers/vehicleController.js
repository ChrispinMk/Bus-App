// CRUD des véhicules, avec protection des sièges déjà vendus
import { Op } from 'sequelize';
import { sequelize, Vehicle, Trip, Ticket } from '../models/index.js';
import { HttpError, findOr404 } from '../utils/errors.js';
import { crudController } from './crudController.js';

const base = crudController(Vehicle, {
  label: 'Véhicule',
  searchFields: ['plateNumber', 'model'],
  order: [['id', 'ASC']],
  filters: ({ minCapacity }) => (minCapacity ? { capacity: { [Op.gte]: minCapacity } } : {}),
});

async function update(req, res) {
  const vehicle = await sequelize.transaction(async (transaction) => {
    // On verrouille d'abord les trajets à venir : aucune vente pendant la vérification
    const trips = await Trip.findAll({
      where: { vehicleId: req.params.id, status: 'scheduled', departureAt: { [Op.gt]: new Date() } },
      order: [['id', 'ASC']],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    const item = await findOr404(Vehicle, req.params.id, 'Véhicule', { transaction });
    const tooHigh = await Ticket.count({
      where: { tripId: trips.map((t) => t.id), status: 'active', seatNumber: { [Op.gt]: req.body.capacity } },
      transaction,
    });
    if (tooHigh) throw new HttpError(409, 'Capacité trop faible : des sièges au-delà sont déjà vendus');
    return item.update(req.body, { transaction });
  });
  res.json(vehicle);
}

export default { ...base, update };
