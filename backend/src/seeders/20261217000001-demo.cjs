
'use strict';

// Données de démonstration (Burundi).
// Les trajets sont créés à partir de demain.

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {

    // ==========================================
    // 1. PROTECTION CONTRE LES DOUBLONS
    // ==========================================

    const [existingAdmin] = await queryInterface.sequelize.query(`
      SELECT id
      FROM users
      WHERE email = 'admin@busapp.bi'
      LIMIT 1
    `);

    // Si l'administrateur existe déjà,
    // on considère que le seed a déjà été exécuté.
    if (existingAdmin.length > 0) {
      console.log(
        'Les données de démonstration existent déjà. Seed ignoré.'
      );
      return;
    }

    // Fonction d'insertion
    const insert = (table, rows) =>
      queryInterface.bulkInsert(table, rows);

    // ==========================================
    // 2. UTILISATEURS
    // ==========================================

    await insert('users', [
      {
        id: 1,
        full_name: 'Administrateur',
        email: 'admin@busapp.bi',
        password_hash: await bcrypt.hash('Admin123!', 12),
        role: 'admin'
      },
      {
        id: 2,
        full_name: 'Ali Niyonzima',
        email: 'ali@busapp.bi',
        password_hash: await bcrypt.hash('User1234!', 12),
        role: 'user'
      },
      {
        id: 3,
        full_name: 'Marie Irakoze',
        email: 'marie@busapp.bi',
        password_hash: await bcrypt.hash('User1234!', 12),
        role: 'user'
      }
    ]);

    // ==========================================
    // 3. PASSAGERS
    // ==========================================

    await insert('passengers', [
      {
        id: 1,
        user_id: 2,
        full_name: 'Ali Niyonzima',
        phone: '+257 79 000 001'
      },
      {
        id: 2,
        user_id: 3,
        full_name: 'Marie Irakoze',
        phone: '+257 79 000 002'
      }
    ]);

    // ==========================================
    // 4. GARES / STATIONS
    // ==========================================

    const stations = [
      'Bujumbura',
      'Bugarama',
      'Muramvya',
      'Gitega',
      'Kayanza',
      'Ngozi',
      'Rumonge',
      'Nyanza-Lac'
    ];

    await insert(
      'stations',
      stations.map((city, i) => ({
        id: i + 1,
        name: `Gare de ${city}`,
        city
      }))
    );

    // ==========================================
    // 5. LIGNES DE TRANSPORT
    // ==========================================

    await insert('lines', [
      {
        id: 1,
        code: 'L1',
        name: 'Bujumbura - Gitega',
        price_per_km: 100
      },
      {
        id: 2,
        code: 'L2',
        name: 'Bujumbura - Ngozi',
        price_per_km: 100
      },
      {
        id: 3,
        code: 'L3',
        name: 'Bujumbura - Nyanza-Lac',
        price_per_km: 90
      },
      {
        id: 4,
        code: 'L4',
        name: 'Gitega - Bujumbura',
        price_per_km: 100
      }
    ]);

    // ==========================================
    // 6. ARRÊTS DES LIGNES
    // ==========================================

    // [ligne, station, position, distance_km, minutes]

    const stops = [
      [1, 1, 1, 0, 0],
      [1, 2, 2, 35, 60],
      [1, 3, 3, 52, 85],
      [1, 4, 4, 100, 150],

      [2, 1, 1, 0, 0],
      [2, 2, 2, 35, 60],
      [2, 5, 3, 95, 140],
      [2, 6, 4, 125, 180],

      [3, 1, 1, 0, 0],
      [3, 7, 2, 75, 90],
      [3, 8, 3, 150, 180],

      [4, 4, 1, 0, 0],
      [4, 3, 2, 48, 65],
      [4, 2, 3, 65, 90],
      [4, 1, 4, 100, 150]
    ];

    await insert(
      'line_stops',
      stops.map(
        ([
          line_id,
          station_id,
          position,
          distance_km,
          minutes_from_start
        ], i) => ({
          id: i + 1,
          line_id,
          station_id,
          position,
          distance_km,
          minutes_from_start
        })
      )
    );

    // ==========================================
    // 7. VÉHICULES
    // ==========================================

    await insert('vehicles', [
      {
        id: 1,
        plate_number: 'A1234B',
        model: 'Toyota Coaster',
        capacity: 30
      },
      {
        id: 2,
        plate_number: 'C5678D',
        model: 'Yutong ZK6122',
        capacity: 50
      },
      {
        id: 3,
        plate_number: 'E9012F',
        model: 'Toyota Hiace',
        capacity: 18
      },
      {
        id: 4,
        plate_number: 'G3456H',
        model: 'Toyota Coaster',
        capacity: 30
      }
    ]);

    // ==========================================
    // 8. TRAJETS
    // ==========================================

    // 14 jours de trajets.
    // Heure de Bujumbura : UTC+2.

    const trips = [];

    const day = new Date(Date.now() + 2 * 3600e3);

    for (let d = 1; d <= 14; d += 1) {

      const date = new Date(
        day.getTime() + d * 86400e3
      ).toISOString().slice(0, 10);

      const schedules = [
        [1, 1, '07:00'],
        [2, 2, '08:00'],
        [3, 3, '09:00'],
        [4, 4, '13:00'],
        [1, 1, '14:00']
      ];

      for (const [line_id, vehicle_id, time] of schedules) {

        trips.push({
          id: trips.length + 1,
          line_id,
          vehicle_id,
          departure_at: new Date(
            `${date}T${time}:00+02:00`
          )
        });
      }
    }

    await insert('trips', trips);

    // ==========================================
    // 9. RÉSERVATIONS
    // ==========================================

    await insert('reservations', [
      {
        id: 1,
        user_id: 2,
        trip_id: 1,
        from_station_id: 1,
        to_station_id: 4,
        unit_price: 10000
      }
    ]);

    // ==========================================
    // 10. BILLETS
    // ==========================================

    const year = new Date().getUTCFullYear();

    await insert('tickets', [
      {
        id: 1,
        reservation_id: 1,
        trip_id: 1,
        passenger_id: 1,
        seat_number: 5,
        number: `BUS-${year}-000001`
      }
    ]);

    await queryInterface.sequelize.query(
      "SELECT setval('ticket_number_seq', 1)"
    );

    // ==========================================
    // 11. MISE À JOUR DES SÉQUENCES
    // ==========================================

    const tables = [
      'users',
      'passengers',
      'stations',
      'lines',
      'line_stops',
      'vehicles',
      'trips',
      'reservations',
      'tickets'
    ];

    for (const table of tables) {
      await queryInterface.sequelize.query(`
        SELECT setval(
          pg_get_serial_sequence('${table}', 'id'),
          (SELECT MAX(id) FROM "${table}")
        )
      `);
    }

    console.log(
      'Les données de démonstration ont été insérées avec succès.'
    );
  },

  // ==========================================
  // 12. ANNULATION DU SEED
  // ==========================================

  async down(queryInterface) {

    // ATTENTION : cette opération supprime
    // les données des tables concernées.

    const tables = [
      'tickets',
      'reservations',
      'trips',
      'vehicles',
      'line_stops',
      'lines',
      'stations',
      'passengers',
      'users'
    ];

    for (const table of tables) {
      await queryInterface.bulkDelete(table, null, {});
    }
  }
};








































