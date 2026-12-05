import { esc } from '../../ui/html.js';

export const sistemasComparados = (m, ui) => !!ui.ssCmp && !m.CMP();

export const deUnSistema = (m, l, k) => l.filter((i) => m.DIMS.ss.get(i) === k);

const ayudaDelSistema = (m, activos, comparando) => (k) => `${activos.length === 1 && activos[0] === k && !comparando ? 'Clic para ver los dos' : `Clic para ver solo ${m.DIMS.ss.label(k)}`}; Ctrl+clic para ${comparando ? 'dejar de comparar' : 'comparar SISU y SGA'}.`;

export const selectorDeSistemas = (m, ui) => {
  const comparando = sistemasComparados(m, ui), activos = m.S.f.ss?.size ? [...m.S.f.ss] : [0, 1], ayuda = ayudaDelSistema(m, activos, comparando);
  return `<div class="mt-seg mt-seg-sm mt-dn-sys${comparando ? ' mt-dn-sys-cmp' : ''}" role="group" aria-label="SISU o SGA">${[0, 1].map((k) => `<button class="mt-seg-b ${activos.includes(k) ? 'mt-on' : ''}" data-ring-sys="${k}" aria-pressed="${activos.includes(k)}" data-tip="${esc(ayuda(k))}">${m.DIMS.ss.label(k)}</button>`).join('')}</div>`;
};
