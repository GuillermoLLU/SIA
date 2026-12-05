import { esc } from '../../ui/html.js';
import { duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { FASES, FUERA, VISIBLE } from './constantes.js';

const totalDe = (p) => (p.n ? p.seg.reduce((a, b) => a + b, 0) : null);

const fueraDe = (k, p) => (k === 'esc' ? FUERA.filter(([r]) => p.out[r]).map(([r, l]) => `${numero(p.out[r])} ${l}`) : []);

const cuentaDe = (k, p, fuera, modo) => (k === 'esc' ? `${numero(p.n)} escaladas ${modo.nombre}${fuera.length ? `\nFuera: ${fuera.join(', ')}` : ''}` : `${numero(p.n)} ${modo.nombre}`);

const vacioDe = (k, fuera, jiraAt) => {
  if (k === 'esc' && !jiraAt) return 'aún no se ha traído nada de Jira: pulsa «Actualizar y generar informe»';
  return fuera.length ? 'sin escaladas con sus tres tiempos de Jira' : 'sin datos';
};

const tramo = (linea, segmento, v) => `<i class="mt-svc-${segmento[2]}" style="flex-grow:${v.toFixed(1)}" data-tip="${esc(`${linea.titulo} · ${linea.quien}\n${segmento[0]}: ${duracion(v)} (${enPorcentaje(v / linea.t)})\n${linea.cuenta}`)}">${v / linea.max >= VISIBLE ? duracion(v) : ''}</i>`;

const barra = (linea, segmentos) => (linea.t == null ? `<em>${linea.vacio}</em>`
  : `<span class="mt-svc-stack" style="--mt-at:${(linea.t / linea.max).toFixed(4)}">${linea.p.seg.map((v, j) => tramo(linea, segmentos[j], v)).join('')}</span><b>${duracion(linea.t)}</b>`);

const lineaDe = ([k, titulo, segmentos], { who, p: todo }, contexto) => {
  const p = todo[k], fuera = fueraDe(k, p), cuenta = cuentaDe(k, p, fuera, contexto.modo);
  const linea = { titulo, quien: who, p, t: totalDe(p), max: contexto.max, cuenta, vacio: vacioDe(k, fuera, contexto.jiraAt) };
  return `<div class="mt-svc-row" data-tip="${esc(`${titulo} · ${who}\nEn total, ${linea.t == null ? 'sin datos' : duracion(linea.t)} de media · ${cuenta}`)}"><span class="mt-svc-who">${esc(who)}</span><span class="mt-svc-track">${barra(linea, segmentos)}</span></div>`;
};

const bloque = (fase, contexto) => {
  const leyenda = `<div class="mt-legend">${fase[2].map(([l, ayuda, cls]) => `<span data-tip="${esc(ayuda)}"><i class="mt-svc-${cls}"></i>${l}</span>`).join('')}</div>`;
  return `<div class="mt-svc-time"><p class="mt-svc-th"><b>${fase[1]}</b></p>${leyenda}${contexto.filas.map((fila) => lineaDe(fase, fila, contexto)).join('')}</div>`;
};

export const graficaDeFases = (filas, jiraAt, modo) => {
  const max = Math.max(1, ...FASES.flatMap(([k]) => filas.map(({ p }) => totalDe(p[k]) || 0)));
  return `<div class="mt-svc-times" data-marca="fases-de-los-tiempos">${FASES.map((fase) => bloque(fase, { filas, max, jiraAt, modo })).join('')}</div>`;
};
