import { esc } from '../../ui/html.js';
import { duracionConSigno, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { horasDe, idmttr, mttrDe } from '../compartido/ayudantes-mttr.js';
import { deUnSistema, selectorDeSistemas, sistemasComparados } from '../compartido/ayudantes-sistemas.js';
import { AL_BACKLOG, NOTA_DEL_IDMTTR, PARTES } from './constantes.js';

const idmttrDe = (m, abiertas, todas) => {
  const base = mttrDe(m, todas), v = abiertas.map((i) => idmttr(horasDe(m, i), base)).filter((x) => x != null);
  return v.length ? v.reduce((a, b) => a + b, 0) : null;
};

const lados = (t, P) => {
  const { m } = t, porSistema = sistemasComparados(m, t.ui), base = m.CO()[0], hoy = () => m.bySide(m.today());
  if (!porSistema) return { P, todasDe: (k) => hoy()[k], nombre: t.name, ks: m.CO() };
  return { P: [0, 1].map((k) => deUnSistema(m, P[base], k)), todasDe: (k) => deUnSistema(m, hoy()[base], k), nombre: m.DIMS.ss.label, ks: [0, 1] };
};

const fila = (contexto) => (p) => `<tr data-tip="${esc(p.tip)}"><th><i class="mt-dn-sw mt-dn-${p.cls}"></i>${p.label}</th>${contexto.ks.map((k) => `<td class="mt-num"><b>${numero(contexto.en(p, k))}</b><small>${contexto.parte(contexto.en(p, k), k)}</small></td>`).join('')}</tr>`;

const filaDelIdmttr = (t, contexto) => `<tr class="mt-dn-idm" data-tip="${esc(NOTA_DEL_IDMTTR)}"><th>IDMTTR</th>${contexto.ks.map((k) => {
  const v = idmttrDe(t.m, contexto.P[k], contexto.todasDe(k));
  return `<td class="mt-num"><b class="mt-diff ${v > 0 ? 'bad' : v < 0 ? 'good' : ''}">${v == null ? '—' : duracionConSigno(v)}</b><small>en el MTTR</small></td>`;
}).join('')}</tr>`;

const cuentaPorParte = (m, l) => PARTES.map((p) => l.filter((i) => p.sits.includes(m.DIMS.sit.get(i))).length);

const anillos = (t, contexto) => contexto.ks.map((k) => `<figure class="mt-dn-fig">${contexto.una ? '' : `<figcaption>${esc(contexto.nombre(k))}</figcaption>`}${t.ch.donut(contexto.vistas.map((p) => ({ ...p, v: contexto.en(p, k), f: null })), [numero(contexto.total(k)), 'incidencias'], contexto.una ? 116 : 96)}</figure>`).join('');

const loAbierto = (t, P0) => {
  const { m } = t, contexto = lados(t, P0), { P, ks } = contexto, una = ks.length === 1;
  const total = (k) => P[k].length, cuenta = P.map((l) => cuentaPorParte(m, l));
  Object.assign(contexto, { una, total, parte: (v, k) => (total(k) ? enPorcentaje(v / total(k)) : '—'), en: (p, k) => cuenta[k][PARTES.indexOf(p)] });
  contexto.vistas = PARTES.filter((p, j) => p.cls !== 'otro' || ks.some((k) => cuenta[k][j]));
  const cabecera = una ? '' : `<tr class="mt-dn-head"><th></th>${ks.map((k) => `<th class="mt-num">${esc(contexto.nombre(k))}</th>`).join('')}</tr>`;
  const suma = `<tr class="mt-dn-sum" data-tip="Lo abierto ahora, se abriera cuando se abriera."><th>Incidencias</th>${ks.map((k) => `<td class="mt-num"><b>${numero(total(k))}</b><small>ahora</small></td>`).join('')}</tr>`;
  return `<div data-marca="corona-del-resumen" class="mt-dn ${una ? '' : 'mt-dn-cmp'}"><div class="mt-dn-rings">${anillos(t, contexto)}</div><table class="mt-dn-legend">${cabecera}${contexto.vistas.map(fila(contexto)).join('')}${suma}${filaDelIdmttr(t, contexto)}</table></div>`;
};

export const corona = (t, P) => {
  const vacia = P.every((l) => !l.length);
  return t.ch.card('En qué estado está', selectorDeSistemas(t.m, t.ui) + (vacia ? '<p class="mt-none-open">Sin incidencias abiertas</p>' : loAbierto(t, P)),
    { span: t.m.CMP() ? 's12' : 's4', tip: 'Lo abierto ahora que se abrió hasta el final del periodo elegido (también antes de él), por su estado.', go: AL_BACKLOG });
};
