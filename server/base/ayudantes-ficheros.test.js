import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ficherosDe } from './ayudantes-ficheros.js';

test('ficherosDe: los ficheros de una carpeta, por nombre y con rutas de Unix', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-skills-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'phases'));
  fs.writeFileSync(path.join(dir, 'SKILL.md'), 'a');
  fs.writeFileSync(path.join(dir, 'phases', '01.md'), 'b');
  assert.deepEqual(ficherosDe(dir), [{ path: 'SKILL.md', content: 'a' }, { path: 'phases/01.md', content: 'b' }]);
});
