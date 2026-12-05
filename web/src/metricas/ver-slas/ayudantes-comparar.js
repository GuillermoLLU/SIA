import { conRaya, duracion, enPorcentaje } from '../compartido/ayudantes-formato.js';
import { NOTA_DEL_MES } from '../compartido/constantes-notas.js';
import { MINIMO_PARA_MEJOR } from '../compartido/constantes-reglas.js';
import { estaElegido, etiquetaDePrioridad, notaDePrioridad } from './ayudantes-cifras.js';
import { columnasDeCalidad, columnasDeSla } from './ayudantes-columnas.js';
import { filasPorLado } from './ayudantes-filas.js';
import { conUnDecimal } from './ayudantes-formato.js';
import { tablaDeInicio } from './ayudantes-inicio.js';
import { cifrasDeSla, personaFrenteAlEquipo, slaEsperado } from './ayudantes-sla.js';
import { COLUMNA_DE_INCIDENCIAS, COLUMNAS_DE_REGISTRO } from './constantes-columnas.js';
import { FILTRO_DE_DEVUELTAS, FILTRO_DE_REABIERTAS, HASTA_EN_CURSO, TODAS_LAS_PRIORIDADES } from './constantes.js';
import { seccion } from '../compartido/ayudantes-seccion.js';
import { tablaDeComparar } from '../compartido/ayudantes-comparar.js';
import { filasPorPrioridad, mesesComoFilas } from '../compartido/ayudantes-filas.js';

const cifra = (t, cifras, [etiqueta, valor, formato, mejor, nota], filtro) => t.ch.kpiCo(etiqueta, cifras.map((s) => ({ n: s.n, v: valor(s) })), (s) => (s.v == null ? '—' : formato(s.v)),
  { val: (s) => s.v, better: mejor, note: nota, ...(filtro ? { pick: { attr: `data-kf="${filtro}"`, on: estaElegido(t.m, filtro) } } : {}) });

const conElMismoTrabajo = (t, filas) => {
  const { m } = t, lados = m.perHead() ? personaFrenteAlEquipo(m) : { p: 0, t: 1 };
  if (!lados) return '';
  const { p, t: equipo } = lados, porLado = m.bySide(filas), cifras = [], nombres = [];
  cifras[p] = { n: porLado[p].length, v: m.stats(porLado[p]).sla };
  cifras[equipo] = { n: porLado[equipo].length, v: slaEsperado(m, porLado[p], porLado[equipo]) };
  nombres[p] = t.name(p);
  nombres[equipo] = `${t.name(equipo)}, con ese trabajo`;
  return t.ch.kpiCo('Dentro del SLA, con el mismo trabajo', cifras, (s) => conRaya(enPorcentaje)(s.v), { val: (s) => s.v, better: 'high', names: nombres,
    note: `Lo que cumpliría ${t.name(equipo)} con el trabajo de ${t.name(p)}: su % dentro del SLA en cada prioridad y módulo, con el peso que tiene cada uno en lo de ${t.name(p)}.` });
};

const cifrasDeArriba = (t, filas, empresas) => {
  const { m } = t, cifras = m.bySide(filas).map(cifrasDeSla(m));
  const porPrioridad = m.PRIOS.map((p) => cifra(t, cifras, [etiquetaDePrioridad(m, p), (s) => s.byP[p], (v) => enPorcentaje(v), 'high', `${notaDePrioridad(m, p).replace(/^./, (c) => c.toUpperCase())}.`], `pr:${p}`));
  const reabiertas = cifra(t, cifras, ['Reabiertas', (s) => (s.n ? s.reop : null), (v) => enPorcentaje(v), 'low', 'Volvieron de Resuelta a abierta.'], FILTRO_DE_REABIERTAS);
  const devueltas = cifra(t, cifras, ['Devueltas a cola', (s) => (s.n ? s.bounce : null), conUnDecimal, 'low', 'Pasaron de En curso a Asignada.'], FILTRO_DE_DEVUELTAS);
  const todas = empresas ? [...porPrioridad, conElMismoTrabajo(t, filas), reabiertas, devueltas]
    : [cifra(t, cifras, ['Dentro del SLA', (s) => s.sla, (v) => enPorcentaje(v), 'high', TODAS_LAS_PRIORIDADES]), ...porPrioridad, conElMismoTrabajo(t, filas),
      cifra(t, cifras, ['Hasta En curso', (s) => s.ip, duracion, 'low', HASTA_EN_CURSO]), reabiertas, devueltas];
  return t.ch.kpis(...todas.filter(Boolean));
};

export const comparar = (t, filas, selector, filasDe) => {
  const { m, ch } = t, porPersona = m.perHead(), empresas = !porPersona, equipo = porPersona && m.S.sides.some((x) => !x.people);
  const notaDeVerde = `En verde, quien va mejor (con al menos ${MINIMO_PARA_MEJOR} incidencias cada uno).`, notaDelEquipo = equipo ? ' Las incidencias de la empresa, por persona de su equipo.' : '';
  return t.grid(t.ask('sla'), selector,
    cifrasDeArriba(t, filas, empresas),
    seccion('¿Empezamos a tiempo?'),
    ch.card('Cuándo pasan a En curso', tablaDeInicio(t, filasDe('ini')), { span: 's12', sub: `Por prioridad, una fila por cada uno: el SLA de inicio y cómo se reparte (cada fila suma el 100 %) lo que tarda en pasar a En curso; en verde, los tramos dentro del plazo. ${notaDeVerde}${notaDelEquipo}${porPersona ? ' Cuenta a la persona responsable actual de la incidencia.' : ''} Clic en el nombre de una fila para filtrar.` }),
    ch.card('Mes a mes', tablaDeComparar(t.m, 'Mes de apertura', [COLUMNA_DE_INCIDENCIAS, ...columnasDeSla(m), ...(porPersona ? COLUMNAS_DE_REGISTRO : [])], filasPorLado(t, filas, mesesComoFilas(t.m), 'Total'), (x) => x.n),
      { span: 's12', sub: `${NOTA_DEL_MES} ${notaDeVerde}${notaDelEquipo} Clic en un mes para filtrar.` }),
    seccion('¿Queda bien hecho y bien registrado?'),
    ch.card('Por prioridad', tablaDeComparar(t.m, 'Prioridad', columnasDeCalidad(empresas), filasPorLado(t, filas, filasPorPrioridad(t.m), 'Todas'), (x) => x.n),
      { span: 's12', sub: `Trabajo: reabiertas y devueltas a cola. Registro: lo que falta o no se movió en Remedy.${empresas ? ' Sin «Título sin descripción»: se detecta con el diccionario de problemas de Indra, hecho con sus títulos.' : ''} ${notaDeVerde} Clic en una fila para filtrar.` }));
};
