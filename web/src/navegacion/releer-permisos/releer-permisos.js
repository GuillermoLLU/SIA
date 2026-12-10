import { loQueAbreLaBase, tocaRevisar } from './ayudantes.js';
import { CADA_MS, REINTENTO_MS, REINTENTOS } from './constantes.js';

export const vigilarLosPermisos = ({ api, persona, alCambiar, alPerder }) => {
  const estado = { acceso: null, mirado: 0, reintento: null, reintentos: 0 };
  const fallar = (error, quiet) => {
    const sinBase = !!error.data?.noDb;
    if (!quiet || sinBase) { estado.acceso = null; alPerder(); }
    if (sinBase || estado.reintentos >= REINTENTOS) return;
    estado.reintentos += 1;
    estado.reintento = setTimeout(() => mirar({ quiet: true }), REINTENTO_MS);
  };
  const mirar = async ({ quiet = false } = {}) => {
    const antes = JSON.stringify(estado.acceso);
    clearTimeout(estado.reintento);
    try {
      estado.acceso = (await api('/admin/check')).base;
      estado.reintentos = 0;
      alCambiar(loQueAbreLaBase(persona, estado.acceso), { quiet, changed: JSON.stringify(estado.acceso) !== antes });
    } catch (error) {
      fallar(error, quiet);
    }
  };
  const revisar = () => {
    if (!tocaRevisar(document.body.classList.contains('locked'), Date.now(), estado.mirado)) return;
    estado.mirado = Date.now();
    mirar({ quiet: true });
  };
  window.addEventListener('focus', revisar);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') revisar(); });
  setInterval(revisar, CADA_MS);
  return { mirar, permisos: () => estado.acceso?.perms || null };
};
