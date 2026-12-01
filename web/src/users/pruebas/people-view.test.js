import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../ui/pruebas/ayudantes-dom.js';
import { montarEquipo, pedidasDeEquipo } from './ayudantes.js';
import { REGLAS, ROLES } from './constantes.js';

test('Equipo monta su sección de roles una sola vez, en su hueco y con su aviso', async (t) => {
  const { raiz, roles, toast } = await montarEquipo(t);
  assert.equal(roles.montajes.length, 1);
  assert.equal(roles.montajes[0].host, raiz.querySelector('[data-roles-screen]'));
  assert.equal(roles.montajes[0].dependencias.toast, toast);
  assert.equal(raiz.querySelector('.pp-row:not(.hd)').textContent.includes('Gestora (tú)'), true);
});

test('«Roles» abre su sección con los roles y las reglas que cargó Equipo; volver la cierra y enseña la lista', async (t) => {
  const { raiz, roles, pantallas } = await montarEquipo(t);
  raiz.querySelector('[data-act="roles"]').click();
  assert.equal(roles.abiertas, 1);
  assert.equal(raiz.querySelector('[data-roles-screen]').hidden, false);
  assert.deepEqual(roles.montajes[0].dependencias.state(), { roles: ROLES, rules: REGLAS });
  assert.equal(pantallas.at(-1).parent, 'Equipo');
  pantallas.at(-1).back();
  assert.equal(roles.cerradas, 1);
  assert.equal(raiz.querySelector('[data-roles-screen]').hidden, true);
  assert.equal(pantallas.at(-1), null);
});

test('recargar desde la sección de roles vuelve a pedir Equipo al bridge y repinta los roles', async (t) => {
  const { raiz, llamadas, roles } = await montarEquipo(t);
  raiz.querySelector('[data-act="roles"]').click();
  assert.equal(pedidasDeEquipo(llamadas), 1);
  await roles.montajes[0].dependencias.reload();
  await asentar();
  assert.equal(pedidasDeEquipo(llamadas), 2);
  assert.equal(roles.repintadas, 1);
});
