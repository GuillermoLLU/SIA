import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destinoDe } from '../ayudantes-destino.js';
import { EN_MARCHA, NO_ADMITEN } from './constantes.js';

for (const [cual, sesion] of NO_ADMITEN) {
  test(`no se adjunta ${cual}`, () => assert.equal(destinoDe(sesion), null));
}

for (const [cual, despues, recibe] of [['sigue', {}, ['a.png']], ['ha terminado', { dead: true }, []], ['se ha cerrado', { view: null }, []]]) {
  test(`si al acabar de subir el chat ${cual}, recibe ${recibe.length}`, () => {
    const puestos = [];
    const sesion = { ...EN_MARCHA, view: { adjuntar: (adjunto) => puestos.push(adjunto) } };
    const chat = destinoDe(sesion);
    Object.assign(sesion, despues);
    chat.adjuntar('a.png');
    assert.deepEqual(puestos, recibe);
  });
}
