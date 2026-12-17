import { HttpError } from '../utils/errors.js';

const parse = (schema, value, status) => {
  const result = schema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    throw new HttpError(status, 'Données invalides', details);
  }
  return result.data;
};

/** Valide le corps de la requête (422 si invalide) */
export const validate = (schema) => (req, res, next) => {
  req.body = parse(schema, req.body ?? {}, 422);
  next();
};

/** Valide les paramètres d'URL (400 si invalides) ; résultat dans req.filters */
export const validateQuery = (schema) => (req, res, next) => {
  req.filters = parse(schema, req.query, 400);
  next();
};
