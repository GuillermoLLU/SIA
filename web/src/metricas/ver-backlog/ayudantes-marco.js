import { esc } from '../../ui/html.js';
import { DIA } from '../compartido/constantes-tiempo.js';
import { marcasDeTramos, tramosDeDias } from './ayudantes-tramos.js';
import { PASOS } from './constantes.js';

export const diasDelBacklog = (m) => [m.S.d0, Math.max(1, Math.round((Math.min(m.S.d1, m.END_D) - m.S.d0) / DIA))];

export const pasoElegido = (ui) => PASOS.find(([k]) => k === ui.evoStep) || PASOS[0];

const cuando = (m, paso, d0, n) => (b) => {
  const hasta = paso !== 'day' && b.to === n - 1 ? ' (hasta la última carga)' : '';
  if (paso === 'day') return `${m.dayName(d0 + b.from * DIA)}, al acabar el día`;
  if (paso === 'week') return `Semana del ${m.dayName(d0 + b.from * DIA)} al ${m.dayName(d0 + b.to * DIA)}, al acabar${hasta}`;
  return `${m.monthName(m.monthAt(d0 + b.from * DIA))}, al acabar el mes${hasta}`;
};

export const porPasos = (t, n, d0) => {
  const paso = pasoElegido(t.ui)[0], tramos = tramosDeDias(t.m, n, paso, d0);
  return { tramos, en: (v) => tramos.map((b) => v[b.to]), cuando: cuando(t.m, paso, d0, n), marcas: marcasDeTramos(t, tramos, paso) };
};

export const selectorDePasos = (ui) => `<div class="mt-seg mt-seg-sm" role="group" aria-label="Cada cuánto">${PASOS.map(([k, l]) => { const on = k === pasoElegido(ui)[0]; return `<button class="mt-seg-b ${on ? 'mt-on' : ''}" data-evo-step="${k}" aria-pressed="${on}">${l}</button>`; }).join('')}</div>`;

const ejeX = (marcas, x, H, conMes) => marcas.map(({ k, label, sub }) => `<text x="${x(k)}" y="${H - (conMes ? 19 : 6)}" text-anchor="middle" class="mt-axis">${label}</text>`
  + (sub ? `<text x="${x(k)}" y="${H - 4}" text-anchor="middle" class="mt-axis">${sub}</text>` : '')).join('');

const pila = (y) => (x, w, partes) => {
  let base = 0;
  return partes.map(({ cls, v }) => {
    if (!v) return '';
    const r = `<rect class="${cls}" x="${x.toFixed(1)}" y="${y(base + v).toFixed(1)}" width="${w.toFixed(1)}" height="${(y(base) - y(base + v)).toFixed(1)}"/>`;
    base += v;
    return r;
  }).join('');
};

export const marcoDeBarras = (t, forma, n, tope, ayuda, marcas) => {
  const conMes = marcas.some((x) => x.sub);
  const W = forma.ancho, H = Math.round(250 * forma.alto), L = 52, R = 12, T = 12, B = conMes ? 38 : 26, hueco = (W - L - R) / n;
  const max = Math.max(1, tope) * 1.1, y = (v) => T + (H - T - B) * (1 - v / max), xc = (i) => L + hueco * (i + 0.5);
  const franjas = Array.from({ length: n }, (_, i) => `<rect class="mt-hit" x="${(L + hueco * i).toFixed(1)}" y="${T}" width="${hueco.toFixed(1)}" height="${H - T - B}" data-tip="${esc(ayuda(i))}"/>`).join('');
  return { hueco, xc, y, pila: pila(y), svg: (cuerpo) => `<svg viewBox="0 0 ${W} ${H}" class="mt-svg">${t.yGrid({ W, L, R }, y, max)}${cuerpo}${ejeX(marcas, xc, H, conMes)}${franjas}</svg>` };
};

export const marcoDeLineas = (t, forma, valores, n, marcas) => {
  const conMes = marcas.some((x) => x.sub);
  const W = forma.ancho, H = Math.round(230 * forma.alto), L = 52, R = 12, T = 12, B = conMes ? 38 : 26;
  const { max, x, y } = t.lineScale(valores, n - 1, { W, H, L, R, T, B });
  return { W, H, L, R, T, B, x, y, rejilla: t.yGrid({ W, L, R }, y, max), eje: ejeX(marcas, x, H, conMes) };
};
