import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './auth';
import Home from './pages/Home';
import TripPage from './pages/TripPage';
import Login from './pages/Login';
import Reservations from './pages/Reservations';
import Passengers from './pages/Passengers';
import Admin from './pages/Admin';

/** Protection des pages côté interface (le serveur revérifie toujours) */
function Private({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/connexion" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const link = ({ isActive }) => `rounded-md px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-white/15' : 'hover:bg-white/10'}`;
  return (
    <>
      <header className="bg-brand-dark text-white print:hidden">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
          <Link to="/" className="mr-auto text-xl font-black">bus<span className="text-accent">-app</span></Link>
          <NavLink to="/" className={link} end>Rechercher</NavLink>
          {user && <NavLink to="/reservations" className={link}>Mes billets</NavLink>}
          {user && <NavLink to="/passagers" className={link}>Passagers</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin" className={link}>Administration</NavLink>}
          {user
            ? <button type="button" className="btn-light !text-slate-800" onClick={() => logout().finally(() => navigate('/'))}>Déconnexion ({user.fullName.split(' ')[0]})</button>
            : <NavLink to="/connexion" className="rounded-lg bg-accent px-3 py-1.5 text-sm font-bold text-slate-900">Connexion</NavLink>}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/trajets/:id" element={<TripPage />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/reservations" element={<Private><Reservations /></Private>} />
          <Route path="/passagers" element={<Private><Passengers /></Private>} />
          <Route path="/admin/:section?" element={<Private role="admin"><Admin /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
