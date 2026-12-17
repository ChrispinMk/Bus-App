import app from './app.js';
import env from './config/env.js';
import { sequelize } from './models/index.js';

await sequelize.authenticate(); // échoue immédiatement si la base est injoignable
app.listen(env.port, () => console.log(`API bus-app sur http://localhost:${env.port}/api/v1 (docs : /api/docs)`));
