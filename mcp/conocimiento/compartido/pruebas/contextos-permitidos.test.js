import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearContextosPermitidos } from '../contextos-permitidos.js';
import { baseFalsa } from './ayudantes.js';

test('los contextos de los proyectos del chat', async () => {
  const { base } = baseFalsa();
  assert.deepEqual([...await crearContextosPermitidos({ base, proyectos: [7, 8] })()], [70, 80]);
});

test('sin ninguno, ninguno', async () => {
  const { base } = baseFalsa({ tablas: {} });
  assert.equal((await crearContextosPermitidos({ base, proyectos: [7] })()).size, 0);
});

test('se piden una sola vez', async () => {
  const { base, pedidas } = baseFalsa();
  const permitidos = crearContextosPermitidos({ base, proyectos: [7, 8] });
  await permitidos();
  await permitidos();
  assert.deepEqual(pedidas, [['GET contexts', '?select=id&project_id=in.(7,8)', undefined]]);
});

test('si la base no los da falla, y los vuelve a pedir', async () => {
  const { base, pedidas } = baseFalsa({ falla: 'GET contexts' });
  const permitidos = crearContextosPermitidos({ base, proyectos: [7] });
  await assert.rejects(permitidos(), { message: 'no deja' });
  await assert.rejects(permitidos(), { message: 'no deja' });
  assert.equal(pedidas.length, 2);
});
