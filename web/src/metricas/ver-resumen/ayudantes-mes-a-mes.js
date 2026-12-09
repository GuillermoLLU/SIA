import { esc } from '../../ui/html.js';
import { decimal, numero } from '../compartido/ayudantes-formato.js';
import { rangoEnPalabras } from '../compartido/ayudantes-periodo.js';
import { DIA } from '../compartido/constantes-tiempo.js';
import { cifrasDe } from './ayudantes-cifras.js';
import { tendenciaDelMes } from './ayudantes-tendencia.js';
import { FLECHAS } from './constantes.js';
import { AYUDA_DEL_MES_A_MES, FILAS_DEL_MES } from './constantes-meses.js';
import { tabla } from '../compartido/ayudantes-tablas.js';

const tramo = (c, mes) => {
  const { m, k0 } = c;
  if (mes < k0) return [m.minuteOf(mes), m.minuteOf(mes + 1)];
  return [Math.max(m.minuteOf(mes), m.S.d0), Math.min(m.minuteOf(mes + 1), m.S.d1)];
};

const porDia = (t, todas, entrantes, [a, b]) => {
  const dias = Math.max(Math.ceil((Math.min(b, t.m.END_D) - a) / DIA), 1);
  const resueltas = todas.filter((i) => {
    const r = t.resAt(i);
    return r != null && r >= a && r < b;
  }).length;
  return { inDay: entrantes.length / dias, resDay: resueltas / dias, any: entrantes.length || resueltas };
};

const conElDia = (t, l, d) => (d.any ? { ...(l.length ? cifrasDe(t, l) : {}), open: l.filter((i) => t.m.OPEN[i]).length, inDay: d.inDay, resDay: d.resDay } : null);

const entre = (m, l, [a, b]) => l.filter((i) => m.C.rep[i] >= a && m.C.rep[i] < b);

const cifrasDelLado = (c, todas) => [c.k0 - 1, ...c.meses].map((mes) => {
  const l = entre(c.m, todas, tramo(c, mes));
  return conElDia(c.t, l, porDia(c.t, todas, l, tramo(c, mes)));
});

const delAnoFiscal = (c, todas) => {
  const fiscal = [c.m.START_D, c.m.END_D], l = entre(c.m, todas, fiscal);
  return conElDia(c.t, l, porDia(c.t, todas, l, fiscal));
};

const mediaFiscal = (c, s, clave, valorDe) => {
  const v = c.FY[s]?.[clave] != null ? valorDe(c.FY[s][clave]) : null;
  if (v == null) return null;
  return clave === 'inc' ? v / c.mesesFiscales : v;
};

const celda = (c, s, j, [, clave, valorDe, formato, , como]) => {
  const f = c.F[s][j + 1], p = c.F[s][j], v = f?.[clave] != null ? valorDe(f[clave]) : null, anterior = p?.[clave] != null ? valorDe(p[clave]) : null;
  if (v == null) return '<td class="mt-num">—</td>';
  if (como.plain) return `<td class="mt-num">${formato(v)}</td>`;
  const { dir, cls, value } = tendenciaDelMes(v, anterior, { mejor: como.better, referencia: mediaFiscal(c, s, clave, valorDe) });
  const ayuda = anterior == null ? 'Sin el mes anterior para comparar.' : `${c.m.monthName((j ? c.meses[j - 1] : c.k0 - 1))}: ${formato(anterior)}`;
  const visto = value ? `<b class="mt-diff ${value}">${formato(v)}</b>` : formato(v);
  return `<td class="mt-num" data-tip="${esc(ayuda)}">${visto}${dir ? ` <span class="mt-trend ${cls}">${FLECHAS[dir]}</span>` : ''}</td>`;
};

const celdaFiscal = (c, s, [, clave, valorDe, formato, , como]) => {
  if (como.noFy) return '<td class="mt-num"></td>';
  const media = mediaFiscal(c, s, clave, valorDe);
  if (media == null) return '<td class="mt-num">—</td>';
  const { value } = tendenciaDelMes(media, null, { objetivo: como.target });
  const visto = clave === 'inc' ? decimal(media) : formato(media);
  return `<td class="mt-num">${value ? `<b class="mt-diff ${value}">${visto}</b>` : visto}</td>`;
};

const quien = (c, k, s, [etiqueta, ayuda]) => {
  const en = ayuda ? ` data-tip="${esc(ayuda)}"` : '';
  if (!c.comparando) return `<td${en}>${etiqueta}</td>`;
  return `${s ? '' : `<td class="mt-mm-mo" rowspan="${c.cos.length}"${en}>${etiqueta}</td>`}<td class="mt-mm-side"><i class="mt-sw mt-c${k}"></i>${esc(c.t.name(k))}</td>`;
};

const fila = (c, s, cls, cuerpo) => `<tr class="${[cls, c.comparando ? `mt-mm-s${s}` : ''].filter(Boolean).join(' ')}">${cuerpo}</tr>`;

const ayudaFiscal = (c) => `El año fiscal en curso, ${rangoEnPalabras(c.m, [c.m.START_D, c.m.END_D])}, sea cual sea el periodo elegido: de las entrantes, la media por mes (${numero(c.mesesFiscales)} ${c.mesesFiscales === 1 ? 'mes' : 'meses'}, el último sin acabar); por día, entre los días del año hasta la foto; de lo demás, la cifra de todo lo recibido en él.`;

const filasDelMes = (c) => c.meses.flatMap((mes, j) => c.cos.map((k, s) => fila(c, s, '', `${quien(c, k, s, [esc(c.m.monthName(mes))])}${FILAS_DEL_MES.map((r) => celda(c, s, j, r)).join('')}`)));

const filasFiscales = (c) => c.cos.map((k, s) => fila(c, s, 'mt-grp mt-fy', `${quien(c, k, s, ['Media año fiscal', ayudaFiscal(c)])}${FILAS_DEL_MES.map((r) => celdaFiscal(c, s, r)).join('')}`));

export const mesAMes = (t) => {
  const { m } = t, k0 = m.monthAt(m.S.d0), k1 = m.monthAt(m.S.d1 - 1), lados = m.bySide(m.today()), cos = m.CO();
  const c = { t, m, k0, cos, meses: Array.from({ length: k1 - k0 + 1 }, (_, j) => k0 + j), comparando: m.CMP(), mesesFiscales: m.LASTM - m.monthAt(m.START_D) + 1 };
  Object.assign(c, { F: cos.map((k) => cifrasDelLado(c, lados[k])), FY: cos.map((k) => delAnoFiscal(c, lados[k])) });
  return t.ch.card('Mes a mes', tabla(c.comparando ? 'Mes</th><th>' : 'Mes', FILAS_DEL_MES.map(([etiqueta, , , , ayuda]) => [etiqueta, ayuda]), [...filasDelMes(c), ...filasFiscales(c)].join('')), { span: 's12', tip: AYUDA_DEL_MES_A_MES });
};
