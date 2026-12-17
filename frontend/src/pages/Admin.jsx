import { useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { api, apiAll, fmtDateTime, fmtMoney, toLocalInput } from '../api';
import Crud from '../components/Crud';
import { Alert, Pager, usePaged } from '../components/ui';
import Reservations from './Reservations';

const pick = (row, keys) => Object.fromEntries(keys.map((k) => [k, row[k] ?? '']));

function Stations() {
  return (
    <Crud title="Stations" path="/stations"
      columns={[['Nom', (r) => r.name], ['Ville', (r) => r.city], ['Adresse', (r) => r.address || '—']]}
      fields={[{ name: 'name', label: 'Nom' }, { name: 'city', label: 'Ville' }, { name: 'address', label: 'Adresse', optional: true }]}
      empty={{ name: '', city: '', address: '' }}
      toForm={(r) => pick(r, ['name', 'city', 'address'])} />
  );
}

function Vehicles() {
  return (
    <Crud title="Véhicules" path="/vehicles"
      columns={[['Plaque', (r) => r.plateNumber], ['Modèle', (r) => r.model], ['Places', (r) => r.capacity]]}
      fields={[{ name: 'plateNumber', label: 'Plaque' }, { name: 'model', label: 'Modèle' }, { name: 'capacity', label: 'Nombre de places', type: 'number' }]}
      empty={{ plateNumber: '', model: '', capacity: 30 }}
      toForm={(r) => pick(r, ['plateNumber', 'model', 'capacity'])}
      toBody={(v) => ({ ...v, capacity: Number(v.capacity) })} />
  );
}

function StopsEditor({ stops, onChange, stations }) {
  const set = (i, key, value) => onChange(stops.map((s, j) => (j === i ? { ...s, [key]: value } : s)));
  return (
    <fieldset className="space-y-2">
      <legend className="label">Arrêts dans l'ordre (distance et durée depuis le départ)</legend>
      {stops.map((stop, i) => (
        <div key={i} className="grid grid-cols-[1fr_6rem_6rem_auto] gap-2">
          <select className="input" aria-label={`Station de l'arrêt ${i + 1}`} required value={stop.stationId} onChange={(e) => set(i, 'stationId', e.target.value)}>
            <option value="">Station…</option>
            {stations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input className="input" type="number" step="0.1" min="0" aria-label="Distance en km" placeholder="km" required value={stop.distanceKm} onChange={(e) => set(i, 'distanceKm', e.target.value)} />
          <input className="input" type="number" min="0" aria-label="Durée en minutes" placeholder="min" required value={stop.minutesFromStart} onChange={(e) => set(i, 'minutesFromStart', e.target.value)} />
          <button type="button" className="btn-light" disabled={stops.length <= 2} onClick={() => onChange(stops.filter((_, j) => j !== i))}>Retirer</button>
        </div>
      ))}
      <button type="button" className="btn-light" onClick={() => onChange([...stops, { stationId: '', distanceKm: '', minutesFromStart: '' }])}>Ajouter un arrêt</button>
    </fieldset>
  );
}

const numbers = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Number(v)]));

function Lines() {
  const [stations, setStations] = useState([]);
  useEffect(() => { apiAll('/stations').then(setStations); }, []);
  const blank = { stationId: '', distanceKm: '', minutesFromStart: '' };
  return (
    <Crud title="Lignes" path="/lines"
      columns={[['Code', (r) => r.code], ['Nom', (r) => r.name], ['Prix / km', (r) => fmtMoney(r.pricePerKm)], ['Arrêts', (r) => r.stops.map((s) => s.station.city).join(' → ')]]}
      fields={[
        { name: 'code', label: 'Code' }, { name: 'name', label: 'Nom' }, { name: 'pricePerKm', label: 'Prix par km (BIF)', type: 'number', step: '0.01' },
        { name: 'stops', render: (value, onChange) => <StopsEditor stops={value} onChange={onChange} stations={stations} /> },
      ]}
      empty={{ code: '', name: '', pricePerKm: 100, stops: [{ ...blank, distanceKm: 0, minutesFromStart: 0 }, blank] }}
      toForm={(r) => ({ ...pick(r, ['code', 'name', 'pricePerKm']), stops: r.stops.map((s) => pick(s, ['stationId', 'distanceKm', 'minutesFromStart'])) })}
      toBody={(v) => ({ ...v, pricePerKm: Number(v.pricePerKm), stops: v.stops.map(numbers) })} />
  );
}

