'use strict';
// Schéma initial : 9 tables, clés étrangères et contraintes d'intégrité

module.exports = {
  async up(queryInterface, Sequelize) {
    const { INTEGER, STRING, DATE, DECIMAL, ENUM } = Sequelize;
    const id = { type: INTEGER, primaryKey: true, autoIncrement: true };
    const stamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    };
    const fk = (table, onDelete = 'RESTRICT') => ({
      type: INTEGER, allowNull: false, references: { model: table, key: 'id' }, onDelete, onUpdate: 'CASCADE',
    });
    const required = (type) => ({ type, allowNull: false });

    await queryInterface.sequelize.transaction(async (transaction) => {
      const create = (name, columns) =>
        queryInterface.createTable(name, { id, ...columns, ...stamps }, { transaction });
      const sql = (query) => queryInterface.sequelize.query(query, { transaction });

      await create('users', {
        full_name: required(STRING(100)),
        email: { ...required(STRING(150)), unique: true },
        password_hash: required(STRING(100)),
        role: { ...required(ENUM('admin', 'user')), defaultValue: 'user' },
        // Incrémenté à la déconnexion : les anciens jetons deviennent invalides
        token_version: { ...required(INTEGER), defaultValue: 0 },
      });
      await create('passengers', {
        user_id: fk('users', 'CASCADE'),
        full_name: required(STRING(100)),
        phone: { type: STRING(20), allowNull: true },
      });
      await create('stations', {
        name: { ...required(STRING(100)), unique: true },
        city: required(STRING(100)),
        address: { type: STRING(200), allowNull: true },
      });
      await create('lines', {
        code: { ...required(STRING(20)), unique: true },
        name: required(STRING(120)),
        price_per_km: required(DECIMAL(10, 2)),
      });
      await create('line_stops', {
        line_id: fk('lines', 'CASCADE'),
        station_id: fk('stations'),
        position: required(INTEGER),
        distance_km: required(DECIMAL(7, 1)),
        minutes_from_start: required(INTEGER),
      });
      await create('vehicles', {
        plate_number: { ...required(STRING(20)), unique: true },
        model: required(STRING(80)),
        capacity: required(INTEGER),
      });
      await create('trips', {
        line_id: fk('lines'),
        vehicle_id: fk('vehicles'),
        departure_at: required(DATE),
        status: { ...required(ENUM('scheduled', 'cancelled')), defaultValue: 'scheduled' },
      });
      await create('reservations', {
        user_id: fk('users'),
        trip_id: fk('trips'),
        from_station_id: fk('stations'),
        to_station_id: fk('stations'),
        unit_price: required(DECIMAL(10, 2)),
        status: { ...required(ENUM('confirmed', 'cancelled')), defaultValue: 'confirmed' },
      });
      await create('tickets', {
        reservation_id: fk('reservations', 'CASCADE'),
        trip_id: fk('trips'),
        passenger_id: fk('passengers'),
        seat_number: required(INTEGER),
        number: { ...required(STRING(30)), unique: true },
        status: { ...required(ENUM('active', 'cancelled')), defaultValue: 'active' },
      });

      await sql('ALTER TABLE line_stops ADD CONSTRAINT line_stops_position_unique UNIQUE (line_id, position)');
      await sql('ALTER TABLE line_stops ADD CONSTRAINT line_stops_station_unique UNIQUE (line_id, station_id)');
      await sql('ALTER TABLE vehicles ADD CONSTRAINT vehicles_capacity_check CHECK (capacity BETWEEN 1 AND 100)');
      await sql('ALTER TABLE lines ADD CONSTRAINT lines_price_check CHECK (price_per_km > 0)');
      await sql('ALTER TABLE tickets ADD CONSTRAINT tickets_seat_check CHECK (seat_number >= 1)');
      // LA règle la plus importante : un siège = une seule personne par trajet.
      // L'index est partiel : un siège annulé redevient libre.
      await sql("CREATE UNIQUE INDEX tickets_one_person_per_seat ON tickets (trip_id, seat_number) WHERE status = 'active'");
      await sql('CREATE INDEX trips_departure_idx ON trips (departure_at)');
      await sql('CREATE SEQUENCE ticket_number_seq');
    });
  },

  async down(queryInterface) {
    for (const table of ['tickets', 'reservations', 'trips', 'vehicles', 'line_stops', 'lines', 'stations', 'passengers', 'users']) {
      await queryInterface.dropTable(table);
    }
    await queryInterface.sequelize.query('DROP SEQUENCE IF EXISTS ticket_number_seq');
    for (const type of ['enum_users_role', 'enum_trips_status', 'enum_reservations_status', 'enum_tickets_status']) {
      await queryInterface.sequelize.query(`DROP TYPE IF EXISTS ${type}`);
    }
  },
};
