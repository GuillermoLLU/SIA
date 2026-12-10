import { COMPROBAR, SIN_SESION } from './constantes.js';

export const modoDe = (conocimiento) => (conocimiento === 'demand' ? 'demand' : 'auto');

export const elegir = (visibles, pedidos) => (Array.isArray(pedidos) && pedidos.length ? visibles.filter((id) => pedidos.includes(id)) : visibles);

export const porQueNo = (error) => (error.sinSesion ? SIN_SESION : { type: 'error', message: `Copilot no arrancó: ${error.message}. ${COMPROBAR}` });

export const abiertoNuevo = ({ id, modo, issue }) => ({ id, chat: null, listo: null, corte: new AbortController(), ws: null, meta: { knowledge: modo, starting: true, ...(issue && { issue }) } });
