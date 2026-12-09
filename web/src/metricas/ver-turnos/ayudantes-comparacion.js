import { esc } from '../../ui/html.js';
import { duracion, enPorcentaje } from '../compartido/ayudantes-formato.js';
import { cifrasDeSisu, turnoQueLaRecibe, turnosDelPeriodo } from './ayudantes-cifras-sisu.js';
import { COLUMNAS_DE_LA_COMPARACION } from './constantes-columnas.js';
import { curvasDeLaComparacion } from './ayudantes-curvas.js';
import { selectores } from './ayudantes-selectores.js';
import { loQueSeQuedaEnSisu } from './ayudantes-sisu.js';
import { porTipoDeTurno } from './ayudantes-turnos.js';
import { reparto } from './ayudantes-reparto.js';
import { HORAS_DE_LOS_TURNOS, HORAS_DE_SISU, RELOJES, SE_QUEDA, TURNOS, TURNOS_DE_SISU } from './constantes.js';
import { tabla } from '../compartido/ayudantes-tablas.js';

const tono = (a, b, mejor) => (!mejor || a == null || b == null || a === b ? ['', ''] : (mejor === 'high' ? a > b : a < b) ? ['good', 'bad'] : ['bad', 'good']);

const datos = (m, A) => {
  const L = m.bySide(A)[m.CO()[0]], slots = turnosDelPeriodo(m), dias = slots[0];
  const sisu = L.filter((i) => m.DIMS.ss.get(i) === 0 && m.clock(m.C.rep[i])[0] < 5), sga = L.filter((i) => m.DIMS.ss.get(i) === 1 && m.STYPE[i] < 3);
  return {
    sisu, sga, nombres: [m.DIMS.ss.label(0), m.DIMS.ss.label(1)],
    SISU: { ...cifrasDeSisu(m, sisu, 0, slots), perDay: dias ? sisu.length / dias : null }, SGA: { ...m.stats(sga), perDay: dias ? sga.length / dias : null },
    turnosDeSisu: [0, 1].map((k) => cifrasDeSisu(m, sisu.filter((i) => turnoQueLaRecibe(m, i) === k), k, slots)), turnosDeSga: porTipoDeTurno(m, sga, m.periodSlots()).slice(0, 3),
  };
};

const ficha = ({ SISU, SGA, nombres }) => (etiqueta, valor, formato, mejor, nota) => {
  const x = [valor(SISU), valor(SGA)], tn = tono(x[0], x[1], mejor);
  return `<div class="mt-kpi mt-kpi-co" data-tip="${esc(`${nota}${mejor ? '\nEn verde, el que va mejor; en rojo, el que va peor.' : ''}`)}"><div class="mt-kpi-l">${etiqueta}</div>
        ${[0, 1].map((j) => `<div class="mt-kpi-s"><i class="mt-c${j}"></i><span>${nombres[j]}</span><b class="mt-diff ${tn[j]}">${x[j] == null ? '—' : formato(x[j])}</b></div>`).join('')}</div>`;
};

const cifras = (t, d) => {
  const f = ficha(d);
  return t.ch.kpis(f('Entran por día laborable', (s) => s.perDay, (v) => v.toLocaleString('es-ES', { maximumFractionDigits: 1 }), null, 'Las que entran entre semana, entre los días de lunes a viernes del periodo.'),
    f('Empezadas dentro del SLA', (s) => s.sla, (v) => enPorcentaje(v), 'high', 'Las que pasaron a En curso dentro del plazo de su prioridad.'),
    f('Empezadas en su turno', (s) => s.inShift, (v) => enPorcentaje(v), 'high', 'De las que se empezaron, en el turno que las recibió.'),
    f('Resueltas en su turno', (s) => s.resInShift, (v) => enPorcentaje(v), 'high', 'De las resueltas, en el turno que las recibió.'),
    f('Media hasta En curso', (s) => s.ip, duracion, 'low', `De la apertura al primer paso a En curso. ${RELOJES}`),
    f('Media de resolución', (s) => (s.resolved ? s.avg : null), duracion, 'low', `De las resueltas, de la apertura a la resolución. ${RELOJES}`));
};

const turnoATurno = ({ nombres, turnosDeSisu, turnosDeSga }) => {
  const columnas = COLUMNAS_DE_LA_COMPARACION;
  const fila = (etiqueta, s, k) => `<tr><td><i class="mt-sw mt-c${k}"></i>${etiqueta}</td>${columnas.map(([, f]) => `<td class="mt-num">${s?.n ? f(s) : '—'}</td>`).join('')}</tr>`;
  const cuerpo = `<tr class="mt-grp"><td colspan="${columnas.length + 1}">${nombres[0]} · de lunes a viernes</td></tr>${TURNOS_DE_SISU.map((sn, k) => fila(`${sn} <span class="mt-mut">· ${HORAS_DE_SISU[k]}</span>`, turnosDeSisu[k], 0)).join('')}
      <tr class="mt-grp"><td colspan="${columnas.length + 1}">${nombres[1]} · turnos de lunes a viernes</td></tr>${TURNOS.map((sn, k) => fila(`${sn} <span class="mt-mut">· ${HORAS_DE_LOS_TURNOS[k]}</span>`, turnosDeSga[k], 1)).join('')}`;
  return tabla('Turno', columnas.map(([l, , tip]) => [l, tip]), cuerpo);
};

const quedaParaElSiguiente = (m, { sisu, sga, nombres }) => {
  const deSisu = loQueSeQuedaEnSisu(m, sisu), deSga = m.carry(sga);
  return [...TURNOS_DE_SISU.map((sn, j) => ({ label: `${nombres[0]} · ${sn}`, k: 0, v: deSisu[j] })), ...TURNOS.map((sn, j) => ({ label: `${nombres[1]} · ${sn}`, k: 1, v: deSga[j] }))];
};

export const sisuFrenteASga = (t, A) => {
  const { m } = t, { card } = t.ch, d = datos(m, A), { nombres } = d;
  return t.grid(t.ask('turnos'), selectores(t),
    `<p class="mt-note" data-marca="nota-de-sisu-frente-a-sga">Comparando ${nombres[0]} y ${nombres[1]}, solo entre semana: de ${nombres[0]}, lo que entra de lunes a viernes, a cualquier hora (lo de la noche, en la mañana siguiente); de ${nombres[1]}, lo de sus turnos de lunes a viernes. Cada uno con sus turnos; las medias de ${nombres[0]}, en su horario de atención, y las de ${nombres[1]}, en tiempo natural. Ctrl+clic en el selector para dejar de comparar.</p>`,
    cifras(t, d),
    card('Turno a turno', turnoATurno(d), { span: 's12', sub: `Los turnos de cada uno, entre semana: ${nombres[0]}, mañana y tarde; ${nombres[1]}, mañana, tarde y noche.` }),
    card('El día en 24 horas', curvasDeLaComparacion(t, d.sisu, d.sga, nombres), { span: 's12', sub: 'Entre semana: lo que entra, se empieza y se resuelve en cada hora, de los dos en la misma gráfica (cada uno con su color; lo que entra, de puntos; lo que se empieza, continuo; lo que se resuelve, discontinuo).' }),
    card('¿Qué se queda para el turno siguiente?', reparto(t, SE_QUEDA, quedaParaElSiguiente(m, d)), { span: 's12', sub: 'De lo que recibe cada turno de cada uno, entre semana, cuándo se empieza.' }));
};
