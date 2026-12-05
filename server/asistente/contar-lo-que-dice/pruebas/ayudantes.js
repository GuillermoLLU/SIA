import { traducir } from '../traducir.js';
import { CUANDO } from './constantes.js';

export const memoria = () => ({ preguntadas: new Map(), calladas: new Set() });

export const evento = (type, data, resto = {}) => ({ id: 'e1', timestamp: CUANDO, type, data, ...resto });

export const deUnaVez = (type, data, resto) => traducir(memoria(), evento(type, data, resto));

export const alUsar = (datos) => deUnaVez('tool.execution_start', { toolCallId: 'c1', ...datos })[0];

export const alDevolver = (datos) => deUnaVez('tool.execution_complete', { toolCallId: 'c1', ...datos });

export const preguntado = (choices, devuelto) => {
  const suya = memoria();
  const empieza = traducir(suya, evento('tool.execution_start', { toolCallId: 'q1', toolName: 'ask_user', arguments: { question: '¿Color?', choices } }));
  return { empieza, acaba: traducir(suya, evento('tool.execution_complete', { toolCallId: 'q1', ...devuelto })) };
};
