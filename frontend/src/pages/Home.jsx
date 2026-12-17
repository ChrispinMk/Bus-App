import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiAll, day, fmtMoney, fmtTime } from '../api';
import { Alert, Field, Pager, usePaged } from '../components/ui';

export default function Home() {
  const [params, setParams] = useSearchParams();
  const [stations, setStations] = useState([]);
  const [form, setForm] = useState({
    from: params.get('from') || '', to: params.get('to') || '', date: params.get('date') || day(1),
  });
  const [error, setError] = useState('');
  const search = Object.fromEntries(params);

  useEffect(() => { apiAll('/stations').then(setStations).catch((e) => setError(e.message)); }, []);

  function submit(e) {
    e.preventDefault();
    if (form.from === form.to) return setError('Le départ et l’arrivée doivent être différents');
    setError('');
    setParams(form);
  }
  const select = (name, label) => (
    <Field label={label}>
      <select className="input" required value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })}>
        <option value="">Choisir une gare</option>
        {stations.map((s) => <option key={s.id} value={s.id}>{s.city}</option>)}
      </select>
    </Field>
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-brand p-6 text-white">
        <h1 className="!text-white">Où voulez-vous aller ?</h1>
        <p className="mt-1 text-sm text-emerald-100">Choisissez votre départ, votre arrivée et la date du voyage.</p>
        <form onSubmit={submit} className="mt-4 grid gap-3 rounded-xl bg-white p-4 text-slate-800 sm:grid-cols-4 sm:items-end">
          {select('from', 'Départ')}
          {select('to', 'Arrivée')}
          <Field label="Date"><input type="date" className="input" required min={day()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <button type="submit" className="btn">Rechercher</button>
        </form>
      </section>
      <Alert error={error} />
      {search.from && <Results search={search} />}
    </div>
  );
}

function Results({ search }) {
  const list = usePaged('/trips', { ...search, status: 'scheduled' });
  const query = `from=${search.from}&to=${search.to}`;
  return (
    <section className="space-y-3">
      <Alert error={list.error} />
      {!list.loading && !list.error && !list.rows.length && <p className="card">Aucun départ à venir pour ce voyage à cette date.</p>}
      {list.rows.map((trip) => (
        <article key={trip.id} className="card flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xl font-bold">{fmtTime(trip.departureAt)} → {fmtTime(trip.arrivalAt)}</p>
            <p className="text-sm text-slate-600">{trip.origin.city} → {trip.destination.city} · {trip.line.code} {trip.line.name}</p>
            <p className="text-sm text-slate-500">{trip.vehicle.model} · {trip.occupiedSeats}/{trip.capacity} sièges occupés</p>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-lg font-bold text-brand">{fmtMoney(trip.price)}</p>
            {trip.isFull
              ? <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-800">Complet</span>
              : <Link className="btn" to={`/trajets/${trip.id}?${query}`}>Choisir mon siège</Link>}
          </div>
        </article>
      ))}
      <Pager list={list} />
    </section>
  );
}
