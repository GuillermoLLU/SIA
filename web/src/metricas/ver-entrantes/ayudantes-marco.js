import { esc } from '../../ui/html.js';

const pila = (y) => (x, w, partes) => {
  let base = 0;
  return partes.map(({ cls, v }) => {
    if (!v) return '';
    const r = `<rect class="${cls}" x="${x.toFixed(1)}" y="${y(base + v).toFixed(1)}" width="${w.toFixed(1)}" height="${(y(base) - y(base + v)).toFixed(1)}"/>`;
    base += v;
    return r;
  }).join('');
};

export const marcoDeDias = (t, n, tope, ayuda) => {
  const marcas = t.dayTicks(t.m, n), conMes = marcas.some((x) => x.sub);
  const W = 1240, H = 250, L = 52, R = 12, T = 12, B = conMes ? 38 : 26, hueco = (W - L - R) / n;
  const max = Math.max(1, tope) * 1.1, y = (v) => T + (H - T - B) * (1 - v / max), xc = (i) => L + hueco * (i + 0.5);
  const eje = marcas.map(({ k, label, sub }) => `<text x="${xc(k)}" y="${H - (conMes ? 19 : 6)}" text-anchor="middle" class="mt-axis">${label}</text>`
    + (sub ? `<text x="${xc(k)}" y="${H - 4}" text-anchor="middle" class="mt-axis">${sub}</text>` : '')).join('');
  const franjas = Array.from({ length: n }, (_, i) => `<rect class="mt-hit" x="${(L + hueco * i).toFixed(1)}" y="${T}" width="${hueco.toFixed(1)}" height="${H - T - B}" data-tip="${esc(ayuda(i))}"/>`).join('');
  return { hueco, xc, pila: pila(y), svg: (cuerpo) => `<svg viewBox="0 0 ${W} ${H}" class="mt-svg">${t.yGrid({ W, L, R }, y, max)}${cuerpo}${eje}${franjas}</svg>` };
};
