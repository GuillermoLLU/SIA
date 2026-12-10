import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes-carpetas.js';
import { crearQuitarOtrasBases } from '../quitar-otras-bases.js';
import { conBases } from './ayudantes.js';

for (const [base, quedan] of [[{ id: 'p-1' }, ['p-1']], [{ id: 'p-9' }, []], [null, []]]) {
  test(`con la base ${JSON.stringify(base)} quedan ${JSON.stringify(quedan)}`, (t) => {
    const bases = conBases(t, ['p-1', 'p-2', 'p-3']);
    crearQuitarOtrasBases(bases)(base);
    assert.deepEqual(fs.readdirSync(bases), quedan);
  });
}

test('sin la carpeta de las bases no hace nada', (t) => {
  const bases = path.join(carpetaTemporal(t), 'bases');
  crearQuitarOtrasBases(bases)(null);
  assert.equal(fs.existsSync(bases), false);
});

test('la que no se puede quitar lo avisa y sigue con las demás', (t) => {
  const bases = conBases(t, ['p-1', 'p-2']);
  const { mock: aviso } = t.mock.method(console, 'warn', () => {});
  t.mock.method(fs, 'rmSync', () => { throw Object.assign(new Error('ocupada'), { code: 'EBUSY' }); }, { times: 1 });
  crearQuitarOtrasBases(bases)(null);
  assert.deepEqual([fs.readdirSync(bases), aviso.calls.map(({ arguments: dicho }) => dicho)], [['p-1'], [['[sia] no se pudo quitar una base anterior: EBUSY']]]);
});
