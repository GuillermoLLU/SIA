import { SIN_SESION, VIAS } from './constantes.js';
import { cupoDe } from './ayudantes.js';

export const estadoDe = (cuenta, cupos, ahora) => (cuenta?.isAuthenticated
  ? { ok: true, loggedIn: true, login: cuenta.login || null, via: VIAS.get(cuenta.authType) ?? null, usage: cupoDe(cupos, ahora) }
  : SIN_SESION);
