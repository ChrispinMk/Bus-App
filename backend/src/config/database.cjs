// Configuration lue par sequelize-cli (migrations et seeders)
require('dotenv').config({ quiet: true });

const base = { use_env_variable: 'DATABASE_URL', dialect: 'postgres', logging: false };

module.exports = {
  development: base,
  production: base,
  test: { ...base, use_env_variable: 'TEST_DATABASE_URL' },
};
