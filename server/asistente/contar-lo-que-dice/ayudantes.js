import { cortar } from './cortar.js';
import { ALGO, COLA_DE_COMANDO, DESCARTADA, DE_LA_PERSONA, MAX_DETALLE, MAX_RESULTADO, NO_SE_PUDO, PREGUNTAR, PRINCIPIO_DE_RESPUESTA, TE_PREGUNTA, INTENCION } from './constantes.js';
import { herramientaDe } from './herramientas.js';

export const deSubagente = ({ agentId, data }) => agentId || data.parentToolCallId;

const cuando = ({ timestamp }) => timestamp || null;

export const deLaPersona = (_, evento) => {
  const { content, source = DE_LA_PERSONA } = evento.data;
  const text = String(content ?? '').trim();
  return source === DE_LA_PERSONA && text ? [{ kind: 'user', id: evento.id, text, ts: cuando(evento) }] : [];
};

export const deCopilot = (_, evento) => {
  const { content, messageId } = evento.data;
  const text = String(content ?? '');
  return ALGO.test(text) ? [{ kind: 'text', id: messageId || evento.id, text, ts: cuando(evento) }] : [];
};

const alPreguntar = (memoria, evento) => {
  const { toolCallId } = evento.data;
  const { question, choices } = Object(evento.data.arguments);
  const texto = String(question ?? '');
  const opciones = Array.isArray(choices) ? choices : [];
  if (opciones.length && texto) {
    memoria.preguntadas.set(toolCallId, texto);
    return [{ kind: 'tool', id: toolCallId, name: 'AskUserQuestion', summary: TE_PREGUNTA, detail: '', ask: [{ question: texto, header: '', multi: false, options: opciones.map((opcion) => ({ label: String(opcion), description: '' })) }], ts: cuando(evento) }];
  }
  memoria.calladas.add(toolCallId);
  return texto ? [{ kind: 'text', id: toolCallId, text: texto, ts: cuando(evento) }] : [];
};

const alUsar = (_, evento) => {
  const { name, summary, detail } = herramientaDe(evento.data);
  return [{ kind: 'tool', id: evento.data.toolCallId, name, summary, detail: cortar(detail, MAX_DETALLE), ts: cuando(evento) }];
};

const callar = (memoria, { data }) => {
  memoria.calladas.add(data.toolCallId);
  return [];
};

export const alEmpezar = (memoria, evento) => {
  const { toolName } = evento.data;
  if (toolName === PREGUNTAR) return alPreguntar(memoria, evento);
  return (toolName === INTENCION ? callar : alUsar)(memoria, evento);
};

const loContestado = (pregunta, { success, result }) => (success === false ? DESCARTADA : `"${pregunta}"="${String(result?.content ?? '').replace(PRINCIPIO_DE_RESPUESTA, '').trim()}"`);

const loDevuelto = ({ success, error, result }) => (success === false ? String(error?.message || NO_SE_PUDO) : String(result?.content ?? '').replace(COLA_DE_COMANDO, ''));

export const alAcabar = (memoria, { data }) => {
  const { toolCallId: id, success } = data;
  if (memoria.calladas.has(id)) return [];
  if (memoria.preguntadas.has(id)) return [{ kind: 'result', id, text: loContestado(memoria.preguntadas.get(id), data), error: false }];
  return [{ kind: 'result', id, text: cortar(loDevuelto(data), MAX_RESULTADO), error: success === false }];
};
