import { esc } from '../../ui/html.js';
import { enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { DIA } from '../compartido/constantes-tiempo.js';
import { atendidoDelBacklog, entradasDeCadaDia } from './ayudantes-flujo.js';
import { marcoDeDias } from './ayudantes-marco.js';
import { DEL_BACKLOG, FLUJO, MISMO_DIA, VISTAS } from './constantes.js';

const enFoco = (ui) => ui.flowFocus || [];

const apagada = (ui, k) => enFoco(ui).length > 0 && !enFoco(ui).includes(k);

const suma = (v) => v.reduce((s, x) => s + x, 0);

const clave = (ui, k, label, cls, ayuda = '') => {
  const elegida = enFoco(ui).includes(k);
  return `<button class="mt-fl-tg ${elegida ? 'mt-sel' : apagada(ui, k) ? 'mt-off' : ''}" data-flk="${k}" aria-pressed="${elegida}" data-tip="${esc(`${ayuda}${ayuda ? '\n' : ''}Clic: centrarse en esta (otro clic, soltarla). Ctrl+clic: sumarla.`)}"><i class="mt-dn-sw ${cls}"></i>${label}</button>`;
};

const nota = (m, d0, flujo, todo, total) => (i) => `${m.dayName(d0 + i * DIA)}\nEntraron: ${numero(flujo.inc[i])}`
  + `\nAtendidas de las que entraron ese día: ${numero(todo(i))} (${FLUJO.map(([k, l]) => `${numero(flujo[k][i])} ${l.toLowerCase()}`).join(', ')})`
  + (total ? `\nAtendidas del backlog: ${numero(flujo.bkl[i])}\nEn total: ${numero(todo(i) + flujo.bkl[i])}` : '');

const leyenda = (ui, flujo, hechas, delBacklog, total) => `<div class="mt-legend" data-marca="leyenda-de-lo-atendido"><span><i class="mt-dn-sw mt-dn-asig"></i>Entrantes</span>${FLUJO.map(([k, l, cls]) => clave(ui, k, l, cls)).join('')}
      ${total ? clave(ui, 'bkl', 'Atendidas del backlog', 'mt-fl-bkl', DEL_BACKLOG) : ''}
      <span class="mt-mut">En el periodo${enFoco(ui).length > 0 ? ', con lo marcado' : ''}: ${numero(suma(flujo.inc))} entrantes · ${numero(suma(hechas))} atendidas el día que entraron (${suma(flujo.inc) ? enPorcentaje(suma(hechas) / suma(flujo.inc)) : '—'})${total ? ` · ${numero(suma(delBacklog))} del backlog` : ''}</span></div>`;

const grafica = (t, filas, total) => {
  const { m, ui } = t, d0 = m.S.d0, n = Math.max(1, Math.round((Math.min(m.S.d1, m.END_D) - d0) / DIA));
  const tipos = FLUJO.map(([k]) => k), flujo = { ...entradasDeCadaDia(m, filas, d0, n), bkl: atendidoDelBacklog(m, filas, d0, n, tipos) }, elegido = atendidoDelBacklog(m, filas, d0, n, tipos.filter((k) => !apagada(ui, k)));
  const todo = (i) => FLUJO.reduce((s, [k]) => s + flujo[k][i], 0), dibujado = total ? (enFoco(ui).length ? elegido : flujo.bkl) : flujo.bkl.map(() => 0);
  const hechas = flujo.inc.map((_, i) => FLUJO.reduce((s, [k]) => s + (apagada(ui, k) ? 0 : flujo[k][i]), 0)), delBacklog = total && !apagada(ui, 'bkl') ? elegido : flujo.bkl.map(() => 0);
  const f = marcoDeDias(t, n, Math.max(...flujo.inc, ...flujo.inc.map((_, i) => todo(i) + dibujado[i])), nota(m, d0, flujo, todo, total));
  const ancho = Math.max(1, f.hueco * 0.36 - 1);
  const barras = Array.from({ length: n }, (_, i) => f.pila(f.xc(i) - ancho - 1, ancho, [{ cls: 'mt-dn-asig', v: flujo.inc[i] }])
    + f.pila(f.xc(i) + 1, ancho, [...FLUJO.map(([k, , cls]) => ({ cls: apagada(ui, k) ? `${cls} mt-off` : cls, v: flujo[k][i] })), { cls: apagada(ui, 'bkl') ? 'mt-fl-bkl mt-off' : 'mt-fl-bkl', v: dibujado[i] }])).join('');
  return `${leyenda(ui, flujo, hechas, delBacklog, total)}${f.svg(barras)}`;
};

export const entrantesFrenteAAtendidas = (t) => {
  const { m, ui } = t, vista = VISTAS.some(([k]) => k === ui.evo) ? ui.evo : VISTAS[0][0];
  const selector = `<div class="mt-seg mt-seg-sm" role="group" aria-label="Qué se ve">${VISTAS.map(([k, l]) => `<button class="mt-seg-b ${k === vista ? 'mt-on' : ''}" data-evo="${k}" aria-pressed="${k === vista}">${l}</button>`).join('')}</div>`;
  const deQuien = m.CMP() ? ` Comparando, de ${esc(t.name(m.CO()[0]))}.` : '';
  const sub = vista === 'flow' ? `${MISMO_DIA} Pasa el ratón por un día para ver sus cifras.${deQuien}`
    : `${MISMO_DIA} Encima, en violeta, lo atendido ese día del backlog: lo que entró antes (una vez por incidencia y día). Pasa el ratón por un día para ver sus cifras.${deQuien}`;
  return t.ch.card(VISTAS.find(([k]) => k === vista)[2], `<div class="mt-evo-picks">${selector}</div>${grafica(t, m.bySide(m.today())[m.CO()[0]], vista === 'flowAll')}`, { span: 's12', sub });
};
