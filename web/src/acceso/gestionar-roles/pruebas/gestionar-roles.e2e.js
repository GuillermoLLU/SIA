import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E, REGLA_DE_SERIE } from '../../compartido/pruebas/constantes.js';
import { abrirRoles, panelAbierto } from './ayudantes-e2e.js';
import { GESTOR, NOMBRE_LARGO } from './constantes.js';

test('en Equipo → Roles se crea un rol: un nombre de más se rechaza entero y con su motivo; con doble clic, se crea uno', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: GESTOR });
  await abrirRoles(pagina);
  await pagina.click('[data-new-role]');
  await panelAbierto(pagina);
  await pagina.fill('[data-rname]', NOMBRE_LARGO);
  await pagina.click('[data-role-save]');
  await pagina.locator('.pp-drawer [data-msg]', { hasText: 'Ponle al rol un nombre de 1 a 40 caracteres.' }).waitFor();
  assert.equal(await pagina.inputValue('[data-rname]'), NOMBRE_LARGO);
  await pagina.fill('[data-rname]', '  Soporte  ');
  await pagina.dblclick('[data-role-save]');
  await pagina.getByText('Rol creado').waitFor();
  await pagina.locator('.pp-rl', { hasText: 'Soporte' }).waitFor();
  assert.deepEqual((await pedir('/users/roles')).roles.map(({ name, views, rule_id: regla }) => ({ name, views, regla })), [{ name: 'Soporte', views: ['chat', 'links'], regla: REGLA_DE_SERIE.id }]);
  assert.deepEqual(errores, []);
});

test('un rol se edita con sus vistas y se borra tras confirmarlo en su fila; con doble clic, se borra una vez', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: GESTOR, preparar: (pedirAntes) => pedirAntes('/users/roles', { method: 'POST', body: { name: 'Soporte', views: ['chat'] } }) });
  await abrirRoles(pagina);
  await pagina.click('.pp-rl [data-edit]');
  await panelAbierto(pagina);
  await pagina.click('.pp-box[data-v="links"]');
  await pagina.click('[data-role-save]');
  await pagina.getByText('Rol guardado').waitFor();
  assert.deepEqual((await pedir('/users/roles')).roles.map(({ views }) => views), [['chat', 'links']]);
  const borrados = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'DELETE') borrados.push(peticion.url()); });
  await pagina.click('.pp-rl [data-del]');
  await pagina.dblclick('.pp-rl [data-del-yes]');
  await pagina.getByText('Rol borrado').waitFor();
  await pagina.waitForSelector('.pp-rl', { state: 'detached' });
  assert.deepEqual((await pedir('/users/roles')).roles, []);
  assert.equal(borrados.length, 1);
  assert.deepEqual(errores, []);
});
