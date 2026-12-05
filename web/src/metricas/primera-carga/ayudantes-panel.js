import { fechaCorta } from '../compartido/ayudantes-formato.js';
import { MESES } from '../compartido/constantes-formato.js';
import { DIA } from '../compartido/constantes-reglas.js';
import { LADOS, MS_POR_MINUTO, SEMANA } from './constantes.js';
import { periodSummary, sideDay } from './ayudantes-periodo.js';

const monthsHtml = (m, side, k) => {
  const first = m.monthAt(m.MIN_D), y = Math.floor(k / 12), picked = m.monthAt(sideDay(m, side));
  return MESES.map((mm, j) => {
    const mk = y * 12 + j, cls = [mk === picked ? 'mt-edge' : '', mk === k && mk !== picked ? 'mt-shown' : ''].filter(Boolean).join(' ');
    return `<button data-pick-month="${side}:${mk}" class="${cls}" ${mk < first || mk > m.LASTM ? 'disabled' : ''}>${mm}</button>`;
  }).join('');
};

const daysHtml = (m, side, k) => {
  const { S, MIN_D, END_D } = m, edges = [S.d0, S.d1 - DIA], start = m.minuteOf(k);
  return Array.from({ length: Math.round((m.minuteOf(k + 1) - start) / DIA) }, (_, j) => {
    const d = start + j * DIA;
    const cls = [d >= S.d0 && d < S.d1 ? 'mt-in' : '', edges.includes(d) ? 'mt-edge' : '', d === END_D - DIA ? 'mt-today' : ''].filter(Boolean).join(' ');
    return `<button data-pick-day="${side}:${d}" class="${cls}" ${d < MIN_D || d >= END_D ? 'disabled' : ''}>${j + 1}</button>`;
  }).join('');
};

const sideHtml = (m, side, k) => {
  const first = m.monthAt(m.MIN_D), y = Math.floor(k / 12);
  const lead = (new Date(m.BASE + m.minuteOf(k) * MS_POR_MINUTO).getUTCDay() + 6) % 7;
  return `<div class="mt-side">
      <p class="mt-pp-title">${LADOS[side]}</p>
      <b class="mt-side-date">${fechaCorta(m.BASE + sideDay(m, side) * MS_POR_MINUTO)}</b>
      <div class="mt-side-body">
        <div class="mt-mcol">
          <div class="mt-ynav">
            <button data-year="${side}:-1" aria-label="Año anterior" ${y * 12 <= first ? 'disabled' : ''}>‹</button>
            <b>${m.data.meta.start + y}</b>
            <button data-year="${side}:1" aria-label="Año siguiente" ${(y + 1) * 12 > m.LASTM ? 'disabled' : ''}>›</button>
          </div>
          <div class="mt-months">${monthsHtml(m, side, k)}</div>
        </div>
        <div class="mt-days">${SEMANA.map((w) => `<span>${w}</span>`).join('')}${'<span></span>'.repeat(lead)}${daysHtml(m, side, k)}</div>
      </div>
    </div>`;
};

export const panelDelPeriodo = (m, shown) => `<div class="mt-cal-head">
    <span class="mt-pp-title">Periodo</span><b>${periodSummary(m)}</b>
  </div>
  <div class="mt-pp">${sideHtml(m, 'from', shown.from)}${sideHtml(m, 'to', shown.to)}</div>`;
