import { esc } from '../../ui/html.js';
import { FASES } from './constantes.js';
import { estimar, faseDe, quedaTexto } from './ayudantes-estimacion.js';
import { megas, numero } from './ayudantes-numeros.js';

const detalle = (p, id) => {
  if (p.unit === 'bytes') return p.total ? `${megas(p.done)} de ${megas(p.total)}` : `${megas(p.done)} leídos`;
  if (id === 'download' && !p.total) return 'Sin cambios desde la última actualización.';
  if (!Number.isFinite(p.total)) return 'Preparando…';
  return `${numero(p.done || 0)} de ${numero(p.total)} incidencias`;
};

export const avanceDe = (ultimo, { elapsed, phaseMs }) => {
  const p = ultimo || {};
  const fase = faseDe(p);
  const { s, known } = estimar(p, phaseMs);
  return { phase: fase, percent: Math.min(99, Math.floor((100 * elapsed) / (elapsed + s * 1000))), detail: detalle(p, FASES[fase].id), left: known ? quedaTexto(s) : 'Calculando cuánto queda…' };
};

export const tarjetaHtml = ({ phase, percent, detail, left }) => `
  <div class="mt-load-card" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" aria-label="Actualizando las métricas">
    <p class="mt-load-eyebrow">Actualizando las métricas</p>
    <div class="mt-load-figure"><b data-marca="porcentaje-de-la-carga">${percent}</b><span>%</span></div>
    <div class="mt-load-bar"><i style="width:${percent}%"></i></div>
    <div class="mt-load-now"><b data-marca="fase-de-la-carga">${esc(FASES[phase].label)}</b><span data-marca="queda-de-la-carga">${esc(left)}</span></div>
    <p class="mt-load-detail" data-marca="detalle-de-la-carga">${esc(detail)}</p>
    <ol class="mt-load-steps">${FASES.map((x, i) => `<li class="${i < phase ? 'mt-done' : i === phase ? 'mt-now' : ''}"><i></i>${esc(x.label)}</li>`).join('')}</ol>
    <p class="mt-load-note">Mientras tanto, las métricas no se pueden usar: al acabar se abren con los datos nuevos.</p>
  </div>`;
