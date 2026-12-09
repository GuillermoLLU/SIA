import { conRaya, duracion, enPorcentaje } from '../compartido/ayudantes-formato.js';
import { sinPersonasConUnaSola } from './ayudantes-columnas.js';
import { COLUMNAS_DE_24_HORAS } from './constantes-columnas.js';
import { curvasDeLosLados } from './ayudantes-curvas.js';
import { mapaDeLaSemana } from './ayudantes-mapa.js';
import { selectoresConDias } from './ayudantes-selectores.js';
import { porTipoDeTurno, quedaParaElSiguiente } from './ayudantes-turnos.js';
import { reparto } from './ayudantes-reparto.js';
import { CAMBIOS_DE_TURNO, HORAS_DE_LOS_TURNOS, SE_QUEDA, TIPOS_DE_DIA, TURNOS } from './constantes.js';
import { LLEGADAS, RESOLUCIONES } from './constantes-mapas.js';
import { ensanchar } from '../compartido/ayudantes-ancho.js';
import { sinClave } from '../compartido/ayudantes-claves.js';
import { tabla } from '../compartido/ayudantes-tablas.js';
import { parteDeCadaLado } from './ayudantes-partes.js';
import { celda } from './ayudantes-celda.js';

const cifras = (t, T, ST) => {
  const { kpis, kpiCo } = t.ch, { STYPE } = t.m;
  return kpis(...TURNOS.map((sn, k) => kpiCo(`Entran de ${sn.toLowerCase()}`, parteDeCadaLado(T, (i) => STYPE[i] % 3 === k), (s) => enPorcentaje(s.v), { val: (s) => s.v, note: HORAS_DE_LOS_TURNOS[k] })),
    kpiCo('Entran en fin de semana', parteDeCadaLado(T, (i) => STYPE[i] >= 3), (s) => enPorcentaje(s.v), { val: (s) => s.v }),
    kpiCo('Empezadas en su turno', ST, (s) => conRaya(enPorcentaje)(s.inShift), { val: (s) => s.inShift, better: 'high', note: 'en el turno en que entran' }),
    kpiCo('Resueltas en su turno', ST, (s) => conRaya(enPorcentaje)(s.resInShift), { val: (s) => s.resInShift, better: 'high', note: 'en el turno en que entran' }),
    kpiCo('Media hasta En curso', ST, (s) => conRaya(duracion)(s.ip), { val: (s) => s.ip, better: 'low', note: 'en tiempo natural' }),
    kpiCo('Media de resolución', ST, (s) => (s.resolved ? duracion(s.avg) : '—'), { val: (s) => (s.resolved ? s.avg : null), better: 'low', note: 'en tiempo natural' }));
};

const filas = (t, A, columnas) => {
  const { m } = t, cos = m.CO(), slots = m.periodSlots(), TW = m.bySide(ensanchar(t.m, A, ['tu:0', 'we:0']));
  const por = [0, 1].map((k) => (cos.includes(k) ? porTipoDeTurno(m, TW[k], slots) : null));
  return TIPOS_DE_DIA.map((dl, w) => `<tr class="mt-grp"><td colspan="${columnas.length + 1}">${dl}</td></tr>${TURNOS.map((sn, k) => {
    const x = k + 3 * w, st = [por[0]?.[x], por[1]?.[x]].map((y) => y || { n: 0 });
    return `<tr class="mt-clk ${t.focusCls(`tu:${k}|we:${w}`)}" data-f2="tu:${k}|we:${w}"><td>${sn} <span class="mt-mut">· ${HORAS_DE_LOS_TURNOS[k]}</span></td>${columnas.map((d) => `<td class="mt-num">${celda(t, st, d)}</td>`).join('')}</tr>`;
  }).join('')}`).join('');
};

export const turnosDe24Horas = (t, A) => {
  const { m } = t, { card, heat } = t.ch, T = m.bySide(A), ST = T.map(m.stats), cos = m.CO(), columnas = sinPersonasConUnaSola(m, COLUMNAS_DE_24_HORAS);
  return t.grid(t.ask('turnos'), selectoresConDias(t), cifras(t, T, ST),
    card('El día en 24 horas', curvasDeLosLados(t, T, cos), { span: 's12', sub: 'Incidencias que entran, que se empiezan (pasan a En curso) y que se resuelven en cada hora, en todo el periodo. Si la línea de las que entran va por encima, en esas horas se acumula trabajo.' }),
    card('¿Qué se queda para el turno siguiente?', reparto(t, SE_QUEDA, quedaParaElSiguiente(m, m.bySide(ensanchar(t.m, A, ['tu:0'])), cos)), { span: 's12', sub: 'De lo que entra en cada turno, cuándo se empieza. «Sin pasar por En curso»: abiertas sin empezar o cerradas sin ese paso.' }),
    card('Prioridad por turno', heat('pr', 'tu', 4, 3, { skipR: sinClave, orderR: m.PRIOS, orderC: [0, 1, 2] }), { span: 's12', sub: 'Incidencias que entran de cada prioridad en cada turno. Clic en una celda para filtrar.' }),
    card('Turno a turno', tabla('Turno', columnas.map((d) => [d[0], d[4]]), filas(t, A, columnas)), { span: 's12', sub: 'Por el turno en que entra cada incidencia; el trabajo (resueltas, personas, acciones), por el turno en que se hace. Clic en una fila para filtrar. Pasa el ratón por una cabecera para ver cómo se calcula.' }),
    card('Cuándo llegan las incidencias', mapaDeLaSemana(t, A, (i) => m.C.rep[i], LLEGADAS, CAMBIOS_DE_TURNO), { span: 's12', sub: 'Incidencias recibidas por día de la semana y hora. Cuanto más oscuro, más incidencias; las líneas marcan los cambios de turno. Clic en una celda para filtrar.' }),
    card('Cuándo se resuelven', mapaDeLaSemana(t, A, t.resAt, RESOLUCIONES, CAMBIOS_DE_TURNO), { span: 's12', sub: 'Las mismas incidencias, por el día y la hora en que se resolvieron.' }));
};
