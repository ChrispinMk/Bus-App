// Petits composants partagés
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';

export const Alert = ({ error, success }) => (
  <>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {success && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{success}</p>}
  </>
);

export const Field = ({ label, children }) => (
  <label className="block"><span className="label">{label}</span>{children}</label>
);

/** Charge une liste paginée ; reload() après une modification */
export function usePaged(path, params = {}) {
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ rows: [], meta: null, error: '', loading: true });
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();

  useEffect(() => setPage(1), [path, query]);

  const load = useCallback(async (isCurrent = () => true) => {
    try {
      const { data, meta } = await api(`${path}?${query}&page=${page}`);
      if (!isCurrent()) return;
      if (page > 1 && page > meta.totalPages) setPage(page - 1);
      else setState({ rows: data, meta, error: '', loading: false });
    } catch (e) {
      if (isCurrent()) setState({ rows: [], meta: null, error: e.message, loading: false });
    }
  }, [path, query, page]);

  // Une réponse arrivée trop tard (ancienne recherche) est ignorée
  useEffect(() => {
    let current = true;
    load(() => current);
    return () => { current = false; };
  }, [load]);

  return { ...state, page, setPage, reload: () => load() };
}

export function Pager({ list }) {
  const { meta, page, setPage } = list;
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-3 text-sm">
      <button type="button" className="btn-light" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</button>
      <span>Page {page} / {meta.totalPages} ({meta.total} résultats)</span>
      <button type="button" className="btn-light" disabled={page >= meta.totalPages} onClick={() => setPage(page + 1)}>Suivant</button>
    </nav>
  );
}
