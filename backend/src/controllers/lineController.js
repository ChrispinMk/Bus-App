// Une ligne est enregistrée avec la liste ordonnée de ses arrêts
import { sequelize, Line, LineStop, Station, Trip, Reservation } from '../models/index.js';
import { HttpError, findOr404 } from '../utils/errors.js';
import { pageParams, paginated, searchWhere } from '../utils/pagination.js';

const withStops = {
  include: [{ model: LineStop, as: 'stops', include: [{ model: Station, as: 'station' }] }],
  order: [['code', 'ASC'], [{ model: LineStop, as: 'stops' }, 'position', 'ASC']],
};

const saveStops = (lineId, stops, transaction) =>
  LineStop.bulkCreate(stops.map((stop, i) => ({ ...stop, lineId, position: i + 1 })), { transaction });

export async function list(req, res) {
  const paging = pageParams(req.filters);
  const { rows, count } = await Line.findAndCountAll({
    where: searchWhere(req.filters.q, ['code', 'name']),
    ...withStops,
    distinct: true,
    limit: paging.limit,
    offset: paging.offset,
  });
  res.json(paginated(rows, count, paging));
}

export const get = async (req, res) =>
  res.json(await findOr404(Line, req.params.id, 'Ligne', withStops));

export async function create(req, res) {
  const { stops, ...data } = req.body;
  const line = await sequelize.transaction(async (transaction) => {
    const created = await Line.create(data, { transaction });
    await saveStops(created.id, stops, transaction);
    return created;
  });
  res.status(201).json(await Line.findByPk(line.id, withStops));
}

export async function update(req, res) {
  const { stops, ...data } = req.body;
  await sequelize.transaction(async (transaction) => {
    const line = await findOr404(Line, req.params.id, 'Ligne', { transaction, lock: transaction.LOCK.UPDATE });
    const current = await LineStop.findAll({ where: { lineId: line.id }, order: [['position', 'ASC']], transaction });
    const key = (list) => JSON.stringify(list.map((s) => [s.stationId, s.distanceKm, s.minutesFromStart]));
    if (key(current) !== key(stops)) {
      // Modifier l'itinéraire fausserait les billets déjà vendus.
      // Le verrou sur les trajets bloque les ventes pendant la vérification.
      await Trip.findAll({ where: { lineId: line.id }, order: [['id', 'ASC']], transaction, lock: transaction.LOCK.UPDATE });
      const booked = await Reservation.count({
        include: [{ model: Trip, as: 'trip', where: { lineId: line.id }, required: true }],
        where: { status: 'confirmed' },
        transaction,
      });
      if (booked) throw new HttpError(409, 'Arrêts non modifiables : des réservations existent sur cette ligne');
      await LineStop.destroy({ where: { lineId: line.id }, transaction });
      await saveStops(line.id, stops, transaction);
    }
    await line.update(data, { transaction });
  });
  res.json(await Line.findByPk(req.params.id, withStops));
}

export async function remove(req, res) {
  const line = await findOr404(Line, req.params.id, 'Ligne');
  await line.destroy(); // les arrêts sont supprimés en cascade ; refusé si des trajets existent
  res.status(204).end();
}
