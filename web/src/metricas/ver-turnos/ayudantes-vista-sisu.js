import { conRaya, duracion, enPorcentaje } from '../compartido/ayudantes-formato.js';
import { cifrasDeSisu, turnoQueLaRecibe, turnosDelPeriodo } from './ayudantes-cifras-sisu.js';
import { sinPersonasConUnaSola } from './ayudantes-columnas.js';
import { COLUMNAS_DE_SISU } from './constantes-columnas.js';
import { curvasDeLosLados } from './ayudantes-curvas.js';
import { mapaDeLaSemana } from './ayudantes-mapa.js';
import { selectores } from './ayudantes-selectores.js';
import { loQueSeQuedaEnSisu, trabajoEnSisu, turnoDeSisu } from './ayudantes-sisu.js';
import { reparto } from './ayudantes-reparto.js';
import { CAMBIOS_EN_SISU, HORAS_DE_SISU, SE_QUEDA, TURNOS_DE_SISU } from './constantes.js';
import { LLEGADAS, RESOLUCIONES } from './constantes-mapas.js';
import { ensanchar } from '../compartido/ayudantes-ancho.js';
import { sinClave } from '../compartido/ayudantes-claves.js';
import { tabla } from '../compartido/ayudantes-tablas.js';
import { celda } from './ayudantes-celda.js';

const porTurno = (m, TW, cos, slots) => [0, 1].map((s) => {
  if (!cos.includes(s)) return null;
  const w = trabajoEnSisu(m, TW[s]);
  return [0, 1].map((k) => ({ ...cifrasDeSisu(m, TW[s].filter((i) => turnoQueLaRecibe(m, i) === k), k, slots), worked: w[k].turns, resTurn: w[k].turns ? w[k].resolved / w[k].turns : null, people: w[k].people, perPerson: w[k].perPerson }));
});

const filas = (t, A, columnas, slots) => {
  const { m } = t, por = porTurno(m, m.bySide(ensanchar(t.m, A, ['ts:0'])), m.CO(), slots);
  return TURNOS_DE_SISU.map((sn, k) => {
    const st = [por[0]?.[k], por[1]?.[k]].map((y) => y || { n: 0 });
    return `<tr class="mt-clk ${t.focusCls(`ts:${k}`)}" data-f="ts:${k}"><td>${sn} <span class="mt-mut">· ${HORAS_DE_SISU[k]}</span></td>${columnas.map((d) => `<td class="mt-num">${celda(t, st, d)}</td>`).join('')}</tr>`;
  }).join('');
};

const quedaParaElSiguiente = (m, A, t, cos) => {
  const TC = m.bySide(ensanchar(t.m, A, ['ts:0'])), carried = cos.map((k) => loQueSeQuedaEnSisu(m, TC[k]));
  return TURNOS_DE_SISU.flatMap((sn, j) => cos.map((k) => ({ label: sn, k, f: `ts:${j}`, v: carried[cos.indexOf(k)][j] })));
};

const cifras = (t, T, slots) => {
  const { m } = t, { kpis, kpiCo } = t.ch, tot = T.map((l) => cifrasDeSisu(m, l, 0, slots));
  const parte = (cumple) => T.map((l) => ({ n: l.length, v: l.length ? l.filter(cumple).length / l.length : null })), P = (s) => conRaya(enPorcentaje)(s.v);
  return kpis(...TURNOS_DE_SISU.map((sn, k) => kpiCo(`Entran de ${sn.toLowerCase()}`, parte((i) => turnoQueLaRecibe(m, i) === k), P, { val: (s) => s.v, note: `${HORAS_DE_SISU[k]}${k ? '' : ', con lo de fuera de turno'}` })),
    kpiCo('Entran fuera de turno', parte((i) => turnoDeSisu(m, m.C.rep[i]).out), P, { val: (s) => s.v, note: 'de noche o el fin de semana: pasan al turno siguiente' }),
    kpiCo('Empezadas en su turno', tot, (s) => conRaya(enPorcentaje)(s.inShift), { val: (s) => s.inShift, better: 'high', note: 'antes de que acabe el turno que la recibe' }),
    kpiCo('Resueltas en su turno', tot, (s) => conRaya(enPorcentaje)(s.resInShift), { val: (s) => s.resInShift, better: 'high', note: 'antes de que acabe el turno que la recibe' }),
    kpiCo('Media hasta En curso', tot, (s) => conRaya(duracion)(s.ip), { val: (s) => s.ip, better: 'low', note: 'en su horario de atención' }),
    kpiCo('Media de resolución', tot, (s) => conRaya(duracion)(s.avg), { val: (s) => s.avg, better: 'low', note: 'en su horario de atención' }));
};

export const turnosDeSisu = (t, A) => {
  const { m } = t, { card, heat } = t.ch, T = m.bySide(A), cos = m.CO(), slots = turnosDelPeriodo(m), columnas = sinPersonasConUnaSola(m, COLUMNAS_DE_SISU);
  return t.grid(t.ask('turnos'), selectores(t), cifras(t, T, slots),
    card('El día en 24 horas', curvasDeLosLados(t, T, cos), { span: 's12', sub: 'Incidencias que entran, que se empiezan (pasan a En curso) y que se resuelven en cada hora, en todo el periodo. Los turnos de SISU: mañana de 7 a 15 h y tarde de 14 a 22 h.' }),
    card('¿Qué se queda para el turno siguiente?', reparto(t, SE_QUEDA, quedaParaElSiguiente(m, A, t, cos)), { span: 's12', sub: 'De lo que recibe cada turno (con lo de fuera de turno, en la mañana), cuándo se empieza: antes de que acabe ese turno, en el siguiente (tras la mañana, la tarde; tras la tarde, la mañana del siguiente día laborable) o más tarde.' }),
    card('Prioridad por turno', heat('pr', 'ts', 4, 2, { skipR: sinClave, orderR: m.PRIOS, orderC: [0, 1] }), { span: 's12', sub: 'Incidencias que recibe cada turno de SISU, de cada prioridad. Clic en una celda para filtrar.' }),
    card('Turno a turno', tabla('Turno', columnas.map((d) => [d[0], d[4]]), filas(t, A, columnas, slots)), { span: 's12', sub: 'Los turnos de SISU, de lunes a viernes: por el turno que recibe cada incidencia (lo de fuera de turno, en el siguiente); el trabajo (resueltas, personas, acciones), por el turno en que se hace. Clic en una fila para filtrar. Pasa el ratón por una cabecera para ver cómo se calcula.' }),
    card('Cuándo llegan las incidencias', mapaDeLaSemana(t, A, (i) => m.C.rep[i], LLEGADAS, CAMBIOS_EN_SISU), { span: 's12', sub: 'Incidencias recibidas por día de la semana y hora, a cualquier hora. Cuanto más oscuro, más incidencias; las líneas marcan los turnos de SISU (7, 14, 15 y 22 h). Clic en una celda para filtrar.' }),
    card('Cuándo se resuelven', mapaDeLaSemana(t, A, t.resAt, RESOLUCIONES, CAMBIOS_EN_SISU), { span: 's12', sub: 'Las mismas incidencias, por el día y la hora en que se resolvieron.' }));
};
