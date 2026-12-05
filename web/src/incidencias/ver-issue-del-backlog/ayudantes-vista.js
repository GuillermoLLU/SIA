import { esc } from '../../ui/html.js';
import { cuando, cuandoFrenteA, cuandoIso, hace } from '../compartido/ayudantes-fechas.js';
import { criticidadHtml, origenHtml } from '../compartido/ayudantes-piezas.js';
import { CRITICIDAD, ESTADO, MOTIVO } from '../compartido/constantes.js';
import { primeraLinea } from './ayudantes-reglas.js';
import { SIN_NOTAS, SIN_NOTAS_EN_LA_FOTO } from './constantes.js';

export const notasHtml = (notas, ahora) => {
  if (!notas) return SIN_NOTAS_EN_LA_FOTO;
  if (!notas.length) return SIN_NOTAS;
  return `<div class="iss-wl">${[...notas].reverse().map((n, k) => `<details class="iss-wl-card" data-marca="nota-de-remedy"${k === 0 ? ' open' : ''}>
      <summary><b>${esc(n.who)}</b><span class="iss-wl-peek">${esc(primeraLinea(n.text))}</span><time>${cuandoFrenteA(n.at, ahora)}</time></summary>
      <p>${esc(n.text)}</p>
    </details>`).join('')}</div>`;
};

const priorizarHtml = ({ prio }) => `<div class="bl-act"><h5>Priorizar</h5>
    <button class="lab-btn primary" data-prioritize ${prio ? 'disabled' : ''}>${prio ? 'Ya priorizada' : 'Priorizar'}</button>
    <small class="bl-act-note">Pendiente: es la etiqueta PRIO de Remedy y SIA aún no puede escribirla.</small></div>`;

export const panelHtml = ({ detalle, ahora, asignacion }) => {
  const { issue: i, claimedBy } = detalle;
  return `<header class="bl-side-h">
      <span class="iss-code">${esc(i.id)}</span>${i.link ? `<a class="bl-side-link" href="${esc(i.link)}" target="_blank" rel="noopener">Abrir en Remedy ↗</a>` : ''}
      <button class="modal-close" data-side-close aria-label="Cerrar">×</button>
    </header>
    <div class="bl-side-body" data-marca="panel-de-la-issue">
      <h3 class="bl-side-title">${esc(i.text)}</h3>
      <p class="iss-line">${criticidadHtml(i.priority)}<span class="iss-code">${esc(i.center || '—')}</span>${origenHtml(i)}${i.prio ? '<span class="iss-prio">Priorizada por negocio</span>' : ''}<span class="iss-when">hace ${hace(i.reported, ahora)}</span></p>
      ${claimedBy ? `<p class="bl-side-warn" data-marca="ya-la-tiene">Ya la tiene ${esc(claimedBy.name)} desde el ${cuandoIso(claimedBy.at)}: ha salido de la cola.</p>` : ''}
      ${asignacion.errorHtml()}
      <div class="bl-acts">${claimedBy ? '' : priorizarHtml(i) + asignacion.formularioHtml(i)}</div>
      <h4 class="iss-sub">Lo que dice el centro <span class="iss-low">· ${cuando(i.reported)}</span></h4>
      <div class="iss-notes">${esc(i.notes || 'Sin descripción.')}</div>
      <h4 class="iss-sub">Ficha</h4>
      <dl class="iss-kv">
        <dt>Estado</dt><dd>${esc(ESTADO[i.status] || i.status)}${i.reason ? ` · ${esc(MOTIVO[i.reason] || i.reason)}` : ''}</dd>
        <dt>Criticidad</dt><dd>${esc(CRITICIDAD[i.priority] || i.priority)}</dd>
        <dt>Categoría</dt><dd>${esc(i.category || '—')}</dd>
        <dt>Responsable</dt><dd>${esc(i.assignee || 'Nadie en Remedy')}</dd>
        <dt>Reportada</dt><dd>${cuando(i.reported)}</dd>
        <dt>Último cambio</dt><dd>${cuando(i.modified)}</dd>
      </dl>
      <details class="bl-side-wl" data-marca="notas-de-remedy"><summary>Notas de Remedy${i.worklog?.length ? ` <span>${i.worklog.length}</span>` : ''}</summary>${notasHtml(i.worklog, ahora)}</details>
    </div>`;
};
