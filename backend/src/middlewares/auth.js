import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { User } from '../models/index.js';
import { HttpError } from '../utils/errors.js';

/** Vérifie le jeton « Authorization: Bearer ... » et charge l'utilisateur */
export async function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Authentification requise');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Jeton invalide ou expiré');
  }
  const user = await User.scope('withSecrets').findByPk(payload.sub);
  if (!user || user.tokenVersion !== payload.ver) throw new HttpError(401, 'Session terminée, reconnectez-vous');

  req.user = user;
  next();
}

/** Réserve une route à certains rôles */
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new HttpError(403, 'Accès réservé à l’administrateur');
  next();
};

export const adminOnly = [authenticate, authorize('admin')];
