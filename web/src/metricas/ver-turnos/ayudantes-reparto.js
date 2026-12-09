import { esc } from '../../ui/html.js';
import { enPorcentaje, numero } from '../compartido/ayudantes-formato.js';

const fila = (t, nombres) => (r) => {
  const total = r.v.reduce((a, b) => a + b, 0), lado = r.k != null && t.m.CMP();
  return `<div class="mt-split${r.f ? ` mt-clk ${t.focusCls(r.f)}` : ''}"${r.f ? ` data-f="${r.f}"` : ''}><span class="mt-split-l">${lado ? `<i class="mt-sw mt-c${r.k}"></i>` : ''}${esc(r.label)}</span><span class="mt-hbar mt-split-b">${total ? r.v.map((v, j) => `<i class="mt-part${j}" style="width:${v / total * 100}%" data-tip="${esc(`${r.label}${lado ? ` · ${t.name(r.k)}` : ''}\n${nombres[j]}: ${numero(v)} (${enPorcentaje(v / total)})`)}">${v / total >= 0.08 ? enPorcentaje(v / total) : ''}</i>`).join('') : ''}</span><span class="mt-split-n">${numero(total)}</span></div>`;
};

export const reparto = (t, nombres, lista) => `<div class="mt-legend">${nombres.map((n, j) => `<span><i class="mt-part${j}"></i>${n}</span>`).join('')}</div>` + lista.map(fila(t, nombres)).join('');
