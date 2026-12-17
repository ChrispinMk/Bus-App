// Bonus : prix selon la distance, arrondi à la centaine de BIF, minimum 500
export function priceFor(line, origin, destination) {
  const km = destination.distanceKm - origin.distanceKm;
  return Math.max(500, Math.round((km * line.pricePerKm) / 100) * 100);
}
