import { esc } from '../ui/html.js';
import { num } from './format.js';

export const PHASES = [
  { id: 'prepare', label: 'Preparar el conector de Snowflake', usual: 5 },
  { id: 'connect', label: 'Conectar con Snowflake', usual: 5 },
  { id: 'download', label: 'Sincronizando nuevas y modificadas', usual: 10 },
  { id: 'compute', label: 'Recalcular el informe', usual: 35 },
  { id: 'jira', label: 'Traer los tickets de Jira', usual: 10, unit: 'tickets' },
];
// Antes de esto, el ritmo de una fase aún no dice nada.
const SETTLE_MS = 2000;

const phaseOf = (p) => Math.max(0, PHASES.findIndex((x) => x.id === p?.phase));
// Lo que suelen tardar las fases que vienen detrás.
const ahead = (phase) => PHASES.slice(phase + 1).reduce((s, x) => s + x.usual, 0);
// Lo que le queda a una fase sin cifras: lo habitual menos lo que lleva; si se alarga, nunca menos de un poco.
const guess = (usual, ms) => Math.max(usual - ms / 1000, usual * 0.15);

// Los segundos que quedan y si son de fiar (known: false mientras solo es lo habitual). Con cifras (leer o recalcular),
// lo que falta de la fase en curso a su ritmo desde que empezó (phaseMs); sin ellas, lo habitual.
export const estimate = (p, phaseMs) => {
  const phase = phaseOf(p), rest = ahead(phase), id = PHASES[phase].id;
  if (id === 'download' && !p.total) return { s: rest, known: true };
  const msEach = (id === 'download' || id === 'compute') && p.done && phaseMs >= SETTLE_MS ? phaseMs / p.done : null;
  if (msEach !== null) return { s: ((p.total - p.done) * msEach) / 1000 + rest, known: true };
  return { s: guess(PHASES[phase].usual, phaseMs) + rest, known: id === 'compute' };
};

export const leftLabel = (s) => {
  if (s < 10) return 'Casi está';
  if (s < 60) return `Quedan unos ${Math.ceil(s / 5) * 5} s`;
  const min = Math.round(s / 60);
  return min === 1 ? 'Queda un minuto, más o menos' : `Quedan unos ${min} min`;
};

const DETAIL = {
  prepare: 'Cargando el conector: la primera vez tras arrancar SIA puede tardar un poco.',
  connect: 'Si se abre el navegador, entra con tu cuenta de Inditex.',
};

export const progressOf = (last, { elapsed, phaseMs }) => {
  const p = last ?? {};   // sin avance aún (null), la primera pintura
  const phase = phaseOf(p), id = PHASES[phase].id;
  const { s, known } = estimate(p, phaseMs);
  const percent = Math.min(99, Math.floor((100 * elapsed) / (elapsed + s * 1000)));
  const detail = DETAIL[id]
    ?? (id === 'download' && !p.total ? 'Sin cambios desde la última actualización.'
        : !Number.isFinite(p.total) ? 'Preparando…'   // todavía no hay cifras del servidor
          : `${num(p.done || 0)} de ${num(p.total)} ${PHASES[phase].unit || 'incidencias'}`);
  return { phase, percent, detail, left: known ? leftLabel(s) : 'Calculando cuánto queda…' };
};

// La tarjeta: el porcentaje, la barra, la fase con lo que queda y su detalle, y los pasos (hechos, el de ahora, los que faltan).
export const progressHtml = ({ phase, percent, detail, left }) => `
  <div class="mt-load-card" data-marca="tarjeta-de-la-actualizacion" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" aria-label="Actualizando las métricas">
    <p class="mt-load-eyebrow">Actualizando las métricas</p>
    <div class="mt-load-figure"><b data-marca="porcentaje-de-la-actualizacion">${percent}</b><span>%</span></div>
    <div class="mt-load-bar"><i data-marca="barra-de-la-actualizacion" style="width:${percent}%"></i></div>
    <div class="mt-load-now"><b data-marca="fase-de-la-actualizacion">${esc(PHASES[phase].label)}</b><span data-marca="queda-de-la-actualizacion">${esc(left)}</span></div>
    <p class="mt-load-detail" data-marca="detalle-de-la-actualizacion">${esc(detail)}</p>
    <ol class="mt-load-steps" data-marca="pasos-de-la-actualizacion">${PHASES.map((x, i) => `<li class="${i < phase ? 'mt-done' : i === phase ? 'mt-now' : ''}"><i></i>${esc(x.label)}</li>`).join('')}</ol>
    <p class="mt-load-note">Mientras tanto, las métricas no se pueden usar: al acabar se abren con los datos nuevos.</p>
  </div>`;
