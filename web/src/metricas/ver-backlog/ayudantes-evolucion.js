import { esc } from '../../ui/html.js';
import { decimal, enEspanol, numero } from '../compartido/ayudantes-formato.js';
import { DIA } from '../compartido/constantes-tiempo.js';
import { backlogDeCadaDia, tendencia } from './ayudantes-backlog-diario.js';
import { diasDelBacklog, marcoDeBarras, marcoDeLineas, pasoElegido, porPasos, selectorDePasos } from './ayudantes-marco.js';
import { COMPARANDO, DE_UN_LADO } from './constantes.js';

const cargado = (m) => (m.S.d0 - m.MIN_D < 30 * DIA ? ` Lo cargado empieza el ${m.dayName(m.MIN_D)}: lo abierto antes no está y los primeros días salen por debajo.` : '');

const ayuda = (t, comparando) => `Cuántas había abiertas al acabar ${pasoElegido(t.ui)[2]} del periodo${comparando ? '' : ', por prioridad, y su tendencia'}.${cargado(t.m)} Pasa el ratón por una barra para ver su cifra.`;

const tarjeta = (t, cuerpo, o) => t.ch.card('Evolución del backlog', `<div class="mt-evo-picks">${selectorDePasos(t.ui)}</div>${cuerpo}`, o);

const delEquipo = (t, s, d0, dias) => {
  const { m } = t, lado = m.S.sides[0], empresa = lado?.people ? 0 : lado?.company ?? 0;
  return Math.max(0, ...s.en(backlogDeCadaDia(m, m.today(true, 'as').filter((i) => m.TEAM[i] === empresa), d0, dias)));
};

const porPrioridad = (t, filas, s, d0, dias) => {
  const { m } = t, { C } = m;
  const partes = m.PRIOS.map((p) => ({ label: enEspanol(m.DI.prio[p]), v: s.en(backlogDeCadaDia(m, filas.filter((i) => C.pr[i] === p), d0, dias)) }));
  const total = s.en(backlogDeCadaDia(m, filas, d0, dias)), resto = total.map((x, i) => x - partes.reduce((suma, p) => suma + p.v[i], 0));
  return { total, partes: resto.some(Boolean) ? [...partes, { label: 'Sin prioridad', v: resto }] : partes };
};

const barras = (t, filas) => {
  const [d0, dias] = diasDelBacklog(t.m), s = porPasos(t, dias, d0), n = s.tramos.length, { total, partes } = porPrioridad(t, filas, s, d0, dias), { a, b } = tendencia(total);
  const f = marcoDeBarras(t, DE_UN_LADO, n, Math.max(...total, a, a + b * (n - 1), delEquipo(t, s, d0, dias)),
    (i) => `${s.cuando(s.tramos[i])}: ${numero(total[i])} pendientes\n${partes.map((p) => `${p.label}: ${numero(p.v[i])}`).join('\n')}`, s.marcas);
  const ancho = Math.max(1, f.hueco * 0.72);
  const columnas = Array.from({ length: n }, (_, i) => f.pila(f.xc(i) - ancho / 2, ancho, partes.map((p, j) => ({ cls: `mt-pq${j}`, v: p.v[i] })))).join('');
  const linea = `<line class="mt-trend" x1="${f.xc(0)}" y1="${f.y(Math.max(a, 0)).toFixed(1)}" x2="${f.xc(n - 1)}" y2="${f.y(Math.max(a + b * (n - 1), 0)).toFixed(1)}"/>`;
  const alPaso = `${b > 0 ? '+' : b < 0 ? '−' : ''}${decimal(Math.abs(b))} ${pasoElegido(t.ui)[3]}`;
  const leyenda = `<div class="mt-legend">${partes.map((p, j) => `<span><i class="mt-pq${j}"></i>${p.label}</span>`).join('')}<span data-tip="Mínimos cuadrados sobre lo pendiente de ${pasoElegido(t.ui)[2]} del periodo."><i class="mt-trend-key"></i>Tendencia (${alPaso})</span></div>`;
  return `${leyenda}${f.svg(columnas + linea)}`;
};

const lineas = (t, porLado) => {
  const { m } = t, [d0, dias] = diasDelBacklog(m), lados = m.CO(), s = porPasos(t, dias, d0), n = s.tramos.length;
  const valores = lados.map((k) => s.en(backlogDeCadaDia(m, porLado[k], d0, dias))), f = marcoDeLineas(t, COMPARANDO, valores.flat(), n, s.marcas);
  const series = valores.map((v, j) => `<polyline class="mt-line mt-s${lados[j]}" points="${v.map((p, i) => `${f.x(i).toFixed(1)},${f.y(p).toFixed(1)}`).join(' ')}"/>`
    + (n <= 62 ? v.map((p, i) => `<circle cx="${f.x(i).toFixed(1)}" cy="${f.y(p).toFixed(1)}" r="2.5" class="mt-f${lados[j]}"/>`).join('') : '')).join('');
  const paso = (f.W - f.L - f.R) / Math.max(n - 1, 1);
  const franjas = Array.from({ length: n }, (_, i) => `<rect class="mt-hit" x="${(f.x(i) - paso / 2).toFixed(1)}" y="${f.T}" width="${paso.toFixed(1)}" height="${f.H - f.T - f.B}" data-tip="${esc(`${s.cuando(s.tramos[i])}\n${lados.map((k, j) => `${t.name(k)}: ${numero(valores[j][i])} pendientes`).join('\n')}`)}"/>`).join('');
  return `<svg viewBox="0 0 ${f.W} ${f.H}" class="mt-svg">${f.rejilla}${f.eje}${series}${franjas}</svg>`;
};

export const evolucionDeUnLado = (t) => {
  const { m } = t;
  return tarjeta(t, barras(t, m.bySide(m.today())[m.CO()[0]]), { span: 's8', sub: ayuda(t, false) });
};

export const evolucionComparando = (t) => {
  const { m } = t;
  return tarjeta(t, `${t.ch.legend()}${lineas(t, m.bySide(m.today()))}`, { span: 's12', tip: ayuda(t, true) });
};
