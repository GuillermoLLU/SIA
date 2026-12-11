import { ESTADO } from '../compartido/constantes.js';
import { A_QUIEN_ESPERA, PENDIENTE } from './constantes.js';

export const nombreDelEstado = (estado) => ESTADO[estado] || estado;

// a quién espera una Pendiente, por su motivo; uno que no se conoce, tal cual, en minúsculas; sin motivo, nada
export const esperaA = (motivo) => (motivo ? A_QUIEN_ESPERA.find(([patron]) => patron.test(motivo))?.[1] || motivo.toLowerCase() : '');

const esPendiente = (estado) => PENDIENTE.test(estado);

// cómo estaba en un paso: el estado y, entre paréntesis, de quién (sin responsable, la cola; si Remedy no lo dice,
// nada) o, en Pendiente con motivo, a quién espera en lugar de la persona
export const estadoDe = ({ status, who, reason }) => {
  if (esPendiente(status) && esperaA(reason)) return `${nombreDelEstado(status)} (${esperaA(reason)})`;
  return `${nombreDelEstado(status)}${who === null || who === undefined ? '' : ` (${who || 'cola'})`}`;
};

// el último paso a Pendiente de una que sigue Pendiente, sin motivo en el historial: el de ahora
const conMotivo = (issue, paso, ultimo) => (ultimo && esPendiente(paso.status) && !paso.reason && esPendiente(issue.status) ? { ...paso, reason: issue.reason } : paso);

// El historial, por orden: cada paso de estado y de responsable («Asignada (cola) → Asignada (Ana)»). Sin él (una foto
// de antes), los cambios de estado de siempre: de qué estado a cuál, o solo el nuevo si no había otro o no cambia
export const pasosDelHistorial = (issue) => (issue.history?.length
  ? issue.history.map(({ at, from, to }, n, todos) => ({ at, text: `${estadoDe(from)} → ${estadoDe(conMotivo(issue, to, n === todos.length - 1))}` }))
  : issue.changes.map(([at, de, a]) => ({ at, text: `${de && de !== a ? `${nombreDelEstado(de)} → ` : ''}${nombreDelEstado(a) ?? ''}` })));
