import { esc } from '../../ui/html.js';
import { duracion, numero } from '../compartido/ayudantes-formato.js';
import { barrasDeTiempo, escalaDeTiempo, tramosQueHay } from './ayudantes-barras-de-tiempo.js';
import { CLASES_DE_TIEMPO } from './constantes.js';

const leyenda = (barras, modo) => `<div class="mt-legend">${tramosQueHay(barras).map(([nombre, , tip, cls]) => `<span data-tip="${esc(tip)}"><i class="${cls}"></i>${esc(nombre)}</span>`).join('')}${modo.clave}</div>`;

const tramo = (quien, b, max, modo) => (s) => `<i class="${s.cls}" style="width:${(s.v / max * 100).toFixed(2)}%" data-tip="${esc(`${quien} · ${s.nombre}: ${duracion(s.v)} ${modo.palabra} por incidencia${modo.deCuantas(b, s)}`)}">${s.v / max >= 0.1 ? duracion(s.v) : ''}</i>`;

const fila = (t, sd, max, modo) => (b, r) => {
  const dos = sd.ks.length > 1, quien = `${dos ? `${sd.name(sd.ks[b.j])} · ` : ''}${b.kind}`, f = `es:${CLASES_DE_TIEMPO.indexOf(b.kind)}`, total = duracion(b.total);
  const encima = dos && b.j === 0 ? `<div class="mt-rd-kind${r ? ' mt-rd-gap' : ''}">${b.kind}</div>` : '';
  return `${encima}<div class="mt-split mt-rd-times mt-clk ${t.focusCls(f)}" data-f="${f}"><span class="mt-split-l" data-tip="${esc(`${quien}: ${numero(b.n)} recibidas en el periodo\nClic para filtrar toda la página.`)}">${dos ? `<i class="mt-sw mt-c${sd.ks[b.j]}"></i>${esc(sd.name(sd.ks[b.j]))}` : b.kind}</span>
    <span class="mt-hbar mt-split-b${modo.clase}">${b.seg.map(tramo(quien, b, max, modo)).join('')}${modo.marca(b.total, max, quien)}</span>
    <span class="mt-split-n" data-tip="${esc(`${modo.nombreDelTotal}: ${b.total ? total : '—'} por incidencia (de ${numero(b.n)})`)}">${b.total ? total : '—'}</span></div>`;
};

export const tarjetaDeTiempos = (t, sd, G, modo) => {
  const barras = barrasDeTiempo(G, modo), max = escalaDeTiempo(barras);
  return `<section class="mt-card mt-s12 mt-rd-timecard" data-marca="tiempo-por-incidencia"><h3 data-tip="${esc(modo.ayuda)}">Tiempo ${modo.titulo} por incidencia</h3>${leyenda(barras, modo)}${barras.map(fila(t, sd, max, modo)).join('')}</section>`;
};
