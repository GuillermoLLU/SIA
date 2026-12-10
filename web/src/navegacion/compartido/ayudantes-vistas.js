import { DEL_DOCK } from './constantes.js';

export const vistasDe = (persona) => persona.views || [];

export const puedeVer = (persona, vista) => vistasDe(persona).includes(vista);

export const destinos = (persona) => DEL_DOCK.filter((vista) => puedeVer(persona, vista));

export const primeraVista = (persona) => destinos(persona)[0] || (puedeVer(persona, 'chat') ? 'chat' : 'none');
