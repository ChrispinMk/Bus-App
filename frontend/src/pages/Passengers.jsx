import Crud from '../components/Crud';

export default function Passengers() {
  return (
    <Crud title="Mes passagers" path="/passengers"
      columns={[['Nom', (r) => r.fullName], ['Téléphone', (r) => r.phone || '—']]}
      fields={[{ name: 'fullName', label: 'Nom complet' }, { name: 'phone', label: 'Téléphone', optional: true }]}
      empty={{ fullName: '', phone: '' }}
      toForm={(r) => ({ fullName: r.fullName, phone: r.phone || '' })}
      toBody={(v) => ({ fullName: v.fullName, phone: v.phone || null })} />
  );
}
