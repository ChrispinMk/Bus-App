import { readFileSync } from 'node:fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { parse } from 'yaml';
import env from './config/env.js';
import routes from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';

const openapi = parse(readFileSync(new URL('./docs/openapi.yaml', import.meta.url), 'utf8'));
const app = express();

// Derrière Nginx (Docker) : l'adresse réelle du client vient du proxy
app.set('trust proxy', env.nodeEnv === 'production' ? 1 : false);
app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use('/api/v1', routes);
app.use((req, res) => res.status(404).json({ error: 'Route introuvable' }));
app.use(errorHandler);

export default app;
