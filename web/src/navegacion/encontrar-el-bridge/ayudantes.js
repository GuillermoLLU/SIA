import { PARES_DE_PUERTOS } from './constantes.js';

export const direccionesDe = ({ w, a }) => ({ wsUrl: `ws://localhost:${w}`, apiBase: `http://localhost:${a}/api` });

export const desdeLaDireccion = (q) => (q.get('ws') && q.get('api') ? direccionesDe({ w: q.get('ws'), a: q.get('api') }) : null);

export const elegirBridge = (encontrados) => encontrados.find((f) => f.dev) || encontrados[0] || { w: PARES_DE_PUERTOS[0][0], a: PARES_DE_PUERTOS[0][1] };
