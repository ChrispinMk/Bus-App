import { Op } from 'sequelize';

/** Lit ?page=&limit= (limit plafonnée à 100) */
export function pageParams(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  return { page, limit, offset: (page - 1) * limit };
}

export const paginated = (rows, total, { page, limit }) => ({
  data: rows,
  meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
});

/** Filtre « contient » insensible à la casse ; les jokers % et _ sont échappés */
export function searchWhere(term, fields) {
  if (!term) return {};
  const pattern = `%${String(term).replace(/[\\%_]/g, '\\$&')}%`;
  return { [Op.or]: fields.map((field) => ({ [field]: { [Op.iLike]: pattern } })) };
}
