import { test } from 'node:test';
import assert from 'node:assert/strict';
import { piezasDe } from '../ayudantes-piezas.js';
import { argumentosDe, datos, idsDe, piezasQueApuntan } from './ayudantes-puras.js';
import { AHORA, DATOS } from './constantes.js';

test('a cada pieza le da lo suyo de la mesa: las cifras, cada lista, el día con sus cuentas, su fecha y su botón, la llamada y el histórico', () => {
  const { llamadas, piezas } = piezasQueApuntan();
  piezasDe({ datos: DATOS, piezas, ahora: AHORA });
  assert.deepEqual([argumentosDe(llamadas, 'cifras'), idsDe(argumentosDe(llamadas, 'enCurso')[0]), argumentosDe(llamadas, 'enCurso')[1], idsDe(argumentosDe(llamadas, 'seguimiento')[0].mias), argumentosDe(llamadas, 'seguimiento')[0].escalados, argumentosDe(llamadas, 'seguimiento')[0].ahora, idsDe(argumentosDe(llamadas, 'resueltas')[0]), argumentosDe(llamadas, 'fecha'), argumentosDe(llamadas, 'boton'), argumentosDe(llamadas, 'llamada'), argumentosDe(llamadas, 'historico')], [
    [DATOS.history, 3], ['C1', 'C2'], AHORA, ['P1', 'P2', 'P3'], DATOS.escalations, AHORA, ['R2', 'R1'], [{ date: '29/10 08:00', stale: false }, false], [{ quedan: true, puedeCoger: true }], [], [DATOS.history.weeks],
  ]);
  const dia = argumentosDe(llamadas, 'dia')[0];
  assert.deepEqual([dia.hoy, dia.cogidasEnSia, dia.enCurso, dia.maximo, dia.pendientes, dia.fecha, dia.boton], [DATOS.today, 1, 2, 5, 3, '<i class="iss-items" data-marca="fecha"></i>', '<i class="iss-items" data-marca="boton"></i>']);
});

test('sin siguiente en la cola, el botón sabe que no quedan; sin poder coger más, también', () => {
  const { llamadas, piezas } = piezasQueApuntan();
  piezasDe({ datos: datos({ next: null, canTake: false }), piezas, ahora: AHORA });
  assert.deepEqual(argumentosDe(llamadas, 'boton')[0], { quedan: false, puedeCoger: false });
});

test('devuelve lo que pinta cada pieza, por su nombre', () => {
  const { piezas } = piezasQueApuntan();
  assert.deepEqual(Object.keys(piezasDe({ datos: DATOS, piezas, ahora: AHORA })), ['cifras', 'enCurso', 'seguimiento', 'resueltas', 'dia', 'llamada', 'historico']);
});

test('con la mesa sin ninguna issue tuya, las listas van vacías y el día cuenta cero en curso y cero pendientes', () => {
  const { llamadas, piezas } = piezasQueApuntan();
  piezasDe({ datos: datos({ desk: [] }), piezas, ahora: AHORA });
  const dia = argumentosDe(llamadas, 'dia')[0];
  assert.deepEqual([argumentosDe(llamadas, 'enCurso')[0], argumentosDe(llamadas, 'seguimiento')[0].mias, argumentosDe(llamadas, 'resueltas')[0], dia.enCurso, dia.pendientes], [[], [], [], 0, 0]);
});

test('con Remedy conectado, la fecha lo sabe: no ofrece cargar un CSV', () => {
  const { llamadas, piezas } = piezasQueApuntan();
  piezasDe({ datos: datos({ remedy: true }), piezas, ahora: AHORA });
  assert.equal(argumentosDe(llamadas, 'fecha')[1], true);
});
