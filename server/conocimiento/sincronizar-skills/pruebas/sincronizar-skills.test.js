import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { enDisco, montar, ponerCopia } from './ayudantes.js';
import { AHORA, BASE } from './constantes.js';

test('baja las comunes y las de sus proyectos encendidas, con el nombre vigente del MCP y solo las rutas seguras, y quita lo que hubiera', async (t) => {
  const { sincronizar, lineas, carpeta } = montar(t);
  ponerCopia(carpeta);
  await sincronizar(BASE);
  assert.deepEqual(enDisco(carpeta), [['comun/SKILL.md', 'usa SIA'], ['propia/phases/01.md', 'uno']]);
  assert.deepEqual(lineas, [['log', '[sia] skills de «Base SIA» sincronizadas: 2 skills, 2 ficheros']]);
});

test('apunta cuándo se bajaron', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: AHORA });
  const { sincronizar, ultimas } = montar(t);
  await sincronizar(BASE);
  assert.deepEqual([...ultimas], [['p-1', AHORA.getTime()]]);
});

test('sin base no hace nada', async (t) => {
  const { sincronizar, ultimas, lineas } = montar(t);
  await sincronizar(null);
  assert.deepEqual([ultimas.size, lineas], [0, []]);
});

test('sin skills encendidas en la base, lo dice, conserva la copia y lo da por hecho', async (t) => {
  const { sincronizar, ultimas, lineas, carpeta } = montar(t, { skills: [] });
  ponerCopia(carpeta);
  await sincronizar(BASE);
  assert.deepEqual(enDisco(carpeta), [['vieja/SKILL.md', 'vieja']]);
  assert.deepEqual([lineas, ultimas.has('p-1')], [[['warn', '[sia] sync Base SIA: 0 skills en la base — conservo la copia local']], true]);
});

test('una base sin el esquema al día no se usa: lo dice, conserva la copia y lo da por hecho', async (t) => {
  const { sincronizar, ultimas, lineas, carpeta } = montar(t, { sinEsquema: true });
  ponerCopia(carpeta);
  await sincronizar(BASE);
  assert.deepEqual(enDisco(carpeta), [['vieja/SKILL.md', 'vieja']]);
  assert.deepEqual([lineas, ultimas.has('p-1')], [[['warn', '[sia] «Base SIA» necesita el SQL del esquema nuevo: no se usa hasta entonces']], true]);
});

for (const tabla of ['skills', 'skill_files']) {
  test(`si la base no deja leer ${tabla}, lo dice, conserva la copia y lo volverá a intentar`, async (t) => {
    const { sincronizar, ultimas, lineas, carpeta } = montar(t, { fallos: [['GET', `${tabla}?`]] });
    ponerCopia(carpeta);
    await sincronizar(BASE);
    assert.deepEqual([enDisco(carpeta), ultimas.size, lineas.length, lineas[0][0]], [[['vieja/SKILL.md', 'vieja']], 0, 1, 'error']);
    assert.match(lineas[0][1], /^\[sia\] sync de skills de «Base SIA» falló \(sigo con la copia local\): .*la base no deja$/);
  });
}

test('si falla el disco al escribir, lo dice y lo volverá a intentar; la copia queda a medias', async (t) => {
  const { sincronizar, ultimas, lineas, carpeta } = montar(t);
  ponerCopia(carpeta);
  t.mock.method(fs, 'writeFileSync', () => { throw new Error('disco lleno'); });
  await sincronizar(BASE);
  assert.deepEqual([enDisco(carpeta), ultimas.size, lineas], [[], 0, [['error', '[sia] sync de skills de «Base SIA» falló (sigo con la copia local): disco lleno']]]);
});
