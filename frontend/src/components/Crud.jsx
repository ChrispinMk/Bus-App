// Écran d'administration générique : liste, recherche, pagination, création, modification, suppression
import { useState } from 'react';
import { api } from '../api';
import { Alert, Field, Pager, usePaged } from './ui';

export default function Crud({ title, path, columns, fields, empty, toForm = (x) => x, toBody = (x) => x, search = true, extra }) {
  const [q, setQ] = useState('');
  const list = usePaged(path, { q });
  const [form, setForm] = useState(null); // { id?, values }
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function run(action, message) {
    try {
      setError('');
      setSuccess('');
      await action();
      setSuccess(message);
      await list.reload();
    } catch (e) { setError(e.message); }
  }
  function save(e) {
    e.preventDefault();
    run(async () => {
      await api(form.id ? `${path}/${form.id}` : path, { method: form.id ? 'PUT' : 'POST', body: toBody(form.values, form.id) });
      setForm(null);
    }, 'Enregistré.');
  }
  const set = (name, value) => setForm({ ...form, values: { ...form.values, [name]: value } });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>{title}</h2>
        <div className="flex gap-2">
          {search && <input className="input !w-56" aria-label="Rechercher" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />}
          <button type="button" className="btn" onClick={() => setForm({ values: empty })}>Ajouter</button>
        </div>
      </div>
      <Alert error={error || list.error} success={success} />
      {form && (
        <form onSubmit={save} className="card grid gap-3 sm:grid-cols-2">
          {fields.filter((f) => !(f.createOnly && form.id)).map((f) => (
            f.render ? <div key={f.name} className="sm:col-span-2">{f.render(form.values[f.name], (v) => set(f.name, v))}</div> : (
              <Field key={f.name} label={f.label}>
                {f.options ? (
                  <select className="input" required value={form.values[f.name]} onChange={(e) => set(f.name, e.target.value)}>
                    <option value="">Choisir…</option>
                    {f.options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                  </select>
                ) : (
                  <input className="input" type={f.type || 'text'} step={f.step} required={!f.optional} value={form.values[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} />
                )}
              </Field>
            )
          ))}
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="btn">Enregistrer</button>
            <button type="button" className="btn-light" onClick={() => setForm(null)}>Fermer</button>
          </div>
        </form>
      )}
      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>{columns.map(([label]) => <th key={label} className="px-3 py-2">{label}</th>)}<th className="px-3 py-2"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.rows.map((row) => (
              <tr key={row.id}>
                {columns.map(([label, get]) => <td key={label} className="px-3 py-2">{get(row)}</td>)}
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  {extra?.(row, run)}
                  <button type="button" className="btn-light mr-2" onClick={() => setForm({ id: row.id, values: toForm(row) })}>Modifier</button>
                  <button type="button" className="btn-danger" onClick={() => window.confirm('Supprimer cet élément ?') && run(() => api(`${path}/${row.id}`, { method: 'DELETE' }), 'Supprimé.')}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager list={list} />
    </div>
  );
}
