// CRUD générique partagé par les entités simples (stations ; base des véhicules)
import { findOr404 } from '../utils/errors.js';
import { pageParams, paginated, searchWhere } from '../utils/pagination.js';

export function crudController(model, { label, searchFields, order, filters = () => ({}) }) {
  return {
    async list(req, res) {
      const paging = pageParams(req.filters);
      const { rows, count } = await model.findAndCountAll({
        where: { ...searchWhere(req.filters.q, searchFields), ...filters(req.filters) },
        order,
        limit: paging.limit,
        offset: paging.offset,
      });
      res.json(paginated(rows, count, paging));
    },
    async get(req, res) {
      res.json(await findOr404(model, req.params.id, label));
    },
    async create(req, res) {
      res.status(201).json(await model.create(req.body));
    },
    async update(req, res) {
      const item = await findOr404(model, req.params.id, label);
      res.json(await item.update(req.body));
    },
    async remove(req, res) {
      await (await findOr404(model, req.params.id, label)).destroy();
      res.status(204).end();
    },
  };
}
