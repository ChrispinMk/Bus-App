# Conception de la base de données

## MCD (Modèle Conceptuel de Données)
![MCD](diagrammes/mcd.png)

## MLD (Modèle Logique de Données)
![MLD](diagrammes/mld.png)

- users (**id**, full_name, email, password_hash, role, token_version)
- passengers (**id**, #user_id, full_name, phone)
- stations (**id**, name, city, address)
- lines (**id**, code, name, price_per_km)
- line_stops (**id**, #line_id, #station_id, position, distance_km, minutes_from_start)
- vehicles (**id**, plate_number, model, capacity)
- trips (**id**, #line_id, #vehicle_id, departure_at, status)
- reservations (**id**, #user_id, #trip_id, #from_station_id, #to_station_id, unit_price, status)
- tickets (**id**, #reservation_id, #trip_id, #passenger_id, seat_number, number, status)

## Normalisation
Le schéma est en 3FN, avec deux redondances assumées :
- `tickets.trip_id` (déductible de la réservation) permet à PostgreSQL de garantir
  l'unicité (trajet, siège) par un index ;
- `reservations.unit_price` fige le prix payé, même si le tarif de la ligne change ensuite.

## Diagramme de cas d'utilisation
![Cas d'utilisation](diagrammes/cas_utilisation.png)
