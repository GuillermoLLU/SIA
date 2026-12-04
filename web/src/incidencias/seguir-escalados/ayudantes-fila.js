import { esc } from '../../ui/html.js';
import { criticidadHtml, origenHtml, traspasadaHtml } from '../compartido/ayudantes-piezas.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { MOTIVO } from '../compartido/constantes.js';
import { quietud } from './ayudantes-reglas.js';
import { ESTADO_DEL_JIRA } from './constantes.js';

const quietaHtml = (i, ahora) => {
  const q = quietud(i, ahora);
  return `<span class="iss-still ${q.nivel}" title="Sin moverse desde el ${cuando(i.modified)}"><b>${q.texto}</b> sin moverse</span>`;
};

const jiraHtml = (j) => `<span class="iss-jira ${esc(j.state)}" title="Jira ${esc(ESTADO_DEL_JIRA[j.state] || j.state)}">${esc(j.key)}<i>${esc(ESTADO_DEL_JIRA[j.state] || j.state)}</i></span>`;

const esperaHtml = (i) => (i.jira ? jiraHtml(i.jira) : i.reason ? `<span class="iss-reason">${esc(MOTIVO[i.reason] || i.reason)}</span>` : '');

const duenoHtml = (i) => `<span class="iss-owner${i.mine ? ' mine' : ''}">${i.mine ? 'Tuya' : esc(i.owner || 'Sin dueño')}</span>`;

const filaHtml = (i, ahora, dueno) => `<button class="iss-item" data-id="${esc(i.id)}">
    <span class="iss-line">${criticidadHtml(i.priority)}<span class="iss-code">${esc(i.center || '—')}</span>${origenHtml(i)}${dueno}${esperaHtml(i)}${traspasadaHtml(i.transferred)}</span>
    <span class="iss-text">${esc(i.text)}</span>${quietaHtml(i, ahora)}
  </button>`;

export const filaMiaHtml = (i, ahora) => `<div class="iss-esc-row">${filaHtml(i, ahora, '')}${i.claimed ? `<div class="iss-esc-acts"><button type="button" data-desk-transfer="${esc(i.id)}">Traspasar</button></div>` : ''}</div>`;

export const filaDelEquipoHtml = (e, ahora) => {
  const acciones = [
    e.jira.url ? `<a href="${esc(e.jira.url)}" target="_blank" rel="noopener" title="Abrir ${esc(e.jira.key)} en Jira">Jira ↗</a>` : '',
    e.mine ? '' : `<button type="button" data-esc-reassign="${esc(e.id)}">Reasignar</button>`,
  ].join('');
  return `<div class="iss-esc-row">${filaHtml(e, ahora, duenoHtml(e))}${acciones ? `<div class="iss-esc-acts">${acciones}</div>` : ''}</div>`;
};
