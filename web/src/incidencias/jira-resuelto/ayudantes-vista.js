import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { MODOS, SIN_JIRA } from './constantes.js';

const dato = (etiqueta, valor) => (valor ? `<div><dt>${etiqueta}</dt><dd>${esc(valor)}</dd></div>` : '');
const comentarioHtml = (c, titulo) => `<p class="jr-c"><small>${titulo}${esc(c.by)}${c.at ? ` · ${cuando(c.at)}` : ''}</small>${esc(c.text)}</p>`;

// Lo que dice ahora su Jira (GET /issues/:id/jira): su estado, cuándo se resolvió, el comentario de cierre (el último) y,
// desplegable, su detalle; mientras se pide, que se está mirando
export const introHtml = (j) => {
  if (!j) return '<p class="iss-act-note" data-marca="mirando-el-jira">Mirando su Jira…</p>';
  if (!j.jira) return `<p class="iss-act-note" data-marca="sin-jira">${esc(j.jiraError || SIN_JIRA)}</p>`;
  const d = j.jira;
  const cierre = j.closing;
  return `<div class="jr-intro" data-marca="su-jira">
      <p><b class="iss-code">${esc(d.key)}</b> · ${esc(d.status)}${d.resolved ? ` · resuelto el ${cuando(d.resolved)}` : ''}${j.url ? ` · <a href="${esc(j.url)}" target="_blank" rel="noopener">Abrir en Jira ↗</a>` : ''}</p>
      <p class="jr-resumen">${esc(d.summary)}</p>
      ${cierre ? comentarioHtml(cierre, 'Comentario de cierre · ') : '<p class="jr-c"><small>El Jira no tiene comentarios</small></p>'}
      <details class="jr-mas"><summary>Ver el detalle del Jira</summary>
        <dl class="jr-datos">${dato('Prioridad', d.priority)}${dato('Tipo', d.type)}${dato('Equipo', d.team || d.project)}${dato('Asignado', d.assignee || 'Nadie')}${dato('Abierto', d.created && cuando(d.created))}</dl>
        <p class="jr-c"><small>Descripción</small>${esc(d.description || 'Sin descripción.')}</p>
        ${d.comments.map((c) => comentarioHtml(c, '')).join('')}
        ${d.total > d.comments.length ? `<p class="jr-c"><small>Los ${d.comments.length} últimos de ${d.total} comentarios</small></p>` : ''}
      </details>
    </div>`;
};

// La ventana de una de las dos (modo: diagnose | reopen), con lo que dice su Jira arriba
export const formularioHtml = (modo, id) => {
  const m = MODOS[modo];
  return `<form class="iss-act-form jr" data-act-form="jira-resuelto" data-modo="${modo}" novalidate>
    <header><h3>${m.titulo}</h3><span>${esc(id)}</span></header>
    <section class="jr-su-jira" data-marca="lo-del-jira">${introHtml(null)}</section>
    <label class="iss-field" for="iss-f-jr"><span>${m.etiqueta}</span><textarea id="iss-f-jr" name="${m.campo}" rows="${m.filas}" data-marca="lo-que-se-escribe"></textarea></label>
    <p class="iss-act-note">${m.nota}</p>
    <p class="iss-act-err" data-marca="error-del-jira-resuelto" hidden></p>
    <footer><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" data-marca="hacerlo">${m.ok}</button></footer>
  </form>`;
};