// 'use strict';
// // Données de démonstration (Burundi). Les trajets sont créés à partir de demain.
// const bcrypt = require('bcryptjs');

// module.exports = {
//   async up(queryInterface) {
//     const insert = (table, rows) => queryInterface.bulkInsert(table, rows);

//     await insert('users', [
//       { id: 1, full_name: 'Administrateur', email: 'admin@busapp.bi', password_hash: await bcrypt.hash('Admin123!', 12), role: 'admin' },
//       { id: 2, full_name: 'Ali Niyonzima', email: 'ali@busapp.bi', password_hash: await bcrypt.hash('User1234!', 12), role: 'user' },
//       { id: 3, full_name: 'Marie Irakoze', email: 'marie@busapp.bi', password_hash: await bcrypt.hash('User1234!', 12), role: 'user' },
//     ]);
//     await insert('passengers', [
//       { id: 1, user_id: 2, full_name: 'Ali Niyonzima', phone: '+257 79 000 001' },
//       { id: 2, user_id: 3, full_name: 'Marie Irakoze', phone: '+257 79 000 002' },
//     ]);
//     const stations = ['Bujumbura', 'Bugarama', 'Muramvya', 'Gitega', 'Kayanza', 'Ngozi', 'Rumonge', 'Nyanza-Lac'];
//     await insert('stations', stations.map((city, i) => ({ id: i + 1, name: `Gare de ${city}`, city })));
//     await insert('lines', [
//       { id: 1, code: 'L1', name: 'Bujumbura - Gitega', price_per_km: 100 },
//       { id: 2, code: 'L2', name: 'Bujumbura - Ngozi', price_per_km: 100 },
//       { id: 3, code: 'L3', name: 'Bujumbura - Nyanza-Lac', price_per_km: 90 },
//       { id: 4, code: 'L4', name: 'Gitega - Bujumbura', price_per_km: 100 },
//     ]);
//     // [ligne, station, position, km, minutes] : valeurs approximatives de démonstration
//     const stops = [
//       [1, 1, 1, 0, 0], [1, 2, 2, 35, 60], [1, 3, 3, 52, 85], [1, 4, 4, 100, 150],
//       [2, 1, 1, 0, 0], [2, 2, 2, 35, 60], [2, 5, 3, 95, 140], [2, 6, 4, 125, 180],
//       [3, 1, 1, 0, 0], [3, 7, 2, 75, 90], [3, 8, 3, 150, 180],
//       [4, 4, 1, 0, 0], [4, 3, 2, 48, 65], [4, 2, 3, 65, 90], [4, 1, 4, 100, 150],
//     ];
//     await insert('line_stops', stops.map(([line_id, station_id, position, distance_km, minutes_from_start], i) =>
//       ({ id: i + 1, line_id, station_id, position, distance_km, minutes_from_start })));
//     await insert('vehicles', [
//       { id: 1, plate_number: 'A1234B', model: 'Toyota Coaster', capacity: 30 },
//       { id: 2, plate_number: 'C5678D', model: 'Yutong ZK6122', capacity: 50 },
//       { id: 3, plate_number: 'E9012F', model: 'Toyota Hiace', capacity: 18 },
//       { id: 4, plate_number: 'G3456H', model: 'Toyota Coaster', capacity: 30 },
//     ]);