function Trips() {
  const [lines, setLines] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  useEffect(() => { apiAll('/lines').then(setLines); apiAll('/vehicles').then(setVehicles); }, []);
  const body = (v) => ({ lineId: Number(v.lineId), vehicleId: Number(v.vehicleId), departureAt: `${v.departureAt}:00+02:00` });
  return (
    <Crud title="Trajets planifiés" path="/trips" search={false}
      columns={[['Départ', (r) => fmtDateTime(r.tripDepartureAt)], ['Ligne', (r) => r.line.name], ['Véhicule', (r) => r.vehicle.plateNumber],
        ['Occupation', (r) => `${r.occupiedSeats}/${r.capacity}`], ['Statut', (r) => (r.status === 'scheduled' ? 'Prévu' : 'Annulé')]]}
      fields={[
        { name: 'lineId', label: 'Ligne', options: lines.map((l) => [l.id, `${l.code} ${l.name}`]) },
        { name: 'vehicleId', label: 'Véhicule', options: vehicles.map((v) => [v.id, `${v.plateNumber} (${v.capacity} places)`]) },
        { name: 'departureAt', label: 'Départ (heure de Bujumbura)', type: 'datetime-local' },
      ]}
      empty={{ lineId: '', vehicleId: '', departureAt: '' }}
      toForm={(r) => ({ lineId: r.line.id, vehicleId: r.vehicle.id, departureAt: toLocalInput(r.tripDepartureAt) })}
      toBody={body}
      extra={(row, run) => row.status === 'scheduled' && (
        <button type="button" className="btn-danger mr-2" onClick={() => window.confirm('Annuler ce trajet et tous ses billets ?') && run(() => api(`/trips/${row.id}`, {
          method: 'PUT',
          body: { lineId: row.line.id, vehicleId: row.vehicle.id, departureAt: row.tripDepartureAt, status: 'cancelled' },
        }), 'Trajet annulé.')}>Annuler</button>
      )} />
  );
}

function Users() {
  return (
    <Crud title="Utilisateurs" path="/users"
      columns={[['Nom', (r) => r.fullName], ['E-mail', (r) => r.email], ['Rôle', (r) => (r.role === 'admin' ? 'Administrateur' : 'Utilisateur')]]}
      fields={[
        { name: 'fullName', label: 'Nom complet' }, { name: 'email', label: 'E-mail', type: 'email' },
        { name: 'role', label: 'Rôle', options: [['user', 'Utilisateur'], ['admin', 'Administrateur']] },
        { name: 'password', label: 'Mot de passe', type: 'password', createOnly: true },
      ]}
      empty={{ fullName: '', email: '', role: 'user', password: '' }}
      toForm={(r) => pick(r, ['fullName', 'email', 'role'])} />
  );
}

function Stats() {
  const list = usePaged('/stats/occupancy');
  return (
    <div className="space-y-3">
      <h2>Remplissage par trajet</h2>
      <Alert error={list.error} />
      {list.rows.map((r) => (
        <div key={r.tripId} className="card">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span><b>{r.lineName}</b> · {fmtDateTime(r.departureAt)}{r.status === 'cancelled' && ' · annulé'}</span>
            <span>{r.occupiedSeats}/{r.capacity} sièges · <b>{r.fillRate} %</b></span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-brand" style={{ width: `${r.fillRate}%` }} /></div>
        </div>
      ))}
      <Pager list={list} />
    </div>
  );
}

const sections = {
  stations: ['Stations', Stations], vehicules: ['Véhicules', Vehicles], lignes: ['Lignes', Lines], trajets: ['Trajets', Trips],
  reservations: ['Réservations', () => <Reservations admin />], utilisateurs: ['Utilisateurs', Users], statistiques: ['Statistiques', Stats],
};

export default function Admin() {
  const { section = 'trajets' } = useParams();
  const Current = (sections[section] || sections.trajets)[1];
  return (
    <div className="space-y-4">
      <h1>Administration</h1>
      <nav className="flex flex-wrap gap-2">
        {Object.entries(sections).map(([key, [label]]) => (
          <NavLink key={key} to={`/admin/${key}`} className={() => `rounded-full px-4 py-1.5 text-sm font-semibold ${key === section ? 'bg-brand text-white' : 'bg-white text-slate-600'}`}>{label}</NavLink>
        ))}
      </nav>
      <Current key={section} />
    </div>
  );
}
