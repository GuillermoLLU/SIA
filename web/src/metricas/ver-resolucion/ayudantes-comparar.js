import { esc } from '../../ui/html.js';
import { conRaya, decimal, duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { NOTA_DEL_MES } from '../compartido/constantes-notas.js';
import { MINIMO_PARA_MEJOR } from '../compartido/constantes-reglas.js';
import { mesAMesComparado } from './ayudantes-mes.js';
import { mediaFrenteASusModulos, moduloAModulo, primeroDeLaPersona } from './ayudantes-modulos.js';
import { tablaDeCuantoTardan } from './ayudantes-tardan.js';
import { seccion } from '../compartido/ayudantes-seccion.js';
import { nombresDeLosLados, notaPorPersona, volumenPorLado } from '../compartido/ayudantes-lados.js';

const parteDeLasResueltas = (cifras, valor) => cifras.map((s) => ({ n: s.resolved, v: s.resolved ? valor(s) : null }));

const esperandoATerceros = (cifras) => cifras.map((s) => {
  const total = s.rt.reduce((a, b) => a + b, 0);
  return { n: s.resolved, v: total ? s.rt[3] / total : null };
});

const cifrasDeArriba = (t, porLado, equipo, filas) => {
  const { kpiCo } = t.ch, R = porLado.map((l) => l.filter(t.solved)), cifras = porLado.map(t.m.stats), P = (s) => conRaya(enPorcentaje)(s.v);
  return t.ch.kpis(kpiCo(`Resueltas${equipo ? ' por persona' : ''}`, volumenPorLado(t.m, R), equipo ? (s) => decimal(s.v) : (s) => numero(s.v), { val: (s) => s.v, note: `de lo recibido en el periodo${equipo ? notaPorPersona(t.m) : ''}`, names: nombresDeLosLados(t.m) }),
    kpiCo('Media de resolución', parteDeLasResueltas(cifras, (s) => s.avg), (s) => duracion(s.v), { val: (s) => s.v, better: 'low', note: 'De la apertura a la resolución.' }),
    mediaFrenteASusModulos(t, filas),
    kpiCo('En < 24 h', parteDeLasResueltas(cifras, (s) => s.d1), P, { val: (s) => s.v, better: 'high', note: 'De las resueltas.' }),
    kpiCo('De 24 a 168 h', parteDeLasResueltas(cifras, (s) => s.d7), P, { val: (s) => s.v, note: 'De las resueltas.' }),
    kpiCo('De 168 a 360 h', parteDeLasResueltas(cifras, (s) => s.d15), P, { val: (s) => s.v, better: 'low', note: 'De las resueltas.' }),
    kpiCo('Escaladas', R.map((l) => ({ n: l.length, v: l.length ? l.filter(t.escd).length / l.length : null })), P, { val: (s) => s.v, note: 'De las resueltas, en Pendiente de un tercero en algún momento.' }),
    kpiCo('Esperando a terceros', esperandoATerceros(cifras), P, { val: (s) => s.v, note: 'Del tiempo de vida de lo resuelto, en Pendiente de un tercero.' }));
};

export const comparar = (t, filas) => {
  const { m, ch } = t, porLado = m.bySide(filas), equipo = m.perHead() && m.S.sides.some((x) => !x.people), empresas = !m.perHead();
  return t.grid(t.ask('resolucion', false),
    cifrasDeArriba(t, porLado, equipo, filas),
    seccion('¿Cuánto tardamos?'),
    ch.card('Cuánto tardan', tablaDeCuantoTardan(t, m.rows('tb')), { span: 's12', sub: 'Lo resuelto de cada uno, sin escalar, escalado y todo, repartido según lo que tardó (cada fila suma el 100 %). En verde, quien resuelve más en menos de 24 h y menos en más de 168 h. Clic en una celda para filtrar.' }),
    ch.card('Mes a mes', mesAMesComparado(t, filas), { span: 's12', sub: `${NOTA_DEL_MES} En verde, quien va mejor (con al menos ${MINIMO_PARA_MEJOR} resueltas cada uno).${equipo ? ' Las resueltas de la empresa, la media por persona de su equipo.' : ''} Clic en un mes para filtrar.` }),
    empresas ? '' : seccion('¿Qué módulos tardan más?'),
    empresas ? '' : ch.card('Módulo a módulo', moduloAModulo(t, filas), { span: 's12', sub: `Los 15 módulos con más resueltas de ${esc(t.name(primeroDeLaPersona(m)))}; cada uno, frente al otro en el mismo módulo. En verde, quien va mejor (con al menos ${MINIMO_PARA_MEJOR} resueltas cada uno). Clic en un módulo para filtrar.` }));
};