//     // 14 jours de trajets ; heures exprimées à Bujumbura (UTC+2, sans heure d'été)
//     const trips = [];
//     const day = new Date(Date.now() + 2 * 3600e3);
//     for (let d = 1; d <= 14; d += 1) {
//       const date = new Date(day.getTime() + d * 86400e3).toISOString().slice(0, 10);
//       for (const [line_id, vehicle_id, time] of [[1, 1, '07:00'], [2, 2, '08:00'], [3, 3, '09:00'], [4, 4, '13:00'], [1, 1, '14:00']]) {
//         trips.push({ id: trips.length + 1, line_id, vehicle_id, departure_at: new Date(`${date}T${time}:00+02:00`) });
//       }
//     }
//     await insert('trips', trips);

//     await insert('reservations', [{ id: 1, user_id: 2, trip_id: 1, from_station_id: 1, to_station_id: 4, unit_price: 10000 }]);
//     const year = new Date().getUTCFullYear();
//     await insert('tickets', [{ id: 1, reservation_id: 1, trip_id: 1, passenger_id: 1, seat_number: 5, number: `BUS-${year}-000001` }]);
//     await queryInterface.sequelize.query("SELECT setval('ticket_number_seq', 1)");

//     // Les identifiants étant imposés, on replace les séquences après le dernier
//     for (const table of ['users', 'passengers', 'stations', 'lines', 'line_stops', 'vehicles', 'trips', 'reservations', 'tickets']) {
//       await queryInterface.sequelize.query(`SELECT setval(pg_get_serial_sequence('${table}', 'id'), (SELECT max(id) FROM ${table}))`);
//     }
//   },

//   async down(queryInterface) {
//     for (const table of ['tickets', 'reservations', 'trips', 'vehicles', 'line_stops', 'lines', 'stations', 'passengers', 'users']) {
//       await queryInterface.bulkDelete(table, null, {});
//     }
//   },
// };
