import { Sequelize } from 'sequelize';
import env from './env.js';

export default new Sequelize(env.databaseUrl, {
  dialect: 'postgres',
  logging: false,
  define: { underscored: true },
});
