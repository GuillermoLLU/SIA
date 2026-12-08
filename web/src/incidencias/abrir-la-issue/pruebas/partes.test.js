import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partesDe } from '../ayudantes-partes.js';
import { abierta, aperturaQueApunta, argumentosDe } from './ayudantes-puras.js';
import { ABIERTA, AHORA, ISSUE } from './constantes.js';

test('sin estar pendiente, a la pantalla le da cada pieza con lo suyo: la conversación antes que su pestaña, la barra, los datos, el detalle, la categorización, las relacionadas y la cabecera con si es tuya, sin grandes', () => {
  const { llamadas, a } = aperturaQueApunta();
  const partes = partesDe(a, ABIERTA, AHORA);
  assert.deepEqual(partes, { issue: ISSUE, delMismoCentro: ABIERTA.sameCenter, pestanaDeSeguimiento: 'pestana', seguimiento: 'mostrar', barra: 'barra', datos: 'datos', detalle: 'detalle', categorizacion: 'categorizacion', relacionadas: 'relacionadas', cabecera: 'cabecera', grandes: '' });
  assert.deepEqual([llamadas.map(([n]) => n), argumentosDe(llamadas, 'mostrar'), argumentosDe(llamadas, 'barra'), argumentosDe(llamadas, 'datos'), argumentosDe(llamadas, 'detalle'), argumentosDe(llamadas, 'categorizacion'), argumentosDe(llamadas, 'relacionadas'), argumentosDe(llamadas, 'cabecera')], [
    ['mostrar', 'pestana', 'barra', 'datos', 'detalle', 'categorizacion', 'relacionadas', 'cabecera'], [ISSUE, ABIERTA.timeline], [ISSUE], [ISSUE, AHORA], [ISSUE], [ISSUE], [ISSUE, ABIERTA.sameCenter, AHORA], [ISSUE, true],
  ]);
});

test('pendiente de un tercero: la cabecera de escalada y las grandes, las dos con si es tuya', () => {
  const { llamadas, a } = aperturaQueApunta();
  const pendiente = abierta({ status: 'PENDING' });
  const partes = partesDe(a, pendiente, AHORA);
  assert.deepEqual([partes.cabecera, partes.grandes, argumentosDe(llamadas, 'cabeceraEscalada'), argumentosDe(llamadas, 'grandes'), llamadas.some(([n]) => n === 'cabecera')], ['cabeceraEscalada', 'grandes', [pendiente.issue, true], [pendiente.issue, AHORA, true], false]);
});

test('si no es tuya, la cabecera y las grandes lo saben', () => {
  const { llamadas, a } = aperturaQueApunta({ desk: [] });
  partesDe(a, ABIERTA, AHORA);
  partesDe(a, abierta({ status: 'PENDING' }), AHORA);
  assert.deepEqual([argumentosDe(llamadas, 'cabecera')[1], argumentosDe(llamadas, 'cabeceraEscalada')[1], argumentosDe(llamadas, 'grandes')[2]], [false, false, false]);
});
