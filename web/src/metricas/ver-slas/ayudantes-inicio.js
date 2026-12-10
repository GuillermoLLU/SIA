import { decimal, duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { MINIMO_PARA_MEJOR } from '../compartido/constantes-reglas.js';
import { cabeceraComparando, cabeceraDelCorte, celdaDelReparto, claseDeLaFila, quienEs } from './ayudantes-reparto.js';
import { bloquesDeInicio } from './ayudantes-sla.js';
import { FUERA_DE_SLA, GRUPOS_DE_INICIO, GRUPOS_DE_INICIO_COMPARANDO, HASTA_EN_CURSO, SIN_EN_CURSO } from './constantes.js';
import { porCabeza } from '../compartido/ayudantes-lados.js';
import { slaEnPorcentaje } from './ayudantes-formato.js';

const celdaDelTramo = (t, x, contexto, k, j) => {
  const dentro = k <= x.lim;
  return celdaDelReparto(x, k, contexto, `${j ? '' : 'mt-gsep'} ${dentro ? 'mt-insla' : ''}`, x.f ? `data-f2="${x.f}|ini:${k}"` : `data-f="ini:${k}"`,
    (parte) => `${x.label}${quienEs(t, x, contexto.comparando)} · ${t.m.DIMS.ini.label(k)}${dentro ? ' (dentro del SLA)' : ''}\n${numero(x.c[k])} de ${numero(x.n)} (${enPorcentaje(parte, 1)})`);
};

const celdas = (t, x, contexto) => contexto.grupos.map(([, tramos]) => tramos.map((k, j) => celdaDelTramo(t, x, contexto, k, j)).join('')).join('');

const mejorQue = (x, o, valor, formato, menos) => x.n >= MINIMO_PARA_MEJOR && o.n >= MINIMO_PARA_MEJOR && valor(x) != null && valor(o) != null && formato(x) !== formato(o) && (menos ? valor(x) < valor(o) : valor(x) > valor(o));

const volumen = (H, x, v) => (H[x.k] > 1 ? decimal(v / H[x.k]) : numero(v));

const filaDelBloque = (t, contexto) => (x, k, par) => {
  const verde = (valor, formato, menos) => (contexto.comparando && mejorQue(x, par[1 - k], valor, formato, menos) ? 'mt-better' : '');
  return `<tr class="${claseDeLaFila(x, contexto.ultima, contexto.comparando)} ${t.focusCls(x.f)}">${contexto.comparando ? cabeceraComparando(t, x, par.length) : cabeceraDelCorte(x)}<td class="mt-total mt-num">${volumen(contexto.H, x, x.n)}</td>
        <td class="mt-total mt-num ${verde((y) => y.s.sla, (y) => slaEnPorcentaje(y.s))}"><b>${slaEnPorcentaje(x.s)}</b></td><td class="mt-total mt-num">${volumen(contexto.H, x, x.s.slaKo)}</td>
        <td class="mt-total mt-num ${verde((y) => y.s.ip, (y) => duracion(y.s.ip), true)}">${duracion(x.s.ip)}</td>${celdas(t, x, contexto)}</tr>`;
};

const cabeceraDeTramos = (t, grupos) => grupos.map(([, tramos]) => tramos.map((k, j) => `<th class="${j ? '' : 'mt-gsep'}">${SIN_EN_CURSO[k] || t.m.DIMS.ini.label(k)}</th>`).join('')).join('');

export const tablaDeInicio = (t, filas0) => {
  const { m } = t, filas = m.widen(filas0, ['pr']), comparando = m.CMP(), grupos = comparando ? GRUPOS_DE_INICIO_COMPARANDO : GRUPOS_DE_INICIO;
  const { blocks, max } = bloquesDeInicio(m, filas, comparando ? m.bySide(filas).slice(0, 2) : [filas]), H = porCabeza(t.m);
  const cuerpo = blocks.map((par, b) => par.map(filaDelBloque(t, { max, H, grupos, comparando, ultima: b === blocks.length - 1 })).join('')).join('');
  return `<div class="mt-tablewrap"><table class="mt-hm mt-start" data-marca="cuando-pasan-a-en-curso"><colgroup>${comparando ? '<col style="width:9%"><col style="width:10%">' : '<col style="width:12%">'}<col style="width:6%"><col style="width:7%"><col style="width:6%"><col style="width:8%">${'<col>'.repeat(9)}</colgroup><thead>
      <tr class="mt-cgrp"><th colspan="${comparando ? 2 : 1}"></th><th colspan="4">SLA de inicio</th>${grupos.map(([g, tramos]) => `<th colspan="${tramos.length}">${g}</th>`).join('')}</tr>
      <tr><th colspan="${comparando ? 2 : 1}">Prioridad y plazo</th><th class="mt-num">Incidencias</th><th class="mt-num" data-tip="Empezadas dentro del plazo, de las empezadas y de las que siguen sin empezar pasado el plazo. Las cerradas sin pasar por En curso no cuentan.">Dentro</th>
      <th class="mt-num" data-tip="${FUERA_DE_SLA}">Fuera</th><th class="mt-num" data-tip="${HASTA_EN_CURSO}">Media</th>
      ${cabeceraDeTramos(t, grupos)}</tr></thead>
      <tbody>${cuerpo}</tbody></table></div>`;
};
