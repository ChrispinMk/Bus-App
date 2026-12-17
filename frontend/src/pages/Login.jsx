import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Alert, Field } from '../components/ui';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      await (isNew ? register(form) : login({ email: form.email, password: form.password }));
      navigate(state?.back || '/');
    } catch (err) { setError(err.message); }
  }
  const input = (name, label, type = 'text', props = {}) => (
    <Field label={label}>
      <input className="input" type={type} required value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...props} />
    </Field>
  );

  return (
    <form onSubmit={submit} className="card mx-auto max-w-sm space-y-3">
      <h1>{isNew ? 'Créer un compte' : 'Connexion'}</h1>
      <Alert error={error} />
      {isNew && input('fullName', 'Nom complet', 'text', { minLength: 2 })}
      {input('email', 'Adresse e-mail', 'email', { autoComplete: 'email' })}
      {input('password', 'Mot de passe', 'password', { autoComplete: isNew ? 'new-password' : 'current-password' })}
      {isNew && <p className="text-xs text-slate-500">8 caractères minimum, avec une majuscule et un chiffre.</p>}
      <button type="submit" className="btn w-full">{isNew ? "S'inscrire" : 'Se connecter'}</button>
      <button type="button" className="w-full cursor-pointer text-sm text-brand underline" onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? "J'ai déjà un compte" : 'Créer un compte'}
      </button>
    </form>
  );
}
