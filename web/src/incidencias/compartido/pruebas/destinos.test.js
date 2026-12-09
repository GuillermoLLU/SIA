import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nivelDelTicket } from '../ayudantes-destinos.js';
import { DESTINOS } from '../constantes-destinos.js';

test('el nivel de un escalado, por el proyecto de su clave (en mayúsculas o no); si no es de ningún destino, nada', () => {
  assert.deepEqual([nivelDelTicket('SISUPAC-9211', DESTINOS), nivelDelTicket('era-7', DESTINOS), nivelDelTicket('ITSMECOM-1', DESTINOS)], ['N3', 'N3', 'N2']);
  assert.deepEqual([nivelDelTicket('REJ-6', DESTINOS), nivelDelTicket('', DESTINOS), nivelDelTicket(null, DESTINOS), nivelDelTicket('MAESTROS-1', DESTINOS)], ['', '', '', '']);
});
