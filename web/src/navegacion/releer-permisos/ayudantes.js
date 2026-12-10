import { puedeVer } from '../compartido/ayudantes-vistas.js';
import { SEGUIDAS_MS } from './constantes.js';

export const loQueAbreLaBase = (persona, acceso) => {
  const permisos = acceso?.perms || null;
  return {
    lab: puedeVer(persona, 'lab') && !!permisos?.lab,
    admin: puedeVer(persona, 'admin') && !!permisos?.admin,
    links: puedeVer(persona, 'links') && !!acceso,
    linksEdit: puedeVer(persona, 'links') && !!permisos?.links,
  };
};

export const tocaRevisar = (bloqueada, ahora, ultima) => !bloqueada && ahora - ultima >= SEGUIDAS_MS;
