import { test } from 'node:test';
import assert from 'node:assert/strict';
import { piezasDe } from '../ayudantes-piezas.js';
import { datos, idsDe, piezasQueApuntan } from './ayudantes-puras.js';
import { AHORA, DATOS } from './constantes.js';

test('a cada pieza le da lo suyo de la mesa: las cifras, cada lista, el día con sus cuentas, su fecha y su botón, la llamada y el histórico', () => {
  const { llamadas, piezas } = piezasQueApuntan();
  piezasDe({ datos: DATOS, piezas, ahora: AHORA });
  const de = (nombre) => llamadas.find(([n]) => n === nombre).slice(1);
  assert.deepEqual([de('cifras'), idsDe(de('enCurso')[0]), de('enCurso')[1], idsDe(de('seguimiento')[0].mias), de('seguimiento')[0].escalados, de('seguimiento')[0].ahora, idsDe(de('resueltas')[0]), de('fecha'), de('boton'), de('llamada'), de('historico')], [
    [DATOS.history, 3], ['C1', 'C2'], AHORA, ['P1', 'P2', 'P3'], DATOS.escalations, AHORA, ['R2', 'R1'], [{ date: '29/10 08:00', stale: false }], [{ quedan: true, puedeCoger: true }], [], [DATOS.history.weeks],
  ]);
  const dia = de('dia')[0];
  assert.deepEqual([dia.hoy, dia.cogidasEnSia, dia.enCurso, dia.maximo, dia.pendientes, dia.fecha, dia.boton], [DATOS.today, 1, 2, 5, 3, '<i class="iss-items" data-marca="fecha"></i>', '<i class="iss-items" data-marca="boton"></i>']);
});

test('sin siguiente en la cola, el botón sabe que no quedan; sin poder coger más, también', () => {
  const { llamadas, piezas } = piezasQueApuntan();
  piezasDe({ datos: datos({ next: null, canTake: false }), piezas, ahora: AHORA });
  assert.deepEqual(llamadas.find(([n]) => n === 'boton')[1], { quedan: false, puedeCoger: false });
});

test('devuelve lo que pinta cada pieza, por su nombre', () => {
  const { piezas } = piezasQueApuntan();
  assert.deepEqual(Object.keys(piezasDe({ datos: DATOS, piezas, ahora: AHORA })), ['cifras', 'enCurso', 'seguimiento', 'resueltas', 'dia', 'llamada', 'historico']);
});
