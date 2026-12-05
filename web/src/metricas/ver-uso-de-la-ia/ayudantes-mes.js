import { esc } from '../../ui/html.js';
import { duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { claramentePeor } from '../compartido/ayudantes-reglas.js';
import { filasPorMes } from '../compartido/ayudantes-tablas.js';
import { MINIMO_DE_INCIDENCIAS } from '../compartido/constantes-reglas.js';
import { barraDeIa } from './ayudantes-barra.js';
import { conUnDecimal } from './ayudantes-formato.js';
import { COLUMNAS_DEL_MES, GRUPOS_DEL_MES } from './constantes.js';
import { SIN_IA } from '../compartido/constantes-ia.js';
import { cifrasDeIa } from '../compartido/ayudantes-ia.js';

const parteDe = (m, filas) => ({ s: cifrasDeIa(filas, m.C), r: m.stats(filas.filter((i) => m.DIMS.ia.get(i) !== SIN_IA)) });

const celda = (v, formato, peor = false, w = null) => `<td class="mt-num ${peor ? 'mt-worse' : ''}" ${peor ? `data-tip="${esc(`Peor que el total: ${formato(w)}`)}"` : ''}>${v == null ? '' : formato(v)}</td>`;

const celdas = (x, total) => {
  const { s, r } = x, T = total.s, R = total.r, conIa = s.ia > 0, resueltas = r.resolved > 0, N = total.s.n || 1;
  const peor = (v, w, mejor) => s.ia >= MINIMO_DE_INCIDENCIAS && claramentePeor(v, w, mejor);
  return `<td><div class="mt-sc-vol"><em>${enPorcentaje(s.n / N, 1)}</em><span class="mt-sc-bar"><i style="width:${(s.n / N * 100).toFixed(1)}%"></i></span><b>${numero(s.n)}</b></div></td>
        <td class="mt-num">${conIa ? numero(s.ia) : '<span class="mt-mut">0</span>'}</td>${celda(conIa ? s.share : null, (v) => enPorcentaje(v, 1))}${celda(conIa ? s.users : null, numero)}
        <td class="mt-tbar">${barraDeIa(s)}</td>${celda(conIa ? s.okShare : null, (v) => enPorcentaje(v))}${celda(conIa ? s.failShare : null, (v) => enPorcentaje(v), peor(s.failShare, T.failShare, 'low'), T.failShare)}${celda(conIa ? s.unrevShare : null, (v) => enPorcentaje(v))}
        ${celda(resueltas ? r.resolved : null, numero)}${celda(resueltas ? r.avg : null, duracion, resueltas && peor(r.avg, R.avg, 'low'), R.avg)}
        ${celda(resueltas ? r.d1 : null, (v) => enPorcentaje(v), resueltas && peor(r.d1, R.d1, 'high'), R.d1)}${celda(conIa ? r.reop : null, conUnDecimal, conIa && peor(r.reop, R.reop, 'low'), R.reop)}`;
};

export const tablaMesAMes = (t, filas) => {
  const total = parteDe(t.m, filas), cuerpo = filasPorMes(t, filas, (l) => celdas(parteDe(t.m, l), total), 'th', false);
  return `<div class="mt-tablewrap"><table class="mt-sc mt-iamonth" data-marca="ia-mes-a-mes"><colgroup><col style="width:10%">${COLUMNAS_DEL_MES}</colgroup>
      <thead><tr class="mt-cgrp"><th rowspan="2" class="mt-sc-title">Mes a mes</th>${GRUPOS_DEL_MES.map(([g, c]) => `<th colspan="${c.length}">${g}</th>`).join('')}</tr>
      <tr>${GRUPOS_DEL_MES.flatMap(([, c]) => c).map(([l, x]) => `<th class="${l === 'Reparto' ? '' : 'mt-num'}" ${x ? `data-tip="${esc(x)}"` : ''}>${l}</th>`).join('')}</tr></thead>
      <tbody>${cuerpo}<tr class="mt-sc-ref"><th class="mt-r">Total</th>${celdas(total, total)}</tr></tbody></table></div>`;
};
