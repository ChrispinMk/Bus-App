// Le Burundi est à UTC+2 toute l'année
const OFFSET = '+02:00';

export const dayBounds = (date) => [
  new Date(`${date}T00:00:00${OFFSET}`),
  new Date(`${date}T23:59:59.999${OFFSET}`),
];
export const addMinutes = (date, minutes) => new Date(date.getTime() + minutes * 60000);
