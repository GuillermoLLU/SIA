import { esc } from '../../ui/html.js';
import { decimal, enPorcentaje, numero } from './ayudantes-formato.js';
import { nombreDelLado, porCabeza } from './ayudantes-lados.js';
import { cabeceraDeBloque } from './ayudantes-tablas.js';
import { ensanchar } from './ayudantes-ancho.js';

const enBloques = (definicion) => {
  const bloques = [];
  for (const r of definicion) {
    if (r.head) bloques.push({ head: r.head, note: r.note, rows: [] });
    else { if (!bloques.length) bloques.push({ rows: [] }); bloques[bloques.length - 1].rows.push(r); }
  }
  return bloques;
};

export const tablaDeLados = (t, { cls, cols, blocks, cells, lead, leadAtEnd = false, rowAttrs = (r) => (r.f ? `data-f="${r.f}"` : ''), labelTip = false }) => {
  const { m } = t;
  const cuerpo = blocks.map((b) => b.rows.map((r, j) => `<tr class="${r.f ? 'mt-clk' : ''} ${j ? '' : 'mt-gfirst'} ${t.focusCls(r.f)}" ${rowAttrs(r)}>
      ${j ? '' : cabeceraDeBloque(b.head, b.note, b.rows.length)}<th class="mt-r"${labelTip ? ` data-tip="${esc(r.label)}"` : ''}>${esc(r.label)}</th>${cells(r)}</tr>`).join('')).join('');
  const cabecera = (k) => `<th colspan="3" class="mt-mix-side ${k ? '' : 'mt-gsep'}"><i class="mt-c${k}"></i>${esc(nombreDelLado(m, k))}</th>`;
  const total = `<tr class="mt-lead${leadAtEnd ? ' mt-lead-end' : ''}"><th class="mt-r" colspan="2">${lead.label}${m.perHead() ? ' (por persona)' : ''}</th>${lead.cells}</tr>`;
  return `<div class="mt-tablewrap"><table class="mt-mx mt-mix2${cls ? ` ${cls}` : ''}"><colgroup><col style="width:13%"><col style="width:21%">${'<col class="mt-mix-cn"><col class="mt-mix-cp"><col>'.repeat(2)}</colgroup>
      <thead><tr><th colspan="2"></th>${cabecera(0)}${cabecera(1)}</tr><tr><th colspan="2"></th>${cols.repeat(2)}</tr></thead><tbody>
      ${leadAtEnd ? cuerpo + total : total + cuerpo}</tbody></table></div>`;
};

export const mezclaComparada = (t, definicion, filas0, total = 'Recibidas') => {
  const { m } = t, filas = ensanchar(t.m, filas0, definicion.map((r) => r.f)), T = m.bySide(filas), H = porCabeza(m);
  const celdas = (cumple, etiqueta) => [0, 1].map((k) => {
    const c = cumple ? T[k].filter(cumple).length : T[k].length, parte = T[k].length ? c / T[k].length : 0, n = c / H[k];
    return `<td class="mt-num ${k ? 'mt-msep' : 'mt-gsep'}">${H[k] > 1 ? decimal(n) : numero(n)}</td><td class="mt-num mt-mix-p">${enPorcentaje(parte)}</td>
        <td class="mt-mix-bar" data-tip="${esc(`${etiqueta} · ${nombreDelLado(m, k)}\n${H[k] > 1 ? `${decimal(n)} por persona (${numero(c)} en total)` : `${numero(c)} issues`} · ${enPorcentaje(parte, 1)} de lo suyo`)}"><i class="mt-c${k}" style="width:${(parte * 100).toFixed(1)}%"></i></td>`;
  }).join('');
  return tablaDeLados(t, { cols: '<th class="mt-num">Incidencias</th><th class="mt-num">%</th><th></th>', blocks: enBloques(definicion), cells: (r) => celdas(r.test, r.label), lead: { label: total, cells: celdas(null, total) }, labelTip: true });
};
