import { esc } from '../../ui/html.js';
import { comparandoSistemas } from './ayudantes-modo.js';
import { ENTRE_SEMANA_O_NO, SOLO_UN_SISTEMA } from './constantes.js';

const estaElegido = (f, dim, k) => !!f[dim]?.has(k);

const selectorDeSistema = (t) => {
  const comparando = comparandoSistemas(t);
  return `<div class="mt-seg mt-seg-sm${comparando ? ' mt-dn-sys-cmp' : ''}" role="group" aria-label="SISU o SGA">${[0, 1].map((k) => {
    const on = comparando || estaElegido(t.m.S.f, 'ss', k);
    const tip = `${comparando ? 'Clic para ver solo ese' : on ? 'Clic para ver los dos (con los turnos de 24 h)' : SOLO_UN_SISTEMA[k]}. Ctrl+clic para ${comparando ? 'dejar de comparar' : 'comparar SISU y SGA, entre semana'}.`;
    return `<button class="mt-seg-b ${on ? 'mt-on' : ''}" data-ring-sys="${k}" aria-pressed="${on}" data-tip="${esc(tip)}">${t.m.DIMS.ss.label(k)}</button>`;
  }).join('')}</div>`;
};

const entreSemanaONo = (m) => `<div class="mt-seg mt-seg-sm" role="group" aria-label="Entre semana o fin de semana">${ENTRE_SEMANA_O_NO.map(([k, l, tip]) => {
  const on = estaElegido(m.S.f, 'we', k);
  return `<button class="mt-seg-b ${on ? 'mt-on' : ''}" data-only="we:${k}" aria-pressed="${on}" data-tip="${esc(on ? 'Clic para ver los dos.' : tip)}">${l}</button>`;
}).join('')}</div>`;

export const selectores = (t) => `<div class="mt-hoy-picks">${selectorDeSistema(t)}</div>`;

export const selectoresConDias = (t) => `<div class="mt-hoy-picks">${selectorDeSistema(t)}${entreSemanaONo(t.m)}</div>`;
