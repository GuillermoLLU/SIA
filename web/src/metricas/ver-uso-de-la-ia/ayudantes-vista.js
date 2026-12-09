import { NOTA_DE_PEOR } from '../compartido/constantes-notas.js';
import { tablaDeCalidad } from './ayudantes-calidad.js';
import { cabecera } from './ayudantes-cabecera.js';
import { parte } from '../compartido/ayudantes-parte.js';
import { tablaMesAMes } from './ayudantes-mes.js';
import { cifrasDeIa } from '../compartido/ayudantes-ia.js';
import { seccion } from '../compartido/ayudantes-seccion.js';
import { PETICION_DE_SERVICIO } from './constantes.js';
import { sinClave } from '../compartido/ayudantes-claves.js';

const extraDeLaFicha = (t) => (ficha, filas) => {
  const x = cifrasDeIa(filas, t.m.C);
  Object.assign(ficha, { iaS: x, iaN: x.ia, iaShare: x.share, iaOk: x.okShare, iaFail: x.failShare, iaUnrev: x.unrevShare });
  const peticion = t.m.DI.svc.indexOf(PETICION_DE_SERVICIO);
  ficha.req = parte(filas, (i) => t.m.C.sv[i] === peticion);
  ficha.rep = parte(filas, (i) => t.m.C.rz[i] > 0);
};

const segunComoSale = (t, resueltas) => t.ch.card('Según cómo sale', tablaDeCalidad(t, resueltas),
  { span: 's12', sub: `Lo resuelto, según sus marcas de IA. ${NOTA_DE_PEOR} Clic en una fila para filtrar.` });

export const vistaDeIa = (t, filas) => {
  const { ch } = t;
  return t.grid(t.ask('ia'),
    cabecera(t.m, filas, cifrasDeIa(filas, t.m.C)),
    seccion('¿Cuánto la usamos?'),
    ch.card('', tablaMesAMes(t, filas), { span: 's12' }),
    seccion('¿Cómo sale?'),
    segunComoSale(t, filas.filter(t.solved)),
    seccion('¿Dónde?'),
    ch.card('', ch.scorecard('mo', [['Volumen', ['n']], ['Con IA', ['iaN', 'iaShare']], ['Cómo sale', ['iaOk', 'iaFail']], ['Resolución', ['avg', 'd1']]],
      { id: 'ia-mo', skip: sinClave, refLabel: 'Todos los módulos', title: 'Módulos', extra: extraDeLaFicha(t), sort: 'iaN' }), { span: 's12' }));
};
