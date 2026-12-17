// Chaque utilisateur gère ses propres passagers ; l'administrateur les voit tous
import { Passenger } from '../models/index.js';
import { notFound, HttpError } from '../utils/errors.js';
import { pageParams, paginated, searchWhere } from '../utils/pagination.js';

const scope = (user) => (user.role === 'admin' ? {} : { userId: user.id });

async function findOwned(req) {
  // Un passager d'un autre compte répond 404 pour ne pas révéler son existence
  const passenger = await Passenger.findOne({ where: { id: req.params.id, ...scope(req.user) } });
  if (!passenger) throw notFound('Passager');
  return passenger;
}

export async function list(req, res) {
  const paging = pageParams(req.filters);
  const { rows, count } = await Passenger.findAndCountAll({
    where: { ...scope(req.user), ...searchWhere(req.filters.q, ['fullName', 'phone']) },
    order: [['fullName', 'ASC'], ['id', 'ASC']],
    limit: paging.limit,
    offset: paging.offset,
  });
  res.json(paginated(rows, count, paging));
}

export const get = async (req, res) => res.json(await findOwned(req));
export const create = async (req, res) =>
  res.status(201).json(await Passenger.create({ ...req.body, userId: req.user.id }));
export const update = async (req, res) => res.json(await (await findOwned(req)).update(req.body));

export async function remove(req, res) {
  const passenger = await findOwned(req);
  try {
    await passenger.destroy();
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      throw new HttpError(409, 'Ce passager possède des billets et ne peut pas être supprimé');
    }
    throw error;
  }
  res.status(204).end();
}
