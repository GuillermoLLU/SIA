// Resumen: de un vistazo, en qué estado está lo abierto ahora (la corona de Foto de hoy: hoy.js, stateCard; a fecha de
// la última carga, sea cual sea el periodo) y, del periodo elegido (A), los KPIs del servicio:
//   MTTR          (TTR de las resueltas + lo que llevan las abiertas) / cuántas son (#48; resolution.js, mttrOf)
//   %IQA          de las auditadas, el % con calidad 3 o 4. Aún sin datos: la nota del agente de calidad (#55) no llega
//   Uso de la IA  de lo recibido, lo que tiene alguna marca de IA (ia.js, iaStats; como «Con IA» de la pestaña IA)
// Las fechas van arriba del todo, en la barra de Métricas (quick-bar.js): valen para todas las pestañas. Junto a la
// corona, A vigilar y el último mes del periodo; debajo, Mes a mes. Comparando lados, cada cifra con los dos y su
// diferencia (charts.js, kpiCo). Comparando periodos (metrics-view.js, ui.vsPeriod), las cifras de los dos (periodsCard).
import { esc } from '../../ui/html.js';
import { num, dec, pct, dur } from '../format.js';
import { rangeLabel } from '../period.js';
import { mttrOf } from '../resolution.js';
import { iaStats } from '../ia.js';
import { stateCard } from './hoy.js';
import { backlogParts } from './backlog.js';
import { MISROUTED_FILTER } from '../backlog.js';
import { MTTR_TARGET, monthTrend, DAY } from '../rules.js';
import { resolvedAt } from '../flow.js';

export const IQA_NOTE = 'De las auditadas, el % con calidad 3 o 4 (sobre 4: la nota mínima de técnica, proceso y comunicación). Aún sin datos: la nota del agente de calidad (tarea #55) no llega a SIA.';

