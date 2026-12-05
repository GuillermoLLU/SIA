// Lo que comparten las pestañas de las Métricas: las preguntas, las notas, los atajos al modelo y a las
// gráficas, y las piezas de HTML que usan varias (tablas por mes o por lado, filas marcadas, cortes fijos,
// reparto por tramos, tabla dinámica de calidad). createCommon las prepara una vez para un modelo (m), unas
// gráficas (ch) y el estado de la vista (ui); cada pestaña recibe ese conjunto y saca de él lo que necesita.
import { esc } from '../../ui/html.js';
import { numero as num, enPorcentaje as pct, duracion as dur } from '../../metricas/compartido/ayudantes-formato.js';
import { share, slaText } from '../model.js';
import { SHIFTS, SHIFT_HOURS } from '../shifts.js';
import { isPicked } from '../view.js';
import { resolvedAt, startedAt } from '../flow.js';
import { escalated as escalatedOf } from '../backlog.js';
import { solved as solvedOf } from '../resolution.js';
import { conRaya as opt } from '../../metricas/compartido/ayudantes-formato.js';
import { porCabeza as perHeadOf } from '../../metricas/compartido/ayudantes-lados.js';
import { yGrid } from '../charts.js';
import { dayTicks, lineScale } from '../plot.js';

export const TABS = [['resumen', 'Resumen'], ['hoy', 'Foto de hoy'], ['escalados', 'Escalados'], ['cliente', 'Pendiente de cliente'],
  ['entrada', 'Entrantes'], ['tiempos', 'Análisis tiempos'], ['calidad', 'Calidad'], ['ia', 'Uso de la IA'],
  ['sla', 'SLAs'], ['modulos', 'Módulos y focos'], ['resolucion', 'Resolución'], ['turnos', 'Turnos'],
  // juntas, como en la antigua Métricas del servicio (faces.js: Servicio; tabs.js)
  ['slaq', 'SLA y calidad'], ['backlog', 'Backlog'], ['rendimiento', 'Rendimiento equipos']];
const QUESTIONS = {
  resumen: ['¿Cómo vamos?', 'De un vistazo: en qué estado está lo abierto ahora y, de lo recibido en el periodo, el MTTR, el %IQA y el uso de la IA. El detalle, en cada pestaña.'],
  entrada: ['¿Qué nos entra?', 'Cuánto entra, cuánto se cierra y de qué tipo, mes a mes. Cada tabla lleva su total y los totales cuadran con las cifras de arriba.'],
  modulos: ['¿De dónde viene?', 'Los módulos, centros y problemas que concentran el trabajo, y lo que se repite.'],
  resolucion: ['¿Cómo lo resolvemos?', 'Cuánto tardamos, en qué se va el tiempo, y qué módulos tardan más. Tiempos de lo resuelto, en tiempo natural.'],
  cliente: ['¿Qué esperamos del cliente?', 'Lo que está ahora en Pendiente del centro o del cliente, a fecha de la última carga y sea cual sea el periodo: cuánto, desde cuándo, si lo estamos reclamando y por qué esperamos.'],
  tiempos: ['¿En qué se nos va el tiempo?', 'Lo que pasa de media cada fase, sin escalar y escalado, según el historial de cambios: en Actual, lo que llevan hasta hoy las que siguen abiertas; en Histórico, lo resuelto del periodo.'],
  calidad: ['¿Cómo de bien queda el trabajo?', 'La calidad del trabajo, empezando por el %IQA (la nota del agente de calidad, tarea #55). En construcción.'],
  escalados: ['¿Qué escalamos y a quién?', 'En Activas, lo escalado que sigue abierto (a fecha de la última carga, sea cual sea el periodo); en Histórico, lo escalado y resuelto del periodo. Cuánto tarda, a qué proyectos Jira se escala y los malos escalados: tickets que se descartan o pasan de un equipo a otro.'],
  sla: ['¿Empezamos a tiempo?', `En Actual, lo abierto ahora: qué se empezó en plazo y lo que sigue sin empezar, con lo que le queda. En Histórico, lo del periodo: si empezamos a tiempo (SLA de inicio: de la apertura al primer paso a En curso, en tiempo natural; ${slaText()}), si el trabajo queda bien hecho y si queda bien registrado.`],
  ia: ['¿Cuánto usamos la IA y cómo sale?', 'Por las marcas de IA de Remedy: en TAGS (IA_SOLVED…, IA_FAIL) y en las notas ([ACT IA], [INFORME IA], notas del agente de IA, [HITL_REVIEW_OK], [HITL_REVIEW_NOT_OK], [IA_FAIL]…). Una incidencia con IA puede estar revisada OK, con fallo o sin revisar.'],
  turnos: ['¿Cuándo entra y cuándo lo trabajamos?', `Por turnos: ${SHIFTS.map((s, k) => `${s.toLowerCase()} de ${SHIFT_HOURS[k]}`).join(', ')}. El turno se cuenta por la hora en que empieza: la noche del domingo es de fin de semana.`],
};


