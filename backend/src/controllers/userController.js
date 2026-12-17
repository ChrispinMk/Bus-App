// Gestion des comptes (administrateur uniquement)
import bcrypt from 'bcryptjs';
import { sequelize, User, Passenger, Reservation } from '../models/index.js';
import { HttpError, findOr404 } from '../utils/errors.js';
import { pageParams, paginated, searchWhere } from '../utils/pagination.js';

export async function list(req, res) {
  const paging = pageParams(req.filters);
  const { q, role } = req.filters;
  const { rows, count } = await User.findAndCountAll({
    where: { ...searchWhere(q, ['fullName', 'email']), ...(role && { role }) },
    order: [['id', 'ASC']],
    limit: paging.limit,
    offset: paging.offset,
  });
  res.json(paginated(rows, count, paging));
}

export const get = async (req, res) => res.json(await findOr404(User, req.params.id, 'Utilisateur'));

export async function create(req, res) {
  const { password, ...data } = req.body;
  const user = await User.create({ ...data, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json(await User.findByPk(user.id));
}

export async function update(req, res) {
  const user = await findOr404(User, req.params.id, 'Utilisateur');
  if (user.id === req.user.id && req.body.role !== 'admin') {
    throw new HttpError(409, 'Vous ne pouvez pas retirer votre propre rôle d’administrateur');
  }
  await user.update(req.body);
  res.json(user);
}

export async function remove(req, res) {
  const user = await findOr404(User, req.params.id, 'Utilisateur');
  if (user.id === req.user.id) throw new HttpError(409, 'Vous ne pouvez pas supprimer votre propre compte');
  if (await Reservation.count({ where: { userId: user.id } })) {
    throw new HttpError(409, 'Suppression impossible : ce compte possède des réservations');
  }
  await sequelize.transaction(async (transaction) => {
    await Passenger.destroy({ where: { userId: user.id }, transaction });
    await user.destroy({ transaction });
  });
  res.status(204).end();
}
