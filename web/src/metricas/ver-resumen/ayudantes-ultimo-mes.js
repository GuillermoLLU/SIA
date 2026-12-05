import { esc } from '../../ui/html.js';
import { conRaya, duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { rangoEnPalabras } from '../compartido/ayudantes-periodo.js';
import { cifrasDe } from './ayudantes-cifras.js';
import { NOTA_DEL_IQA } from './constantes.js';

const conValor = (x) => ({ val: (s) => s.v, tip: true, ...x });

const cifrasDelMes = (t, F) => {
  const { kpiCo } = t.ch, de = (clave, f = (x) => x) => F.map((x) => f(x[clave]));
  return t.ch.kpis(
    kpiCo('Incidencias', de('inc', (x) => ({ n: x.n, v: x.n })), (s) => conRaya(numero)(s.v), conValor({ note: 'Las que entraron en el mes.' })),
    kpiCo('MTTR', de('mttr'), (s) => conRaya(duracion)(s.v), conValor({ better: 'low', note: 'De lo recibido en el mes: (TTR de las resueltas + lo que llevan abiertas las que siguen abiertas) / cuántas son.' })),
    kpiCo('% dentro de SLA', de('sla'), (s) => conRaya(enPorcentaje)(s.v), conValor({ better: 'high', note: 'De lo recibido en el mes, lo que se empezó (paso a En curso) dentro del plazo de su prioridad.' })),
    kpiCo('%IQA', de('iqa'), () => '—', conValor({ better: 'high', note: NOTA_DEL_IQA })),
    kpiCo('Uso de la IA', de('ia'), (s) => conRaya((v) => enPorcentaje(v, 1))(s.v), conValor({ better: 'high', note: 'De lo recibido en el mes, lo que tiene alguna marca de IA (en TAGS o en las notas).' })));
};

const barra = (t, ks, max) => ([etiqueta, v, p]) => `<div class="mt-hb-row mt-clk${t.m.anySel('pr') && !t.m.isSel('pr', p) ? ' mt-off' : ''}" data-f="pr:${p}" data-tip="${esc(`${etiqueta}: ${v.map(numero).join(' · ')} abiertas
Clic para filtrar toda la página por esta prioridad.`)}"><span class="mt-hb-x">${esc(etiqueta)}</span>
      <span class="mt-hb-track">${ks.map((k, s) => `<i class="mt-c${k}" style="width:${(v[s] / max * 100).toFixed(1)}%"></i>`).join('')}</span>
      <span class="mt-hb-v">${v.map(numero).join(' · ')}</span></div>`;

const porPrioridad = (t, P) => {
  const { m } = t, ks = m.CO(), ancho = P.map((l) => m.widen(l, ['pr'], { now: true, keep: (i) => m.OPEN[i] && m.C.rep[i] < m.S.d1 }));
  const filas = m.PRIOS.map((p) => [m.DIMS.pr.label(p), ks.map((k) => ancho[k].filter((i) => m.C.pr[i] === p).length), p]);
  return `<div class="mt-hb mt-lm-prio">${filas.map(barra(t, ks, Math.max(1, ...filas.flatMap(([, v]) => v)))).join('')}</div>`;
};

export const ultimoMes = (t, filas, P) => {
  const { m } = t, { S, C } = m, mes = m.monthAt(S.d1 - 1), desde = Math.max(m.minuteOf(mes), S.d0), span = m.CMP() ? 's6' : 's5';
  const delMes = m.bySide(filas.filter((i) => C.rep[i] >= desde && C.rep[i] < S.d1)).map((l) => cifrasDe(t, l));
  const cuando = rangoEnPalabras(m, [desde, Math.min(S.d1, m.END_D)]);
  return `<div class="${m.CMP() ? 'mt-s6' : 'mt-s5'} mt-stackcol">${t.ch.card(`${esc(m.monthName(mes))} <small class="mt-mut">· el último mes del periodo</small>`, cifrasDelMes(t, delMes),
    { span, tip: `Lo recibido en el mes más reciente del periodo elegido (${cuando}), con los filtros de arriba.`, go: { tab: 'slaq', label: 'SLA y calidad' } })}${
    t.ch.card('Abiertas por prioridad', porPrioridad(t, P), { span, tip: 'Lo abierto ahora que se abrió hasta el final del periodo (lo de la corona), por prioridad. Clic en una barra para filtrar toda la página.' })}</div>`;
};
