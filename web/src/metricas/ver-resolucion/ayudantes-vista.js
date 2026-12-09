import { duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { NOTA_DE_PEOR, NOTA_DEL_MES } from '../compartido/constantes-notas.js';
import { mediaORaya } from './ayudantes-resolucion.js';
import { tablaMesAMes } from './ayudantes-mes.js';
import { tablaDeCuantoTardan } from './ayudantes-tardan.js';
import { tablaDelTiempo } from './ayudantes-tiempo.js';
import { seccion } from '../compartido/ayudantes-seccion.js';
import { sinClave } from '../compartido/ayudantes-claves.js';

const cifras = (t, filas) => {
  const { kpi } = t.ch, s = t.m.stats(filas), R = filas.filter(t.solved), totalDelTiempo = s.rt.reduce((a, b) => a + b, 0) || 1, hay = s.resolved > 0;
  return t.ch.kpis(kpi('Resueltas', numero(s.resolved), `de ${numero(s.n)} recibidas`), kpi('Media de resolución', mediaORaya(s), 'de la apertura a la resolución'),
    kpi('En < 24 h', hay ? enPorcentaje(s.d1) : '—', 'de las resueltas'), kpi('De 24 a 168 h', hay ? enPorcentaje(s.d7) : '—', 'de las resueltas'),
    kpi('De 168 a 360 h', hay ? enPorcentaje(s.d15) : '—', 'de las resueltas'), kpi('La que más tardó', hay ? duracion(s.mx) : '—', 'la resuelta más lenta'), kpi('Escaladas', hay ? enPorcentaje(R.filter(t.escd).length / R.length) : '—', 'de las resueltas, en Pendiente de un tercero en algún momento'),
    kpi('Esperando a terceros', hay ? enPorcentaje(s.rt[3] / totalDelTiempo) : '—', 'del tiempo de vida de lo resuelto'));
};

export const vistaDeResolucion = (t, filas) => {
  const { m, ch } = t;
  return t.grid(t.ask('resolucion', false),
    cifras(t, filas),
    seccion('¿Cuánto tardamos?'),
    ch.card('Cuánto tardan', tablaDeCuantoTardan(t, m.rows('tb')), { span: 's12', sub: 'Lo resuelto sin escalar, escalado y todo, repartido según lo que tardó (cada fila suma el 100 %); cada bloque, con su total. Clic en una celda para filtrar.' }),
    ch.card('Mes a mes', tablaMesAMes(t, filas), { span: 's12', sub: `${NOTA_DEL_MES} ${NOTA_DE_PEOR.replace('incidencias', 'resueltas')} Clic en un mes para filtrar.` }),
    seccion('¿En qué se va el tiempo?'),
    ch.card('Por prioridad, escalado y tarjeta', tablaDelTiempo(t, filas), { span: 's12', sub: 'Lo que pasa de media cada resuelta en cada estado, según el historial de cambios. Clic en una fila para filtrar.' }),
    seccion('¿Qué módulos tardan más?'),
    ch.card('', ch.scorecard('mo', [['Volumen', ['n']], ['Cuánto tarda', ['avg', 'd1', 'd7', 'd15', 'mx']], ['En qué se va', ['tq', 'tc', 'tv']], ['Escalado', ['vend']]],
      { id: 'rs-mo', rows: m.rows('mo').filter(t.solved), skip: sinClave, refLabel: 'Todos los módulos', title: 'Módulos', n: ['Resueltas', 'Incidencias resueltas y su parte del total.'] }), { span: 's12' }));
};