export const resumenTab = (t) => {
  const { m, ch, grid, solved } = t;
  const { C, S, OPEN, CMP, CO, bySide } = m;
  const { card, kpis, kpiCo } = ch;
  const stateOf = stateCard(t), detail = backlogParts(t);
  const opt = (f) => (s) => (s.v == null ? '—' : f(s.v));
  const val = (s) => s.v;
  // lo del primer lado abierto en un rango, con los filtros de arriba (sea cual sea el periodo de arriba)
  // side: de qué lado (de partida, el primero)
  const inRange = (r, side = CO()[0]) => (r ? bySide(m.today())[side].filter((i) => C.rep[i] >= r[0] && C.rep[i] < r[1]) : []);

  // los KPIs de unas incidencias: { n, v } de cada uno
  const figures = (l) => {
    const b = mttrOf(m, l), s = iaStats(l, C), r = l.filter(solved).length;
    // en SLA: las empezadas (paso a En curso) dentro del plazo de su prioridad, de las que cuentan (model.js, stats sla)
    const st = m.stats(l);
    return { inc: { n: l.length, r, v: l.length ? r / l.length : null }, mttr: { n: b.n, v: b.mttr }, sla: { n: l.length, v: st.sla }, ia: { n: s.n, v: s.share }, iqa: { n: l.length, v: null } };
  };
  // El último mes del periodo (el más reciente; si el periodo acaba a mitad de mes, sus días dentro de él), de lo
  // recibido en él con los filtros de arriba (A): incidencias, MTTR, % dentro de SLA, %IQA y uso de la IA. Comparando,
  // de cada lado. La tarjeta entera lleva a SLA y calidad.
  // P: lo abierto de la corona (lo abierto ahora que se abrió hasta el final del periodo), para Abiertas por prioridad
  const lastMonthCard = (A, P) => {
    const mo = m.monthAt(S.d1 - 1), a = Math.max(m.minuteOf(mo), S.d0), L = bySide(A.filter((i) => C.rep[i] >= a && C.rep[i] < S.d1));
    const F = L.map(figures), of = (k, f = (x) => x) => F.map((x) => f(x[k]));
    const o = (x) => ({ val, tip: true, ...x });
    const body = kpis(
      kpiCo('Incidencias', of('inc', (x) => ({ n: x.n, v: x.n })), opt(num), o({ note: 'Las que entraron en el mes.' })),
      kpiCo('MTTR', of('mttr'), opt(dur), o({ better: 'low', note: 'De lo recibido en el mes: (TTR de las resueltas + lo que llevan abiertas las que siguen abiertas) / cuántas son.' })),
      kpiCo('% dentro de SLA', of('sla'), opt(pct), o({ better: 'high', note: 'De lo recibido en el mes, lo que se empezó (paso a En curso) dentro del plazo de su prioridad.' })),
      kpiCo('%IQA', of('iqa'), () => '—', o({ better: 'high', note: IQA_NOTE })),
      kpiCo('Uso de la IA', of('ia'), opt((v) => pct(v, 1)), o({ better: 'high', note: 'De lo recibido en el mes, lo que tiene alguna marca de IA (en TAGS o en las notas).' })));
    // debajo, lo abierto (lo de la corona) de cada prioridad, en barras horizontales (comparando, una por lado); un clic
    // en una filtra toda la página por esa prioridad
    // con la prioridad elegida, las demás siguen (apagadas): lo de la corona con lo que solo deja fuera ese filtro
    const ks = CO(), PW = P.map((l) => m.widen(l, ['pr'], { now: true, keep: (i) => OPEN[i] && C.rep[i] < S.d1 })), per = m.PRIOS.map((p) => [m.DIMS.pr.label(p), ks.map((k) => PW[k].filter((i) => C.pr[i] === p).length), p]);
    const max = Math.max(1, ...per.flatMap(([, v]) => v));
    const prio = `<div class="mt-hb mt-lm-prio">${per.map(([label, v, p]) => `<div class="mt-hb-row mt-clk${m.anySel('pr') && !m.isSel('pr', p) ? ' mt-off' : ''}" data-f="pr:${p}" data-tip="${esc(`${label}: ${v.map(num).join(' · ')} abiertas
Clic para filtrar toda la página por esta prioridad.`)}"><span class="mt-hb-x">${esc(label)}</span>
      <span class="mt-hb-track">${ks.map((k, s) => `<i class="mt-c${k}" style="width:${(v[s] / max * 100).toFixed(1)}%"></i>`).join('')}</span>
      <span class="mt-hb-v">${v.map(num).join(' · ')}</span></div>`).join('')}</div>`;
    const when = rangeLabel(m, [a, Math.min(S.d1, m.END_D)]);
    // dos tarjetas, una debajo de otra: las cifras (lleva a SLA y calidad) y, debajo, por prioridad
    return `<div class="${CMP() ? 'mt-s6' : 'mt-s5'} mt-stackcol">${card(`${esc(m.monthName(mo))} <small class="mt-mut">· el último mes del periodo</small>`, body,
      { span: CMP() ? 's6' : 's5', tip: `Lo recibido en el mes más reciente del periodo elegido (${when}), con los filtros de arriba.`, go: { tab: 'slaq', label: 'SLA y calidad' } })}${
      card('Abiertas por prioridad', prio, { span: CMP() ? 's6' : 's5', tip: 'Lo abierto ahora que se abrió hasta el final del periodo (lo de la corona), por prioridad. Clic en una barra para filtrar toda la página.' })}</div>`;
  };

  // Mes a mes (la pestaña, debajo de la corona): los KPIs de Del periodo, una fila cada uno y una columna por cada mes del
  // periodo (el primero y el último, solo con sus días dentro de él), de lo recibido en ese mes. Comparando, una fila por
  // lado en cada KPI, con su color. Junto a cada cifra, su tendencia frente al mes anterior (rules.js, monthTrend): una
  // flecha, en verde si mejora y en rojo si empeora; y la cifra, frente a la media del año fiscal (la última columna): en
  // verde si es mejor que ella y en rojo si es peor (las entrantes, mejor si bajan). La de la media, del MTTR, frente a
  // MTTR_TARGET. El primer mes, frente al de antes del periodo (entero, aunque quede fuera). Al
  // final, la media del año fiscal en curso (del 1 de febrero a la foto: model.js, START_D), sea cual sea el periodo: de
  // las entrantes, la media por mes (el de la foto cuenta entero); de los demás, la cifra de todo lo recibido en él.
  // [nombre, clave de figures, su cifra, cómo se ve, cómo se calcula, cuándo es mejor]
  const MONTH_ROWS = [
    ['Abiertas', 'open', (x) => x, num, 'De lo recibido en el mes, cuántas siguen abiertas ahora. Sin flecha ni color: es lo que queda de ese mes. Sin media del año fiscal.', { plain: true, noFy: true }],
    ['Entrantes', 'inc', (x) => (x.n ? x.n : null), num, 'Las incidencias que entraron en el mes. Mejor si baja.', { better: 'low' }],
    ['Entrantes por día', 'inDay', (x) => x, dec, 'Las que entraron en el mes, entre sus días naturales (el primero y el último del periodo, solo los suyos; el de la foto, hasta ella). Mejor si baja.', { better: 'low' }],
    ['Resueltas por día', 'resDay', (x) => x, dec, 'Las que se resolvieron en el mes (por su fecha de resolución, se recibieran cuando se recibieran), entre sus días naturales. Mejor si sube.', { better: 'high' }],
    ['MTTR', 'mttr', (x) => x.v, dur, `De lo recibido en el mes: (TTR de las resueltas + lo que llevan abiertas las que siguen abiertas) / cuántas son. Mejor si baja. La media del año fiscal, en verde por debajo de ${dur(MTTR_TARGET)} y en rojo por encima.`, { better: 'low', target: MTTR_TARGET }],
    ['% dentro de SLA', 'sla', (x) => x.v, (v) => pct(v), 'De lo recibido en el mes, lo que se empezó (paso a En curso) dentro del plazo de su prioridad. Mejor si sube.', { better: 'high' }],
    ['%IQA', 'iqa', (x) => x.v, (v) => pct(v), IQA_NOTE, { better: 'high' }],
    ['Uso de la IA', 'ia', (x) => x.v, (v) => pct(v, 1), 'De lo recibido en el mes, lo que tiene alguna marca de IA (en TAGS o en las notas). Mejor si sube.', { better: 'high' }],
  ];
  const ARROWS = { up: '▲', down: '▼', eq: '=' };
  const monthCard = () => {
    const k0 = m.monthAt(S.d0), k1 = m.monthAt(S.d1 - 1), months = Array.from({ length: k1 - k0 + 1 }, (_, j) => k0 + j);
    const sides = bySide(m.today()), cos = CO();
    // lo recibido en el mes mo, dentro del periodo (el de antes del periodo, entero): de lo de arriba sin su periodo
    const span = (mo) => [mo < k0 ? m.minuteOf(mo) : Math.max(m.minuteOf(mo), S.d0), mo < k0 ? m.minuteOf(mo + 1) : Math.min(m.minuteOf(mo + 1), S.d1)];
    const inMonth = (l, mo) => { const [a, b] = span(mo); return l.filter((i) => C.rep[i] >= a && C.rep[i] < b); };
    // por día: las entrantes y las resueltas (por su fecha de resolución) en [a, b), entre sus días naturales (hasta la foto)
    const resAt = resolvedAt(m);
    const perDay = (all, inc, a, b) => { const days = Math.max(Math.ceil((Math.min(b, m.END_D) - a) / DAY), 1);
      const res = all.filter((i) => { const r = resAt(i); return r != null && r >= a && r < b; }).length;
      return { inDay: inc.length / days, resDay: res / days, any: inc.length || res }; };
    const withDay = (l, d) => (d.any ? { ...(l.length ? figures(l) : {}), open: l.filter((i) => OPEN[i]).length, inDay: d.inDay, resDay: d.resDay } : null);
    // de cada lado, los KPIs de cada mes y del de antes (sin nada en él, como si no lo hubiera: sin flecha)
    const F = cos.map((k) => [k0 - 1, ...months].map((mo) => { const l = inMonth(sides[k], mo); return withDay(l, perDay(sides[k], l, ...span(mo))); }));
    // la media del año fiscal, de cada lado
    const fyMonths = m.LASTM - m.monthAt(m.START_D) + 1;
    const FY = cos.map((k) => { const l = sides[k].filter((i) => C.rep[i] >= m.START_D && C.rep[i] < m.END_D); return withDay(l, perDay(sides[k], l, m.START_D, m.END_D)); });
    const fyOf = (s, key, valOf) => { const v = FY[s]?.[key] != null ? valOf(FY[s][key]) : null; return v == null ? null : key === 'inc' ? v / fyMonths : v; };
    const cell = (s, j, [, key, valOf, fmt, , how]) => {
      const f = F[s][j + 1], p = F[s][j], v = f?.[key] != null ? valOf(f[key]) : null, pv = p?.[key] != null ? valOf(p[key]) : null;
      if (v == null) return '<td class="mt-num">—</td>';
      if (how.plain) return `<td class="mt-num">${fmt(v)}</td>`;   // las abiertas: sin flecha ni color
      const { dir, cls, value } = monthTrend(v, pv, { better: how.better, ref: fyOf(s, key, valOf) });
      const tip = pv == null ? 'Sin el mes anterior para comparar.' : `${m.monthName((j ? months[j - 1] : k0 - 1))}: ${fmt(pv)}`;
      const shown = value ? `<b class="mt-diff ${value}">${fmt(v)}</b>` : fmt(v);
      return `<td class="mt-num" data-tip="${esc(tip)}">${shown}${dir ? ` <span class="mt-trend ${cls}">${ARROWS[dir]}</span>` : ''}</td>`;
    };
      const fyCell = (s, [, key, valOf, fmt, , how]) => {
      if (how.noFy) return '<td class="mt-num"></td>';   // las abiertas: sin media
      const avg = fyOf(s, key, valOf);
      if (avg == null) return '<td class="mt-num">—</td>';
      const { value } = monthTrend(avg, null, { target: how.target });
      const shown = key === 'inc' ? dec(avg) : fmt(avg);
      return `<td class="mt-num">${value ? `<b class="mt-diff ${value}">${shown}</b>` : shown}</td>`;
    };
    // una fila por mes (comparando, una por lado, con su color) y, al final, la media del año fiscal; una columna por KPI
    const fyTip = `El año fiscal en curso, ${rangeLabel(m, [m.START_D, m.END_D])}, sea cual sea el periodo elegido: de las entrantes, la media por mes (${num(fyMonths)} ${fyMonths === 1 ? 'mes' : 'meses'}, el último sin acabar); por día, entre los días del año hasta la foto; de lo demás, la cifra de todo lo recibido en él.`;
    // comparando, cada mes en un bloque: su nombre una vez (a lo alto de sus dos filas), una columna con el lado (su color
    // y su nombre) y una raya más marcada entre un mes y el siguiente
    const cmp = CMP();
    const who = (k, s, label, tip = '') => {
      const at = tip ? ` data-tip="${esc(tip)}"` : '';
      if (!cmp) return `<td${at}>${label}</td>`;
      return `${s ? '' : `<td class="mt-mm-mo" rowspan="${cos.length}"${at}>${label}</td>`}<td class="mt-mm-side"><i class="mt-sw mt-c${k}"></i>${esc(t.name(k))}</td>`;
    };
    const tr = (s, cls, body) => `<tr class="${[cls, cmp ? `mt-mm-s${s}` : ''].filter(Boolean).join(' ')}">${body}</tr>`;
    const rows = months.flatMap((mo, j) => cos.map((k, s) => tr(s, '', `${who(k, s, esc(m.monthName(mo)))}${MONTH_ROWS.map((r) => cell(s, j, r)).join('')}`)))
      .concat(cos.map((k, s) => tr(s, 'mt-grp mt-fy', `${who(k, s, 'Media año fiscal', fyTip)}${MONTH_ROWS.map((r) => fyCell(s, r)).join('')}`))).join('');
    return card('Mes a mes', t.table(cmp ? 'Mes</th><th>' : 'Mes', MONTH_ROWS.map(([label, , , , tip]) => [label, tip]), rows), { span: 's12', tip: 'Lo recibido cada mes del periodo elegido: el primero y el último, solo con sus días dentro de él. La flecha, frente al mes anterior: en verde si mejora, en rojo si empeora. Al final, la media del año fiscal en curso; cada cifra, en verde si es mejor que ella y en rojo si es peor. Pasa el ratón por una columna para ver cómo se calcula y por una cifra para ver la del mes anterior.' });
  };

  // Junto a la corona, en su propia tarjeta y de lo mismo que ella (P: lo abierto ahora que se abrió hasta el final del
  // periodo): lo que conviene vigilar (tabs/backlog.js, watchBox; un clic filtra), sin las escaladas ni las mal
  // escaladas (están en Escalados). Comparando, de cada lado.
  const WATCH_DROP = ['es:1', MISROUTED_FILTER];
  const watchCard = (P) => {
    const ks = CO();
    const watchTip = 'Dentro de lo de la corona (lo abierto ahora que se abrió hasta el final del periodo); se solapan. Clic en una para filtrar.';
    if (CMP()) return card('A vigilar', `<div class="mt-res-watch">${ks.map((k) => `<div><p class="mt-who-co"><i class="mt-sw mt-c${k}"></i>${esc(t.name(k))}</p>${detail.watchBox(P[k], WATCH_DROP)}</div>`).join('')}</div>`, { span: 's6', tip: watchTip });
    return card('A vigilar', detail.watchBox(P[ks[0]], WATCH_DROP), { span: 's3', tip: watchTip });
  };

  // Un periodo frente a otro (metrics-view.js, vsCard): de cada uno, lo recibido en él con los
  // filtros de arriba (del primer lado y, con person, solo lo suyo), las cifras del Resumen (figures) y la diferencia.
  // Si duran distinto, las incidencias del más largo, en su media para la duración del otro (este mes frente a la media
  // del año). a, b: { label, range [d0, d1) o null }.
  // Comparando lados (frente a T-Systems), una tarjeta por lado, con su nombre delante.
  const periodsCard = ({ a, b, person = null }) => (CMP() ? grid(...CO().map((k) => sidePeriods({ a, b, person, side: k, who: `${t.name(k)}: ` })))
    : grid(sidePeriods({ a, b, person, side: CO()[0], who: '' })));
  const sidePeriods = ({ a, b, person, side, who }) => {
    const rowsOf = (r) => inRange(r, side).filter((i) => person == null || C.as[i] === person);
    const len = (r) => (r ? r[1] - r[0] : 0), La = len(a.range), Lb = len(b.range);
    const F = [figures(rowsOf(a.range)), figures(rowsOf(b.range))];
    const scale = [La > Lb && Lb ? Lb / La : 1, Lb > La && La ? La / Lb : 1];
    const inc = F.map((f, j) => ({ n: f.inc.n, v: f.inc.n * scale[j] }));
    const names = [a.label, b.label], of = (k) => F.map((f) => f[k]), o = (x) => ({ val, pair: true, names, ...x });
    const avg = scale[0] !== 1 ? [a.label, b.label] : scale[1] !== 1 ? [b.label, a.label] : null;
    // con media, las dos con un decimal (y su diferencia también: 1,0 frente a 0,3, +0,7)
    const count = (s) => (s.v == null ? '—' : avg ? dec(s.v) : num(s.v));
    const when = (r) => (r ? esc(rangeLabel(m, r)) : 'sin datos');
    // un periodo con nombre, con sus fechas; uno personalizado ya se llama por ellas
    const dated = (p) => (p.range && p.label === rangeLabel(m, p.range) ? esc(p.label) : `${esc(p.label)}: ${when(p.range)}`);
    const sub = `${dated(a)}; ${dated(b)}. Lo recibido en cada uno.${avg ? ` Las incidencias de ${esc(avg[0])}, en su media para la duración de ${esc(avg[1])}.` : ''}`;
    return card(`${esc(who)}${esc(a.label)} frente a ${esc(b.label)}`, kpis(
      kpiCo(avg ? 'Incidencias (media)' : 'Incidencias', inc, count, o({ note: 'Las que entraron en el periodo.' })),
      kpiCo('% de resueltas', of('inc'), opt(pct), o({ better: 'high', note: 'De las que entraron, las ya resueltas.' })),
      kpiCo('MTTR', of('mttr'), opt(dur), o({ better: 'low' })),
      kpiCo('% dentro de SLA', of('sla'), opt(pct), o({ better: 'high' })),
      kpiCo('Calidad (%IQA)', of('iqa'), () => '—', o({ better: 'high', note: IQA_NOTE })),
      kpiCo('Uso de la IA', of('ia'), opt((v) => pct(v, 1)), o({ better: 'high' }))), { span: 's12', sub });
  };

  return (A, { vsPeriod = null } = {}) => {
    if (vsPeriod) return periodsCard(vsPeriod);
    // la pestaña, con lo que era Foto de hoy: arriba, sus selectores (SISU o SGA, prioridad); la corona, que filtra: lo
    // abierto ahora (con su estado de ahora) que se abrió como mucho hasta el final del periodo, se abriera cuando se
    // abriera (con los filtros y los lados de arriba; con un periodo que llega a hoy, todo lo abierto); a su lado, lo del
    // periodo; la evolución del backlog; y debajo, el backlog de ahora: en qué punto está, sus tablas, quién tiene qué y
    // la sábana (hoy.js, bare)
    const P = bySide(m.today()).map((l) => l.filter((i) => OPEN[i] && C.rep[i] < m.S.d1));
    // todo en una pantalla: arriba, la corona, A vigilar y la evolución (más estrecha); debajo, Mes a mes. Comparando,
    // la corona a todo el ancho y, debajo, A vigilar y la evolución, a medias
    // sin la pregunta de arriba; a la derecha, el último mes del periodo (lleva a SLA y calidad)
    return grid(stateOf(P, { upTo: true, links: false, pick: false, go: { tab: 'backlog', label: 'Backlog' } }), watchCard(P), lastMonthCard(A, P), monthCard());
  };
};
