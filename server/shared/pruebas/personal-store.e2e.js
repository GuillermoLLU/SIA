import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createConfigStore } from '../personal-store.js';
import { avisos, enDisco, ficheroDePrueba, permisos } from './ayudantes-almacen.js';
import { ANTIGUA, AVISO, MIGRADA } from './constantes-almacen.js';

test('una config de una versión antigua se pone al día al arrancar, una sola vez, y sigue guardando lo nuevo', (t) => {
  const log = avisos(t);
  const fichero = ficheroDePrueba(t, ANTIGUA);
  createConfigStore(fichero).patch({ snowflake: { user: 'ana' } });
  const reabierta = createConfigStore(fichero);
  assert.deepEqual(reabierta.read(), { ...MIGRADA, snowflake: { user: 'ana' } });
  assert.deepEqual(enDisco(fichero), { ...MIGRADA, snowflake: { user: 'ana' } });
  assert.equal(permisos(fichero), 0o600);
  assert.deepEqual(log.mock.calls.map((llamada) => llamada.arguments), [[AVISO]]);
});
