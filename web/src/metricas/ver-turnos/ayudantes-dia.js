import { esc } from '../../ui/html.js';
import { numero } from '../compartido/ayudantes-formato.js';
import { escalaDelDia } from './ayudantes-escala.js';
import { TURNOS } from './constantes.js';

const franjas = ({ edge, band }, { H, T, B }) => {
  const franja = (desde, hasta, k) => { const b = band(desde, hasta); return `<rect x="${b.x.toFixed(1)}" y="${T}" width="${b.width.toFixed(1)}" height="${H - T - B}" class="mt-band${k}"/>`; };
  return franja(0, 7, 2) + franja(7, 15, 0) + franja(15, 23, 1) + franja(23, 24, 2)
    + [[3.5, 2], [11, 0], [19, 1]].map(([h, k]) => `<text x="${edge(h).toFixed(1)}" y="${T - 8}" text-anchor="middle" class="mt-axis">${TURNOS[k]}</text>`).join('');
};

export const diaEn24Horas = (t, series) => {
  const marco = { W: 1100, H: 260, L: 46, R: 12, T: 22, B: 24 }, { W, H, L, R } = marco, escala = escalaDelDia(series, marco), { max, x, y } = escala;
  const horas = [0, 3, 6, 9, 12, 15, 18, 21].map((h) => `<text x="${x(h)}" y="${H - 6}" text-anchor="middle" class="mt-axis">${h} h</text>`).join('');
  const lineas = series.map((s) => `<polyline class="mt-line ${s.cls}" points="${s.v.map((v, h) => `${x(h).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>`
    + s.v.map((v, h) => `<circle cx="${x(h).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3" class="mt-dot ${s.cls}" data-tip="${esc(`${s.label} · de ${h} a ${h + 1} h\n${numero(v)}`)}"/>`).join('')).join('');
  return `<div class="mt-legend">${series.map((s) => `<span><i class="mt-key ${s.cls}"></i>${esc(s.label)}</span>`).join('')}</div><svg viewBox="0 0 ${W} ${H}" class="mt-svg">${franjas(escala, marco)}${t.yGrid({ W, L, R }, y, max)}${horas}${lineas}</svg>`;
};
