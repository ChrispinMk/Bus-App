import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api, fmtDateTime, fmtMoney } from '../api';
import { Alert, Pager, usePaged } from '../components/ui';
import SeatMap from '../components/SeatMap';

export default function Reservations({ admin = false }) {
  const { state } = useLocation();
  const [status, setStatus] = useState('');
  const list = usePaged('/reservations', { status });
  const [error, setError] = useState('');
  const [shown, setShown] = useState(null); // billet affiché avec QR code
  const [moving, setMoving] = useState(null); // { ticket, trip } pour changer de siège

  async function run(action) {
    try {
      setError('');
      await action();
      await list.reload();
    } catch (e) { setError(e.message); }
  }
  const cancel = (path, question) => window.confirm(question) && run(async () => {
    await api(path, { method: 'DELETE' });
    setShown(null);
    setMoving(null);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1>{admin ? 'Toutes les réservations' : 'Mes billets'}</h1>
        <select aria-label="Filtrer par statut" className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="confirmed">Confirmées</option>
          <option value="cancelled">Annulées</option>
        </select>
      </div>
      <Alert error={error || list.error} success={state?.success} />
      {!list.loading && !list.rows.length && <p className="card">Aucune réservation.</p>}
      {list.rows.map((r) => (
        <article key={r.id} className="card space-y-3">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <h2>{r.fromStation.city} → {r.toStation.city}</h2>
              <p className="text-sm text-slate-600">{r.trip.line.name} · départ du bus le {fmtDateTime(r.trip.departureAt)}{admin && ` · compte : ${r.user.fullName}`}</p>
            </div>
            <span className={`h-fit rounded-full px-3 py-1 text-xs font-bold ${r.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
              {r.status === 'confirmed' ? 'Confirmée' : 'Annulée'}
            </span>
          </div>
          <ul className="divide-y divide-slate-100">
            {r.tickets.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className={t.status === 'cancelled' ? 'text-slate-400 line-through' : ''}>
                  <b>{t.number}</b> · siège {t.seatNumber} · {t.passenger.fullName} · {fmtMoney(r.unitPrice)}
                </span>
                {t.status === 'active' && (
                  <span className="flex gap-2">
                    <button type="button" className="btn-light" onClick={() => run(async () => setShown(await api(`/tickets/${t.id}`)))}>Voir le billet</button>
                    <button type="button" className="btn-light" onClick={() => run(async () => setMoving({ ticket: t, trip: await api(`/trips/${r.tripId}`) }))}>Changer de siège</button>
                    <button type="button" className="btn-danger" onClick={() => cancel(`/tickets/${t.id}`, `Annuler le billet ${t.number} ?`)}>Annuler</button>
                  </span>
                )}
              </li>
            ))}
          </ul>
          {shown?.reservationId === r.id && (
            <div className="flex flex-wrap items-center gap-4 rounded-lg border-2 border-dashed border-brand p-4">
              <img src={shown.qrCode} alt={`Code QR du billet ${shown.number}`} className="size-32" />
              <div>
                <p className="text-lg font-bold">{shown.number}</p>
                <p>{shown.passenger.fullName} · siège {shown.seatNumber}</p>
                <p className="text-sm">{r.fromStation.city} → {r.toStation.city}</p>
                <button type="button" className="btn-light mt-2" onClick={() => window.print()}>Imprimer</button>
              </div>
            </div>
          )}
          {moving?.ticket.reservationId === r.id && (
            <div>
              <p className="mb-2 text-sm">Choisissez le nouveau siège de {moving.ticket.passenger.fullName} :</p>
              <SeatMap
                capacity={moving.trip.capacity}
                taken={moving.trip.takenSeats}
                selected={[]}
                onToggle={(seatNumber) => run(async () => {
                  await api(`/tickets/${moving.ticket.id}`, { method: 'PUT', body: { passengerId: moving.ticket.passengerId, seatNumber } });
                  setMoving(null);
                  setShown(null);
                })}
              />
            </div>
          )}
          {r.status === 'confirmed' && (
            <button type="button" className="btn-danger" onClick={() => cancel(`/reservations/${r.id}`, 'Annuler toute la réservation ?')}>Annuler la réservation</button>
          )}
        </article>
      ))}
      <Pager list={list} />
    </div>
  );
}
