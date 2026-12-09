import { abreTicket, destinoDe, etiquetaDePrioridad, marcados, minimosDe, prioridadJira } from './ayudantes-destinos.js';
import { calidadDe, notaDe } from './ayudantes-textos.js';
import { enlazado, ticketDe } from './ayudantes-tickets.js';
import { FEED, FLUJOS, PASOS, PLENO, ULTIMO } from './constantes.js';

export const tituloDe = (n) => PASOS.find((paso) => paso.n === n).title;

export const flujoDe = (modo) => FLUJOS[modo === 'link' ? 'link' : 'escalate'];

export const siguienteDe = (modo, n) => {
  const flujo = flujoDe(modo);
  return flujo[flujo.indexOf(n) + 1];
};

export const anteriorDe = (modo, n) => {
  const flujo = flujoDe(modo);
  return flujo[flujo.indexOf(n) - 1];
};

export const comentarioDelFeed = (issue, comprobado) => [
  `Nueva incidencia relacionada: ${issue.id}${issue.center ? ` (centro ${issue.center})` : ''}.`,
  notaDe(comprobado, 'initial') && `Situación inicial: ${notaDe(comprobado, 'initial')}`,
  notaDe(comprobado, 'analysis') && `Análisis: ${notaDe(comprobado, 'analysis')}`,
].filter(Boolean).join('\n\n');

const vacio = (valores, campo) => !/\S/.test(valores[campo] ?? '');

const faltaAlUnir = (valores) => {
  const field = valores.linked === 'other' ? 'linkedOther' : 'linked';
  if (!enlazado(valores)) return { field, text: 'Elige el escalado para seguir' };
  return ticketDe(enlazado(valores)).state === 'ok' ? null : { field, text: 'Escribe una clave válida para seguir' };
};

const faltaElDestino = (valores) => {
  if (vacio(valores, 'dest')) return { field: 'dest', text: 'Elige el equipo para seguir' };
  return valores.dest === 'other' && vacio(valores, 'destOther') ? { field: 'destOther', text: 'Escribe el equipo para seguir' } : null;
};

const faltaTexto = (valores, field, text) => (vacio(valores, field) ? { field, text } : null);

const faltanLosRequisitos = (valores, { destinos, issue }) => {
  const destino = destinoDe(valores, destinos);
  const hechos = marcados(valores);
  if (minimosDe(issue, destino).some((minimo) => minimo.required && !hechos.includes(minimo.key))) return { field: 'mins', text: 'Confirma lo mínimo para seguir' };
  return abreTicket(destino) ? null : faltaTexto(valores, 'sent', 'Cuenta qué has enviado para seguir');
};

export const faltaEnElPaso = (n, valores, contexto) => {
  if (n === 1) return valores.mode === 'link' ? faltaAlUnir(valores) : null;
  if (n === 2) return faltaElDestino(valores);
  if (n === 3) return faltaTexto(valores, 'reason', 'Cuenta el motivo para seguir');
  if (n === 4) return faltanLosRequisitos(valores, contexto);
  return n === FEED ? faltaTexto(valores, 'comment', 'Escribe el comentario para seguir') : null;
};

const avisoAlUnir = (valores, encontrados) => {
  const ticket = ticketDe(enlazado(valores)).value;
  return encontrados.some((abierto) => abierto.ticket === ticket) ? null : { title: 'No está entre las coincidencias', ok: 'Unir igualmente', text: `¿${ticket} es el mismo problema?` };
};

const avisoDeLosRequisitos = (valores, { destinos, issue }) => {
  const destino = destinoDe(valores, destinos);
  const toca = prioridadJira(issue.priority);
  if (destino?.opens === 'jira' && valores.jiraPriority && valores.jiraPriority !== toca) return { title: 'Prioridad del Jira distinta', ok: 'Continuar', text: `Por su criticidad le toca «${etiquetaDePrioridad(toca)}»; has elegido «${etiquetaDePrioridad(valores.jiraPriority)}».` };
  return !abreTicket(destino) && calidadDe(valores.sent, PLENO.sent).level === 'low' ? { title: 'Evidencia muy breve', ok: 'Continuar', text: 'Es la única prueba del escalado.' } : null;
};

export const avisoDelPaso = (n, valores, contexto) => {
  if (n === 1) return valores.mode === 'link' ? avisoAlUnir(valores, contexto.encontrados) : null;
  if (n === 3) return calidadDe(valores.reason, PLENO.reason).level === 'low' ? { title: 'Motivo muy breve', ok: 'Continuar', text: 'El destino puede devolverla.' } : null;
  return n === 4 ? avisoDeLosRequisitos(valores, contexto) : null;
};

export const pasoDondeSeguir = (guardado, contexto) => {
  if (!guardado) return 1;
  if (guardado.mode === 'link') return Number(guardado.step) === FEED && !faltaEnElPaso(1, guardado) ? FEED : 1;
  const paso = Math.min(Number(guardado.step) || 1, ULTIMO);
  return FLUJOS.escalate.find((n) => n === paso || faltaEnElPaso(n, guardado, contexto));
};

const propuestaDeLaFoto = (issue, abiertos) => {
  const conocido = ticketDe(issue.vendorTicket);
  if (conocido.state !== 'ok') return { mode: 'escalate' };
  return abiertos.some((abierto) => abierto.ticket === conocido.value) ? { mode: 'link', linked: conocido.value } : { mode: 'link', linked: 'other', linkedOther: conocido.value };
};

export const valoresDeInicio = ({ issue, abiertos, comprobado, guardado }) => {
  if (guardado) return { ...guardado, comment: guardado.comment || comentarioDelFeed(issue, comprobado) };
  return { jiraPriority: prioridadJira(issue.priority), reason: comprobado.analysis.text, comment: comentarioDelFeed(issue, comprobado), ...propuestaDeLaFoto(issue, abiertos) };
};

// Lo que se avisa al acabar, con lo que ha devuelto el bridge (result): su aviso, si lo trae; si no, lo hecho en Remedy
export const avisoDeLoHecho = ({ target, mode, result }, issue) => {
  if (result?.warning) return result.warning;
  const causaRaiz = issue.status === 'RESOLVED';
  const bug = result?.categorized ? '; categorizada como bug del sistema' : '';
  if (mode === 'link') return `Unida a ${target}${causaRaiz ? '' : ': Pendiente de proveedor y centro avisado'}${bug} en Remedy${result?.jira === 'commented' ? ', y comentado en el Jira' : ''}.`;
  return `Escalada a ${target}${causaRaiz ? ' por la causa raíz' : ''}: nota [NUEVO ESCALADO]${causaRaiz ? '' : ', aviso al centro y Pendiente (proveedor)'}${result?.background ? ', y los antecedentes con lo buscado en Jira' : ''}${bug} en Remedy. El Jira aún no se crea (falta conectar SIGLO).`;
};
