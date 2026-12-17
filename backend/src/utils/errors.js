// Erreur métier portant un code HTTP
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const notFound = (what = 'Ressource') => new HttpError(404, `${what} introuvable`);

/** Cherche un enregistrement par clé primaire, sinon 404 */
export async function findOr404(model, id, what, options) {
  const item = await model.findByPk(id, options);
  if (!item) throw notFound(what);
  return item;
}
