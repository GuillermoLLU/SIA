import { equipoDe, notaDeTraspaso } from './ayudantes-reglas.js';

export const aUnCompanero = async (api, ids, campos) => (await api('/issues/transfer', { method: 'POST', body: { ids, to: campos.to, comment: campos.comment.trim() } })).results;

export const aOtroEquipo = async (api, ids, campos) => (await api('/issues/notes', { method: 'POST', body: { ids, body: notaDeTraspaso(equipoDe(campos.team), campos.comment) } })).results;
