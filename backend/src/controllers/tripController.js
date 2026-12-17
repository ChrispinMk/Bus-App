import * as trips from '../services/tripService.js';
import { pageParams, paginated } from '../utils/pagination.js';

export async function list(req, res) {
  const paging = pageParams(req.filters);
  const result = await trips.searchTrips(req.filters, paging);
  res.json(paginated(result.trips, result.total, paging));
}

export async function get(req, res) {
  const from = Number(req.query.from) || undefined;
  const to = Number(req.query.to) || undefined;
  res.json(await trips.getTrip(req.params.id, from && to ? from : undefined, from && to ? to : undefined));
}

export async function create(req, res) {
  const trip = await trips.createTrip(req.body);
  res.status(201).json(await trips.getTrip(trip.id));
}

export async function update(req, res) {
  await trips.updateTrip(req.params.id, req.body);
  res.json(await trips.getTrip(req.params.id));
}

export async function remove(req, res) {
  await trips.deleteTrip(req.params.id);
  res.status(204).end();
}

export async function stats(req, res) {
  const paging = pageParams(req.query);
  const result = await trips.occupancyStats(paging);
  res.json(paginated(result.rows, result.total, paging));
}