export const createCommon = (m, ch, ui) => {
  const { CMP, CO, NAMES, isSel, stats, bySide } = m;
  const name = (k) => NAMES()[k];
  const { diff } = ch;
  const noK = (k) => k === 0;
  const noTheme = (k) => k === m.data.themes.length;
  const slaPct = (s) => (s.sla == null ? '—' : pct(s.sla));
  const heads = () => perHeadOf(m);   // el divisor de cada lado: sus personas, comparando con personas; si no, 1
  // si una fila con filtro f está marcada (los filtros dobles «a|b» y las filas sin filtro, no)
  // Centrarse en una fila sin que desaparezcan las demás (model.js, widen): las dimensiones de unos filtros («dim:k» o
  // «a:1|b:2»), lo de A con las filas que solo deja fuera el filtro de esas dimensiones y la clase de cada fila: la
  // elegida, destacada (mt-sel); las demás de esa dimensión, apagadas (mt-off)
  const dimsOf = (fs) => [...new Set(fs.filter(Boolean).flatMap((f) => f.split('|').map((x) => x.split(':')[0])))];
  const wide = (A, fs) => m.widen(A, dimsOf(fs));
  const focusCls = (f) => {
    if (!f) return '';
    const keys = f.split('|').map((x) => x.split(':')).filter(([d]) => m.anySel(d));
    return !keys.length ? '' : keys.every(([d, k]) => isSel(d, +k)) ? 'mt-sel' : 'mt-off';
  };
  const escd = escalatedOf(m), solved = solvedOf(m), resAt = resolvedAt(m), startAt = startedAt(m);
  // lo de cada lado que cumple algo: { n, v } con v la proporción (para kpiCo y las cifras del resumen)
  const shareOf = (T, test) => T.map((l) => ({ n: l.length, v: share(l, test) }));

  const grid = (...parts) => `<div class="mt-grid">${parts.join('')}</div>`;
  // text: con la explicación detrás de la pregunta (sin ella, solo la pregunta: Resolución, Escalados)
  // en la pestaña (ui.subTips), la explicación de la pregunta y la de cada sección, en su tooltip
  const tipOf = (h) => String(h).replace(/<[^>]+>/g, '');
  const ask = (tab, text = true) => (ui.subTips ? `<p class="mt-ask"><b${text ? ` data-tip="${esc(tipOf(QUESTIONS[tab][1]))}"` : ''}>${QUESTIONS[tab][0]}</b></p>`
    : `<p class="mt-ask"><b>${QUESTIONS[tab][0]}</b>${text ? `<span>${QUESTIONS[tab][1]}</span>` : ''}</p>`);

  // Tabla de cortes fijos (prioridad, ámbito, turno, día…): una fila por corte; la diferencia entre los lados o el valor del único que se mira.
  const SLICE = {
    n: ['Incidencias', (s) => num(s.n), (s) => s.n], avg: ['Media resol.', (s) => dur(s.avg), (s) => s.avg, 'low'],
    sla: ['Dentro de SLA', slaPct, (s) => s.sla, 'high'], ip: ['Media hasta En curso', (s) => dur(s.ip), (s) => s.ip, 'low'],
    inShift: ['Empezadas en su turno', (s) => opt(pct)(s.inShift), (s) => s.inShift, 'high'],
  };
  const cell = (st, [, f, v, bt]) => (CMP() ? diff(st[0], st[1], f, v, bt) : (st[CO()[0]].n ? f(st[CO()[0]]) : '—'));
  // groups: [título, columnas] de una fila de cabecera por encima, para agrupar columnas; entonces las
  // columnas van todas igual de anchas y con una línea entre grupos
  const colgroup = (groups) => `<colgroup><col class="mt-first">${groups.map(([, n]) => Array.from({ length: n }, (_, j) => `<col${j ? '' : ' class="mt-gsep"'}>`).join('')).join('')}</colgroup>`;
  // heads: [nombre, nota] de cada columna
  const table = (first, heads, rowsHtml, groups) => `<div class="mt-tablewrap"><table ${groups ? 'class="mt-fixed"' : ''}>${groups ? colgroup(groups) : ''}<thead>${groups ? `<tr class="mt-cgrp"><th></th>${groups.map(([l, n]) => `<th colspan="${n}">${l}</th>`).join('')}</tr>` : ''}<tr><th>${first}</th>${heads.map(([l, tip]) => `<th class="mt-num" ${tip ? `data-tip="${esc(tip)}"` : ''}>${l}</th>`).join('')}</tr></thead><tbody>${rowsHtml}</tbody></table></div>`;
  const slices = (first, defs, A0, cols) => { const A = wide(A0, defs.map(([, , f]) => f)); return table(first, cols.map((c) => [SLICE[c][0], SLICE[c][4]]), defs.map(([label, test, f]) => {
    const st = bySide(A.filter(test)).map(stats);
    return `<tr ${f ? `class="mt-clk ${focusCls(f)}" data-f${f.includes('|') ? '2' : ''}="${f}"` : ''}><td>${label}</td>${cols.map((c) => `<td class="mt-num">${cell(st, SLICE[c])}</td>`).join('')}</tr>`;
  }).join('')); };





  // El selector de criticidad (Foto de hoy, Módulos y focos): un filtro de pr, una sola o todas (data-only, como el de
  // SISU o SGA: sale con los demás filtros y vale para todas las pestañas). Cada una, con cuántas hay en list, que debe
  // venir sin el propio filtro de prioridad, para que se vean todas aunque se esté mirando una.
  const prioPicker = (list, cls = 'mt-seg') => {
    const opt1 = (label, k, n) => { const on = isPicked(m.S.f, 'pr', k);
      return `<button class="mt-seg-b ${on ? 'mt-on' : ''}" data-only="pr:${k ?? ''}" aria-pressed="${on}"${k == null ? '' : ' data-tip="Clic: solo esta. Ctrl+clic: sumarla o, si ya está, quitarla."'}>${esc(label)}${n == null ? '' : `<small>${num(n)}</small>`}</button>`; };
    return `<div class="${cls}" role="group" aria-label="Prioridad">${opt1('Todas', null)}${m.PRIOS.map((p) => opt1(m.DIMS.pr.label(p), p, list.filter((i) => m.C.pr[i] === p).length)).join('')}</div>`;
  };
  // SISU o SGA (por el módulo: model.js, DIMS.ss): un selector que pone o quita ese filtro
  const systemPicker = (cls = 'mt-seg') => {
    const opt1 = (label, k) => { const on = isPicked(m.S.f, 'ss', k);
      return `<button class="mt-seg-b ${on ? 'mt-on' : ''}" data-only="ss:${k ?? ''}" aria-pressed="${on}"${k == null ? '' : ' data-tip="Clic: solo esta. Ctrl+clic: sumarla o, si ya está, quitarla."'}>${label}</button>`; };
    return `<div class="${cls}" role="group" aria-label="SISU o SGA">${opt1('Todo', null)}${[0, 1].map((k) => opt1(m.DIMS.ss.label(k), k)).join('')}</div>`;
  };
  // Los selectores de la barra de arriba (metrics-view.js), comunes a todas las pestañas: SISU o SGA y la prioridad, con
  // lo abierto ahora de cada una. Son filtros: salen con los demás y se quitan con ellos.
  const filterPicks = () => `${systemPicker('mt-seg mt-seg-sm')}${prioPicker(m.today(false, 'pr').filter((i) => m.OPEN[i]), 'mt-seg mt-seg-sm')}`;

  return { m, ch, ui, name, yGrid, dayTicks, lineScale, wide, focusCls, noK, prioPicker, filterPicks, noTheme, slaPct, heads, escd, solved, resAt, startAt, shareOf, grid, ask, SLICE, cell, table, slices };
};
