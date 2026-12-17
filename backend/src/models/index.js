// Modèles Sequelize et relations (la couche « M » de l'architecture)
import { DataTypes } from 'sequelize';
import sequelize from '../config/sequelize.js';

const { STRING, INTEGER, DATE, DECIMAL, ENUM } = DataTypes;
const required = (type) => ({ type, allowNull: false });
// PostgreSQL renvoie les DECIMAL sous forme de texte : on les convertit en nombres
const decimal = (name, precision, scale) => ({
  ...required(DECIMAL(precision, scale)),
  get() {
    const value = this.getDataValue(name);
    return value === null || value === undefined ? value : Number(value);
  },
});

export const User = sequelize.define('User', {
  fullName: required(STRING),
  email: required(STRING),
  passwordHash: required(STRING),
  role: { ...required(ENUM('admin', 'user')), defaultValue: 'user' },
  tokenVersion: { ...required(INTEGER), defaultValue: 0 },
}, {
  tableName: 'users',
  // Le hachage du mot de passe ne sort jamais de la base par défaut
  defaultScope: { attributes: { exclude: ['passwordHash', 'tokenVersion'] } },
  scopes: { withSecrets: {} },
});

export const Passenger = sequelize.define('Passenger', {
  userId: required(INTEGER), fullName: required(STRING), phone: STRING,
}, { tableName: 'passengers' });

export const Station = sequelize.define('Station', {
  name: required(STRING), city: required(STRING), address: STRING,
}, { tableName: 'stations' });

export const Line = sequelize.define('Line', {
  code: required(STRING), name: required(STRING), pricePerKm: decimal('pricePerKm', 10, 2),
}, { tableName: 'lines' });

export const LineStop = sequelize.define('LineStop', {
  lineId: required(INTEGER),
  stationId: required(INTEGER),
  position: required(INTEGER),
  distanceKm: decimal('distanceKm', 7, 1),
  minutesFromStart: required(INTEGER),
}, { tableName: 'line_stops' });

export const Vehicle = sequelize.define('Vehicle', {
  plateNumber: required(STRING), model: required(STRING), capacity: required(INTEGER),
}, { tableName: 'vehicles' });

export const Trip = sequelize.define('Trip', {
  lineId: required(INTEGER),
  vehicleId: required(INTEGER),
  departureAt: required(DATE),
  status: { ...required(ENUM('scheduled', 'cancelled')), defaultValue: 'scheduled' },
}, { tableName: 'trips' });

export const Reservation = sequelize.define('Reservation', {
  userId: required(INTEGER),
  tripId: required(INTEGER),
  fromStationId: required(INTEGER),
  toStationId: required(INTEGER),
  unitPrice: decimal('unitPrice', 10, 2),
  status: { ...required(ENUM('confirmed', 'cancelled')), defaultValue: 'confirmed' },
}, { tableName: 'reservations' });

export const Ticket = sequelize.define('Ticket', {
  reservationId: required(INTEGER),
  tripId: required(INTEGER),
  passengerId: required(INTEGER),
  seatNumber: required(INTEGER),
  number: required(STRING),
  status: { ...required(ENUM('active', 'cancelled')), defaultValue: 'active' },
}, { tableName: 'tickets' });

User.hasMany(Passenger, { foreignKey: 'userId', as: 'passengers' });
Passenger.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Line.hasMany(LineStop, { foreignKey: 'lineId', as: 'stops' });
LineStop.belongsTo(Line, { foreignKey: 'lineId', as: 'line' });
LineStop.belongsTo(Station, { foreignKey: 'stationId', as: 'station' });
Line.hasMany(Trip, { foreignKey: 'lineId', as: 'trips' });
Trip.belongsTo(Line, { foreignKey: 'lineId', as: 'line' });
Trip.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });
Trip.hasMany(Reservation, { foreignKey: 'tripId', as: 'reservations' });
Trip.hasMany(Ticket, { foreignKey: 'tripId', as: 'tickets' });
Reservation.belongsTo(Trip, { foreignKey: 'tripId', as: 'trip' });
Reservation.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Reservation.belongsTo(Station, { foreignKey: 'fromStationId', as: 'fromStation' });
Reservation.belongsTo(Station, { foreignKey: 'toStationId', as: 'toStation' });
Reservation.hasMany(Ticket, { foreignKey: 'reservationId', as: 'tickets' });
Ticket.belongsTo(Reservation, { foreignKey: 'reservationId', as: 'reservation' });
Ticket.belongsTo(Passenger, { foreignKey: 'passengerId', as: 'passenger' });

export { sequelize };
