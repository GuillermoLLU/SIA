import { duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { NOTA_DE_PEOR } from '../compartido/constantes-notas.js';
import { tablaDeCalidad } from './ayudantes-calidad.js';
import { cabecera } from './ayudantes-cabecera.js';
import { conUnDecimal } from './ayudantes-formato.js';
import { cifrasDeIa, parte } from './ayudantes-ia.js';
import { tablaMesAMes } from './ayudantes-mes.js';
import { SIN_IA } from './constantes.js';

const extraDeLaFicha = (t) => (ficha, filas) => {
  const x = cifrasDeIa(filas, t.m.C);
  Object.assign(ficha, { iaS: x, iaN: x.ia, iaShare: x.share, iaOk: x.okShare, iaFail: x.failShare, iaUnrev: x.unrevShare });
  ficha.req = parte(filas, (i) => t.m.C.sv[i] === t.REQ);
  ficha.rep = parte(filas, (i) => t.m.C.rz[i] > 0);
};

const segunComoSale = (t, resueltas) => t.ch.card('Según cómo sale', tablaDeCalidad(t, resueltas, [['Con IA', '', [0, 1, 2].map((k) => [t.m.DIMS.ia.label(k), (i) => t.m.DIMS.ia.get(i) === k, `ia:${k}`])], ['Sin IA', '', [['Sin IA', (i) => t.m.DIMS.ia.get(i) === SIN_IA, `ia:${SIN_IA}`]]]],
  [['Volumen', [['Resueltas', (x) => x.resolved, numero, null, '']]], ['Resolución', [['Media', (x) => (x.resolved ? x.avg : null), duracion, 'low', 'De la apertura a la resolución.'], ['En < 24 h', (x) => (x.resolved ? x.d1 : null), (v) => enPorcentaje(v), 'high', '']]],
    ['Después', [['Reabiertas', (x) => (x.n ? x.reop : null), conUnDecimal, 'low', 'Volvieron de Resuelta a abierta.'], ['Escaladas', (x) => (x.n ? x.vend : null), (v) => enPorcentaje(v), null, 'Han estado en Pendiente de un tercero.']]]]),
{ span: 's12', sub: `Lo resuelto, según sus marcas de IA. ${NOTA_DE_PEOR} Clic en una fila para filtrar.` });

export const vistaDeIa = (t, filas) => {
  const { ch, section } = t;
  return t.grid(t.ask('ia'),
    cabecera(t.m, filas, cifrasDeIa(filas, t.m.C)),
    section('¿Cuánto la usamos?'),
    ch.card('', tablaMesAMes(t, filas), { span: 's12' }),
    section('¿Cómo sale?'),
    segunComoSale(t, filas.filter(t.solved)),
    section('¿Dónde?'),
    ch.card('', ch.scorecard('mo', [['Volumen', ['n']], ['Con IA', ['iaN', 'iaShare']], ['Cómo sale', ['iaOk', 'iaFail']], ['Resolución', ['avg', 'd1']]],
      { id: 'ia-mo', skip: t.noK, refLabel: 'Todos los módulos', title: 'Módulos', extra: extraDeLaFicha(t), sort: 'iaN' }), { span: 's12' }));
};
