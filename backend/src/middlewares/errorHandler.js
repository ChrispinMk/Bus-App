import { HttpError } from '../utils/errors.js';

/** Point unique de traduction des erreurs en réponses JSON */
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof HttpError) {
    return res.status(error.status).json({ error: error.message, details: error.details });
  }
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON mal formé' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Requête trop volumineuse' });
  if (error.name === 'SequelizeUniqueConstraintError') {
    const seat = error.parent?.constraint === 'tickets_one_person_per_seat';
    return res.status(409).json({ error: seat ? 'Ce siège vient d’être pris' : 'Cette valeur existe déjà' });
  }
  if (error.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({ error: 'Suppression impossible : élément utilisé ailleurs' });
  }
  console.error(error);
  return res.status(500).json({ error: 'Erreur interne du serveur' });
}
