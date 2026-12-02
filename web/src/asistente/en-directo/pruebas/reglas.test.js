import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loQueSeVe, yaResponde } from '../ayudantes-reglas.js';
import { QUIETO } from './constantes.js';

for (const [cual, estado, seVe] of [
  ['quieto', {}, [false, '', false]],
  ['trabajando', { trabajando: true }, [true, '', true]],
  ['abriendo', { trabajando: true, dicho: 'Abriendo…' }, [true, 'Abriendo…', true]],
  ['recién pensando', { pensoEn: 10_000 }, [true, 'Pensando…', false]],
  ['pensando hace poco', { pensoEn: 8501, trabajando: true, dicho: 'Abriendo…' }, [true, 'Pensando…', true]],
  ['pensando hace rato', { pensoEn: 8500 }, [false, '', false]],
  ['escribiendo', { trabajando: true, escrito: 'a' }, [false, '', true]],
  ['escribiendo sin haberlo pedido', { escrito: 'a' }, [false, '', true]],
  ['preguntando', { trabajando: true, preguntando: true }, [false, '', false]],
  ['preguntando y pensando', { pensoEn: 10_000, preguntando: true }, [false, 'Pensando…', false]],
]) {
  test(`${cual} se ve ${JSON.stringify(seVe)}`, () => {
    const { ocupado, etiqueta, sePuedeParar } = loQueSeVe({ ...QUIETO, ...estado }, 10_000);
    assert.deepEqual([ocupado, etiqueta, sePuedeParar], seVe);
  });
}

for (const [piezas, si] of [[[], false], [[{ kind: 'user' }], false], [[{ kind: 'result' }, { kind: 'auth' }], false], [[{ kind: 'user' }, { kind: 'text' }], true], [[{ kind: 'tool' }], true]]) {
  test(`con ${JSON.stringify(piezas)} ${si ? 'ya responde' : 'aún no responde'}`, () => assert.equal(yaResponde(piezas), si));
}
