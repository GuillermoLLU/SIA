import { esc } from '../../ui/html.js';
import { MARKDOWN } from '../compartido/markdown.js';
import { respuestaDe, seDescarto } from './ayudantes-reglas.js';
import { CONTESTADO, DESCARTADA, SIN_ELEGIR } from './constantes.js';

const planHtml = ({ plan }) => `<div class="cv-plan cv-md">${MARKDOWN.parse(plan)}</div>`;

const preguntaHtml = ({ pregunta, opciones }, opcionHtml) => `<p class="cv-q-text">${esc(pregunta)}</p><div class="cv-opts">${opciones.map(opcionHtml).join('')}</div>`;

const opcionVivaHtml = (opcion, indice) => `<button type="button" class="cv-opt" data-marca="opcion-de-copilot" data-opcion="${indice}"><strong>${esc(opcion)}</strong></button>`;

const opcionHechaHtml = (opcion) => `<div class="cv-opt static"><strong>${esc(opcion)}</strong></div>`;

const respuestaHtml = (fila) => `<ul class="cv-answers"><li><span>${esc(fila.pregunta)}</span><b>→</b><strong data-marca="respuesta-dada">${esc(respuestaDe(fila))}</strong></li></ul>`;

const resumenHtml = (fila) => {
  if (seDescarto(fila)) return `<div class="cv-ask-answer">${SIN_ELEGIR}</div>`;
  return fila.tipo === 'plan' ? `<div class="cv-ask-answer">${esc(fila.resultado)}</div>` : respuestaHtml(fila);
};

const detalleHtml = (fila) => (fila.tipo === 'plan' ? planHtml(fila) : preguntaHtml(fila, opcionHechaHtml));

const hechaHtml = (fila) => `<div class="cv-ask done" data-marca="contestada"><div class="cv-ask-title">${seDescarto(fila) ? DESCARTADA : CONTESTADO}</div>${resumenHtml(fila)}
    <details class="cv-ask-more"><summary>Ver detalle</summary>${detalleHtml(fila)}</details></div>`;

const pieDelPlanHtml = ({ pedida }) => (pedida ? '<div class="cv-ask-foot"><button type="button" class="cv-ask-send" data-marca="aprobar-el-plan" data-decide="si">Aprobar</button><button type="button" class="cv-ask-deny" data-marca="rechazar-el-plan" data-decide="no">Rechazar</button></div>' : '');

const planVivoHtml = (fila) => `<div class="cv-ask" data-marca="plan-de-copilot"><div class="cv-ask-title">Copilot te propone un plan</div>${planHtml(fila)}${pieDelPlanHtml(fila)}</div>`;

const preguntaVivaHtml = (fila) => `<div class="cv-ask" data-marca="pregunta-de-copilot"><div class="cv-ask-title">Copilot te pregunta</div>${preguntaHtml(fila, opcionVivaHtml)}<div class="cv-ask-foot"><button type="button" class="cv-ask-deny" data-marca="ninguna-opcion" data-ninguna title="Descartar las opciones: Copilot espera a lo que escribas">Ninguna</button><span class="cv-ask-hint">o escribe abajo lo que prefieras</span></div></div>`;

const vivaHtml = (fila) => (fila.tipo === 'plan' ? planVivoHtml : preguntaVivaHtml)(fila);

export const tarjetaHtml = (fila) => (fila.hecha ? hechaHtml : vivaHtml)(fila);
