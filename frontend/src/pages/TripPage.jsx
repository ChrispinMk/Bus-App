import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, apiAll, fmtDateTime, fmtMoney, fmtTime } from '../api';
import { useAuth } from '../auth';
import SeatMap from '../components/SeatMap';
import { Alert, Field } from '../components/ui';

export default function TripPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [chosen, setChosen] = useState([]); // [{ seatNumber, passengerId }]
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api(`/trips/${id}?${params}`).then(setTrip).catch((e) => setError(e.message)), [id, params]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (user) apiAll('/passengers').then((all) => setPassengers(all.filter((p) => p.userId === user.id)));
  }, [user]);

  if (!trip) return <Alert error={error || ''} />;

  const toggle = (seatNumber) => setChosen((list) => {
    if (list.some((c) => c.seatNumber === seatNumber)) return list.filter((c) => c.seatNumber !== seatNumber);
    if (list.length >= 6) return list;
    const free = passengers.find((p) => !list.some((c) => c.passengerId === p.id));
    return [...list, { seatNumber, passengerId: free?.id || '' }];
  });

  async function addPassenger(e) {
    e.preventDefault();
    try {
      const created = await api('/passengers', { method: 'POST', body: { fullName: name } });
      setPassengers((p) => [...p, created]);
      setChosen((list) => {
        const i = list.findIndex((c) => !c.passengerId);
        return list.map((c, j) => (j === i ? { ...c, passengerId: created.id } : c));
      });
      setName('');
      setError('');
    } catch (err) { setError(err.message); }
  }

  async function reserve() {
    setBusy(true);
    setError('');
    try {
      await api('/reservations', {
        method: 'POST',
        body: { tripId: trip.id, fromStationId: trip.origin.id, toStationId: trip.destination.id, seats: chosen },
      });
      navigate('/reservations', { state: { success: 'Réservation confirmée. Voici vos billets.' } });
    } catch (err) {
      setError(err.message);
      setChosen([]);
      await load(); // le plan est rafraîchi si quelqu'un a pris le siège avant nous
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1>{trip.origin.city} → {trip.destination.city}</h1>
        <p className="text-slate-600">{fmtDateTime(trip.departureAt)} · {trip.line.name} · {trip.vehicle.model} ({trip.vehicle.plateNumber})</p>
      </div>
      <Alert error={error} />
      <ol className="card flex flex-wrap gap-x-8 gap-y-2">
        {trip.stops.map((s) => (
          <li key={s.station.id} className="border-l-4 border-accent pl-2 text-sm">
            <b>{fmtTime(s.time)}</b><br />{s.station.city}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-start gap-6">
        <SeatMap capacity={trip.capacity} taken={trip.takenSeats} selected={chosen.map((c) => c.seatNumber)} onToggle={toggle} />
        <div className="card min-w-72 flex-1 space-y-3">
          <h2>Votre réservation</h2>
          <p className="text-sm">{trip.occupiedSeats} siège(s) occupé(s) sur {trip.capacity} {trip.isFull && <b className="text-red-700">· Bus complet</b>}</p>
          {!user && <p className="text-sm"><Link className="font-semibold text-brand underline" to="/connexion" state={{ back: `/trajets/${id}?${params}` }}>Connectez-vous</Link> pour réserver.</p>}
          {user && !chosen.length && <p className="text-sm text-slate-500">Touchez un siège libre sur le plan (6 maximum).</p>}
          {user && chosen.map((c) => (
            <Field key={c.seatNumber} label={`Passager du siège ${c.seatNumber}`}>
              <select className="input" value={c.passengerId} onChange={(e) => setChosen(chosen.map((x) => (x.seatNumber === c.seatNumber ? { ...x, passengerId: Number(e.target.value) } : x)))}>
                <option value="">Choisir un passager</option>
                {passengers.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
              </select>
            </Field>
          ))}
          {user && (
            <form onSubmit={addPassenger} className="flex gap-2">
              <input className="input" aria-label="Nom d'un nouveau passager" placeholder="Nom d'un autre passager" minLength={2} required value={name} onChange={(e) => setName(e.target.value)} />
              <button type="submit" className="btn-light">Ajouter</button>
            </form>
          )}
          <p className="text-lg font-bold">Total : {fmtMoney(chosen.length * trip.price)}</p>
          <button type="button" className="btn w-full" disabled={!user || busy || !chosen.length || chosen.some((c) => !c.passengerId)} onClick={reserve}>
            Confirmer la réservation
          </button>
        </div>
      </div>
    </div>
  );
}
