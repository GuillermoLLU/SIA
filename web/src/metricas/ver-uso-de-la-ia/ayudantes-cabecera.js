import { esc } from '../../ui/html.js';
import { conRaya, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { barraDeIa, caja } from './ayudantes-barra.js';
import { losQueMas, mesesDeIa } from './ayudantes-ia.js';
import { REPARTO } from './constantes.js';

const filaDelRanking = (m, dim, x, ayuda) => {
  const l = m.DIMS[dim].label(x.k);
  return `<div class="mt-iarank" data-tip="${esc(`${l}\n${numero(x.n)} ${x.n === 1 ? 'incidencia' : 'incidencias'} con IA: ${enPorcentaje(x.p, 1)} de todas las de IA${ayuda ? `\n${ayuda(x)}` : ''}`)}"><span>${esc(l)}</span><b>${numero(x.n)}</b><em>${enPorcentaje(x.p)}</em>
        <span class="mt-bt"><i class="mt-ia0" style="width:${(x.p * 100).toFixed(1)}%"></i></span></div>`;
};

const ranking = (m, { etiqueta, dim, filas, todos, nombre, de, ayuda }) => {
  const { count, share, top } = losQueMas(m, filas, dim, todos);
  return `<div class="mt-iabox"><div class="mt-kpi-l">${etiqueta}</div><div class="mt-kpi-v">${numero(count)} <small>de ${numero(todos)} ${nombre}</small></div>
      <div class="mt-iause"><span class="mt-bt"><i class="mt-ia0" style="width:${(share * 100).toFixed(1)}%"></i></span><em>${enPorcentaje(share)} ${de}</em></div>
      ${count ? `<div class="mt-iarank-h"></div>${top.map((x) => filaDelRanking(m, dim, x, ayuda)).join('')}` : '<div class="mt-kpi-s"><span>Ninguna incidencia con IA</span></div>'}</div>`;
};

const usoDelMes = (m, x, j) => [`${j ? 'Mes anterior' : 'Último mes completo'} (${m.monthName(x.k)})`, conRaya((v) => enPorcentaje(v, 1))(x.share)];

const delModulo = (m, filas) => (x) => {
  const n = filas.filter((i) => m.C.mo[i] === x.k).length;
  return `${enPorcentaje(x.n / n, 1)} de las ${numero(n)} incidencias del módulo`;
};

export const cabecera = (m, filas, s) => {
  const { last, first } = mesesDeIa(m, filas);
  const uso = caja('Con IA, de lo recibido', s.share == null ? '—' : enPorcentaje(s.share, 1), [['Incidencias con IA', numero(s.ia)],
    ...last.map((x, j) => usoDelMes(m, x, j)), ['Primer mes con IA', first == null ? '—' : m.monthName(first)]], '');
  const como = caja(`Cómo sale, de las ${numero(s.ia)} con IA`, s.ia ? `${enPorcentaje(s.okShare)} OK` : '—',
    [...REPARTO.map(([l, k, c]) => [l, s.ia ? `${enPorcentaje(s[`${k}Share`])} · ${numero(s[k])}` : '—', c]), ['Resueltas por la IA (IA_SOLVED)', numero(s.solved)]], barraDeIa(s));
  const modulos = new Set(filas.map((i) => m.C.mo[i]).filter(Boolean)).size;
  const quien = ranking(m, { etiqueta: 'Personas que la usan', dim: 'as', filas, todos: s.people, nombre: 'personas', de: 'del equipo' });
  const donde = ranking(m, { etiqueta: 'Módulos donde se usa', dim: 'mo', filas, todos: modulos, nombre: 'módulos', de: 'de los módulos', ayuda: delModulo(m, filas) });
  return `<div class="mt-iaboxes" data-marca="cajas-de-la-ia">${uso}${como}${quien}${donde}</div>`;
};
