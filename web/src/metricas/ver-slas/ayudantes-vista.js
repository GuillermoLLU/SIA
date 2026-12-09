import { conRaya, duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { NOTA_DE_PEOR, NOTA_DEL_MES } from '../compartido/constantes-notas.js';
import { tablaDeCalidad } from './ayudantes-calidad.js';
import { cifraConFiltro, etiquetaDePrioridad, notaDePrioridad } from './ayudantes-cifras.js';
import { columnasPorTurno, filasPorTurno } from './ayudantes-columnas.js';
import { conUnDecimal } from './ayudantes-formato.js';
import { tablaDeInicio } from './ayudantes-inicio.js';
import { tablaMesAMes } from './ayudantes-mes.js';
import { cifrasDeSla } from './ayudantes-sla.js';
import { COLUMNAS_DE_CALIDAD } from './constantes-columnas.js';
import { FICHA, FILTRO_DE_DEVUELTAS, FILTRO_DE_REABIERTAS } from './constantes.js';
import { seccion } from '../compartido/ayudantes-seccion.js';
import { filasPorPrioridad, filasPorTarjeta } from '../compartido/ayudantes-filas.js';
import { sinClave } from '../compartido/ayudantes-claves.js';

const cifras = (t, filas) => {
  const { m } = t, { kpi } = t.ch, s = m.stats(filas), porPrioridad = cifrasDeSla(m)(filas);
  return t.ch.kpis(kpi('Dentro del SLA', conRaya(enPorcentaje)(s.sla), 'todas las prioridades'),
    ...m.PRIOS.map((p) => cifraConFiltro(t, [etiquetaDePrioridad(m, p), conRaya(enPorcentaje)(porPrioridad.byP[p]), notaDePrioridad(m, p)], `pr:${p}`)),
    kpi('Media hasta En curso', duracion(s.ip), 'de la apertura al primer paso'), cifraConFiltro(t, ['Reabiertas', s.n ? conUnDecimal(s.reop) : '—', 'volvieron de Resuelta a abierta'], FILTRO_DE_REABIERTAS),
    cifraConFiltro(t, ['Devueltas a cola', s.n ? conUnDecimal(s.bounce) : '—', s.n ? `${numero(s.bounce * s.n)} pasaron de En curso a Asignada` : 'pasaron de En curso a Asignada'], FILTRO_DE_DEVUELTAS));
};

const porEscalado = (t) => [['Sin escalar', (i) => !t.escd(i), 'es:0'], ['Escaladas', t.escd, 'es:1']];

export const vistaDeSlas = (t, filas, selector, filasDe) => {
  const { m, ch } = t;
  return t.grid(t.ask('sla'), selector,
    cifras(t, filas),
    seccion('¿Empezamos a tiempo?'),
    ch.card('Cuándo pasan a En curso', tablaDeInicio(t, filasDe('ini')), { span: 's12', sub: 'Por prioridad: el SLA de inicio y cómo se reparte (cada fila suma el 100 %) lo que tarda en pasar a En curso; en verde, los tramos dentro del plazo de esa prioridad. Clic en el nombre de una fila para filtrar.' }),
    ch.card('Mes a mes', tablaMesAMes(t, filas), { span: 's12', sub: `${NOTA_DEL_MES} ${NOTA_DE_PEOR} Clic en un mes para filtrar.` }),
    ch.card('Por turno y día de entrada', tablaDeCalidad(t, filas, filasPorTurno(m), columnasPorTurno(m), cifrasDeSla(m)), { span: 's12', sub: `Según cuándo se abrió. ${NOTA_DE_PEOR} Clic en una fila para filtrar.` }),
    seccion('¿Queda bien hecho y bien registrado?'),
    ch.card('Por prioridad y tarjeta', tablaDeCalidad(t, filas, [['Prioridad', '', filasPorPrioridad(t.m)], ['Tarjeta', 'Una PRIO cuenta también en su SGA o SISU.', filasPorTarjeta(m)], ['Escalado', '', porEscalado(t)]], COLUMNAS_DE_CALIDAD, m.stats),
      { span: 's12', sub: `Trabajo: lo que vuelve atrás. Registro: lo que falta o no se movió en Remedy. ${NOTA_DE_PEOR} Clic en el nombre de una fila para filtrar.` }),
    seccion('¿Dónde?'),
    ch.card('', ch.scorecard('mo', FICHA, { id: 'sq-mo', rows: filasDe('mo'), skip: sinClave, refLabel: 'Todos los módulos', title: 'Módulos' }), { span: 's12' }),
    ch.card('', ch.scorecard('ce', FICHA, { id: 'sq-ce', rows: filasDe('ce'), skip: sinClave, refLabel: 'Todos los centros', title: 'Centros' }), { span: 's12' }));
};
