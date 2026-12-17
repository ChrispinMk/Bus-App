// Toutes les routes de l'API (préfixe /api/v1)
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import env from '../config/env.js';
import { Station } from '../models/index.js';
import { authenticate, adminOnly } from '../middlewares/auth.js';
import { validate, validateQuery } from '../middlewares/validate.js';
import * as s from '../validators/index.js';
import { crudController } from '../controllers/crudController.js';
import * as auth from '../controllers/authController.js';
import * as users from '../controllers/userController.js';
import * as passengers from '../controllers/passengerController.js';
import * as lines from '../controllers/lineController.js';
import * as trips from '../controllers/tripController.js';
import * as reservations from '../controllers/reservationController.js';
import vehicles from '../controllers/vehicleController.js';
import { HttpError } from '../utils/errors.js';

const router = Router();

// Les identifiants d'URL doivent être des entiers positifs
router.param('id', (req, res, next, value) => {
  if (!/^[1-9]\d{0,8}$/.test(value)) throw new HttpError(400, 'Identifiant invalide');
  next();
});

// Anti force brute sur la connexion et l'inscription
const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skip: () => env.nodeEnv === 'test',
  message: { error: 'Trop de tentatives, réessayez dans 15 minutes' },
});

router.post('/auth/register', authLimit, validate(s.registerSchema), auth.register);
router.post('/auth/login', authLimit, validate(s.loginSchema), auth.login);
router.post('/auth/logout', authenticate, auth.logout);
router.get('/auth/me', authenticate, auth.me);

/**
 * Déclare les 5 routes CRUD d'une ressource.
 * read = middlewares de lecture ([] = public), write = middlewares d'écriture.
 */
function resource(path, controller, { schema, createSchema = schema, query, read = [], write = adminOnly }) {
  router.get(path, ...read, validateQuery(query), controller.list);
  router.get(`${path}/:id`, ...read, controller.get);
  router.post(path, ...write, validate(createSchema), controller.create);
  router.put(`${path}/:id`, ...write, validate(schema), controller.update);
  router.delete(`${path}/:id`, ...write, controller.remove);
}

resource('/stations', crudController(Station, {
  label: 'Station', searchFields: ['name', 'city'], order: [['name', 'ASC']],
  filters: ({ city }) => (city ? { city } : {}),
}), { schema: s.stationSchema, query: s.stationQuery });

resource('/vehicles', vehicles, { schema: s.vehicleSchema, query: s.vehicleQuery, read: adminOnly });

resource('/lines', lines, { schema: s.lineSchema, query: s.listQuery });
resource('/trips', trips, { schema: s.tripSchema, query: s.tripQuery });
resource('/users', users, { schema: s.userSchema, createSchema: s.newUserSchema, query: s.userQuery, read: adminOnly });
resource('/passengers', passengers, { schema: s.passengerSchema, query: s.listQuery, read: [authenticate], write: [authenticate] });

router.get('/reservations', authenticate, validateQuery(s.reservationQuery), reservations.list);
router.get('/reservations/:id', authenticate, reservations.get);
router.post('/reservations', authenticate, validate(s.reservationSchema), reservations.create);
router.delete('/reservations/:id', authenticate, reservations.cancel);

router.get('/tickets/:id', authenticate, reservations.getTicket);
router.put('/tickets/:id', authenticate, validate(s.ticketSchema), reservations.updateTicket);
router.delete('/tickets/:id', authenticate, reservations.cancelTicket);

router.get('/stats/occupancy', ...adminOnly, trips.stats);

export default router;
