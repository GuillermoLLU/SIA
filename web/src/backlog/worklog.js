import { esc } from '../ui/html.js';
import { whenLabel, newestFirst } from '../issues/format.js';

export const firstLine = (text) => { const l = String(text).trim().split('\n')[0]; return l.length > 90 ? `${l.slice(0, 90)}…` : l; };
export const worklogHtml = (worklog, now = new Date()) => {
  if (!worklog) return '<p class="iss-empty">La foto cargada no trae las notas de Remedy: carga un CSV nuevo de la consulta.</p>';
  if (!worklog.length) return '<p class="iss-empty">Sin notas de trabajo en Remedy.</p>';
  return `<div class="iss-wl">${newestFirst(worklog).map((n, k) => `<details class="iss-wl-card"${k === 0 ? ' open' : ''}>
      <summary><b>${esc(n.who)}</b><span class="iss-wl-peek">${esc(firstLine(n.text))}</span><time>${whenLabel(n.at, now)}</time></summary>
      <p>${esc(n.text)}</p>
    </details>`).join('')}</div>`;
};
