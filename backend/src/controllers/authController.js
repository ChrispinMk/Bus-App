import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { sequelize, User, Passenger } from '../models/index.js';
import { HttpError } from '../utils/errors.js';

const publicUser = (u) => ({ id: u.id, fullName: u.fullName, email: u.email, role: u.role });
const sign = (user) => jwt.sign(
  { sub: String(user.id), ver: user.tokenVersion },
  env.jwtSecret,
  { algorithm: 'HS256', expiresIn: env.jwtExpiresIn },
);
// Haché factice : la réponse prend le même temps que l'e-mail existe ou non
const DUMMY_HASH = bcrypt.hashSync('mot-de-passe-factice', 12);

export async function register(req, res) {
  const { fullName, email, password } = req.body;
  if (await User.findOne({ where: { email } })) throw new HttpError(409, 'Cet e-mail est déjà utilisé');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await sequelize.transaction(async (transaction) => {
    // Le rôle est toujours « user » : impossible de s'inscrire comme administrateur
    const created = await User.create({ fullName, email, passwordHash, role: 'user' }, { transaction });
    await Passenger.create({ userId: created.id, fullName }, { transaction });
    return created;
  });
  res.status(201).json({ token: sign(user), user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.scope('withSecrets').findOne({ where: { email } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) throw new HttpError(401, 'E-mail ou mot de passe incorrect');
  res.json({ token: sign(user), user: publicUser(user) });
}

export async function logout(req, res) {
  await req.user.increment('tokenVersion');
  res.status(204).end();
}

export const me = (req, res) => res.json(publicUser(req.user));
