import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { E2E, ORDEN } from './constantes.js';

const lanzar = (...argumentos) => spawnSync(process.execPath, [ORDEN, ...argumentos], { encoding: 'utf8' });

test('imprime el SQL completo con la clave y las skills comunes', E2E, () => {
  const { status, stdout, stderr } = lanzar('OWNER-KEY-E2E');
  assert.deepEqual([status, stderr, stdout.includes('__SIA_OWNER_KEY__'), stdout.split('OWNER-KEY-E2E').length - 1], [0, '', false, 2]);
  assert.match(stdout, /values \(\$sia_sql\$knowledge-search\$sia_sql\$[\s\S]*notify pgrst, 'reload schema';\n$/);
});

test('con una clave que no vale no imprime nada, lo dice y falla', E2E, () => {
  const { status, stdout, stderr } = lanzar('con espacio');
  assert.deepEqual([status, stdout], [1, '']);
  assert.match(stderr, /^✗ la clave de dueño no vale/);
});
