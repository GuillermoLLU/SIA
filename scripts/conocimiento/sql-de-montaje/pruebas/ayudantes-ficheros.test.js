import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { skillsDe } from '../ayudantes-ficheros.js';

test('las skills de una carpeta, por nombre, con sus ficheros por ruta de Unix', (t) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-skills-'));
  t.after(() => fs.rmSync(carpeta, { recursive: true, force: true }));
  fs.mkdirSync(path.join(carpeta, 'b', 'phases'), { recursive: true });
  fs.mkdirSync(path.join(carpeta, 'a'));
  fs.writeFileSync(path.join(carpeta, 'suelto.md'), 'x');
  fs.writeFileSync(path.join(carpeta, 'b', 'phases', '01.md'), 'fase ñ');
  fs.writeFileSync(path.join(carpeta, 'b', 'SKILL.md'), 'ficha');
  assert.deepEqual(skillsDe(carpeta), [{ id: 'a', ficheros: [] }, { id: 'b', ficheros: [{ path: 'SKILL.md', content: 'ficha' }, { path: 'phases/01.md', content: 'fase ñ' }] }]);
});
