import { anotarEnElBridge, deLaIssue } from '../compartido/ayudantes-bridge.js';
import { equipoDe, notaDeTraspaso } from './ayudantes-reglas.js';

export const aUnCompanero = (api, id, campos) => api(`${deLaIssue(id)}/transfer`, { method: 'POST', body: { to: campos.to, comment: campos.comment.trim() } });

export const aOtroEquipo = (api, id, campos) => anotarEnElBridge(api, id, { body: notaDeTraspaso(equipoDe(campos.team), campos.comment) });

const resultadoDe = (una, id) => una(id).then(() => ({ id }), (error) => ({ id, error: error.message }));

export const traspasarTodas = async (ids, una) => {
  const resultados = [];
  for (const id of ids) resultados.push(await resultadoDe(una, id));
  return resultados;
};
