import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { CRITICIDAD, ESTADO } from '../compartido/constantes.js';
import { enlazadas, filtrosTexto, pasoSiguiente, pieDeLosPasos } from './ayudantes-reglas.js';
import { HECHAS, SOLO_DE_MI_MESA } from './constantes.js';

// Un nodo del grafo: la incidencia, que se abre al pulsarla, con su papel; la de ahora, resaltada; la que no se
// conoce, solo su número; la resuelta o cerrada, un antecedente
const nodoHtml = (n, papel, yo) => (n.missing
  ? `<span class="rel-nodo fuera" data-marca="nodo"><span class="rel-papel">${papel}</span><b class="iss-code">${esc(n.id)}</b><small>Fuera de la foto</small></span>`
  : `<button type="button" class="rel-nodo${n.id === yo ? ' yo' : ''}${HECHAS.has(n.status) ? ' hecha' : ''}" data-marca="nodo" data-id="${esc(n.id)}" title="${esc(n.text)}">
      <span class="rel-papel">${papel}${n.id === yo ? ' · esta' : ''}${HECHAS.has(n.status) ? ' · antecedente' : ''}</span>
      <span class="rel-nodo-linea"><b class="iss-code">${esc(n.id)}</b><b class="iss-sev ${esc(n.priority)}">${esc(CRITICIDAD[n.priority] || n.priority)}</b></span>
      <small>${esc(n.centerName || n.center || '—')}${n.module ? ` · ${esc(n.module)}` : ''} · ${esc(ESTADO[n.status] || n.status)}</small>
      <span class="rel-nodo-texto">${esc(n.text)}</span>
    </button>`);

// El grupo como un árbol: la padre arriba y sus hijas debajo, unidas con líneas
export const grafoHtml = (grupo, yo) => `<div class="rel-arbol" role="group" aria-label="Grupo de recurrencia de ${esc(grupo.parent.id)}" data-marca="grupo">
      <div class="rel-raiz">${nodoHtml(grupo.parent, 'Padre', yo)}</div>
      <ul class="rel-hijas">${grupo.children.map((c) => `<li>${nodoHtml(c, 'Hija', yo)}</li>`).join('')}</ul>
    </div>`;

// Lo que tiene en Remedy
export const familiaHtml = (r) => {
  if (r.parent) return `Es recurrencia de <b>${esc(r.parent)}</b>.`;
  return r.children.length ? `Es la padre de ${r.children.map((c) => `<b>${esc(c)}</b>`).join(', ')}.` : 'Sin relacionar en Remedy.';
};

// Los antecedentes, solo información: después de la recurrencia; anotados, la nota; los de su grupo, que se
// registrarán; si no, que se buscarán
export const antecedentesHtml = ({ steps, background: b }) => {
  if (!steps.recurrence) return '<p class="iss-low">Después de la recurrencia.</p>';
  if (steps.background) return `<p class="rel-estado">Anotados${b.note ? `: «${esc(b.note)}»` : '.'}</p>`;
  if (!b.found.length) return '<p class="rel-estado">Sin anotar: su grupo no tiene resueltas ni cerradas.</p>';
  const plural = b.found.length === 1 ? '' : 's';
  return `<p class="rel-estado">Su grupo tiene ${b.found.length} resuelta${plural} o cerrada${plural}: son sus antecedentes, sin anotar aún.</p>
      <ul class="rel-halladas" data-marca="antecedentes-del-grupo">${b.found.map((n) => `<li><b class="iss-code">${esc(n.id)}</b> · ${esc(ESTADO[n.status] || n.status)}${n.resolved ? ` el ${cuando(n.resolved)}` : ''} · ${esc(n.text)}</li>`).join('')}</ul>`;
};

// el pie: «Buscar relaciones» en el paso que toca, solo en una de mi mesa
export const pieHtml = (r) => (r.editable ? `<div class="rel-pie">
      <button type="button" class="lab-btn primary" data-rel-open data-step="${pasoSiguiente(r.steps)}" data-marca="buscar-relaciones">Buscar relaciones</button>
      <small>${pieDeLosPasos(r.steps)}</small>
    </div>` : `<p class="iss-low">${SOLO_DE_MI_MESA}</p>`);

// las enlazadas que trae la foto del CSV, si las trae
export const enlazadasHtml = (relacionadas) => (relacionadas ? `<p class="rel-enlazadas" data-marca="enlazadas">${enlazadas(relacionadas).map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : '');

// cómo va la recurrencia, con las abiertas sin relacionar por los filtros del método
export const recurrenciaHtml = (issue, r, abiertas) => `<p class="rel-estado">${r.steps.recurrence ? 'Anotada.' : 'Sin anotar.'} Abiertas ${esc(filtrosTexto(r.method, r.options))} · ${issue.sisu ? 'SISU' : 'SGA'}, los filtros del método: <b>${abiertas}</b> sin relacionar con esta.</p>`;
