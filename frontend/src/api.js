// Client HTTP minimal : jeton JWT, JSON et messages d'erreur du serveur
const KEY = 'busapp_token';
let memory = null;

export const token = {
  get() {
    try { return sessionStorage.getItem(KEY); } catch { return memory; }
  },
  set(value) {
    memory = value;
    try {
      if (value) sessionStorage.setItem(KEY, value);
      else sessionStorage.removeItem(KEY);
    } catch { /* stockage indisponible : on garde le jeton en mémoire */ }
  },
};

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token.get()) headers.Authorization = `Bearer ${token.get()}`;

  const response = await fetch(`/api/v1${path}`, { method, headers, body: body && JSON.stringify(body) });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token.get()) window.dispatchEvent(new Event('session-expired'));
    const details = data.details?.map((d) => `${d.field} : ${d.message}`).join(' • ');
    throw new Error(details || data.error || 'Le serveur est injoignable');
  }
  return data;
}

/** Charge toutes les pages d'une liste (pour les menus déroulants) */
export async function apiAll(path) {
  const all = [];
  for (let page = 1; ; page += 1) {
    const { data, meta } = await api(`${path}?limit=100&page=${page}`);
    all.push(...data);
    if (page >= meta.totalPages) return all;
  }
}

const zone = { timeZone: 'Africa/Bujumbura' };
export const fmtDateTime = (v) => new Date(v).toLocaleString('fr-FR', { ...zone, dateStyle: 'medium', timeStyle: 'short' });
export const fmtTime = (v) => new Date(v).toLocaleTimeString('fr-FR', { ...zone, hour: '2-digit', minute: '2-digit' });
export const fmtMoney = (v) => `${Number(v).toLocaleString('fr-FR')} BIF`;
/** Date du jour + n jours à Bujumbura, au format AAAA-MM-JJ */
export const day = (offset = 0) => new Date(Date.now() + 2 * 3600e3 + offset * 86400e3).toISOString().slice(0, 10);
/** Valeur d'un champ datetime-local (heure de Bujumbura) depuis une date ISO */
export const toLocalInput = (v) => new Date(new Date(v).getTime() + 2 * 3600e3).toISOString().slice(0, 16);
