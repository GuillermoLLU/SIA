import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirAdministracion, filasEnPantalla } from './ayudantes-e2e.js';
import { ADMINISTRADORA, BASE_E2E, SIN_NOMBRE, YA_EXISTE } from './constantes.js';

test('en Configuración → Administración se ven los proyectos de la base en uso; se crea uno con doble clic una sola vez, el mismo nombre otra vez o uno de más se rechazan con su motivo, y se borra tras confirmarlo', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: ADMINISTRADORA, base: BASE_E2E });
  await abrirAdministracion(pagina);
  assert.deepEqual(await filasEnPantalla(pagina), ['SGA1 entrada']);
  await pagina.fill('#project-name', '  Nuevo  ');
  await pagina.dblclick('#project-add');
  await pagina.getByText('Proyecto «Nuevo» creado').waitFor();
  assert.deepEqual((await pedir('/admin/projects')).map(({ name, entries }) => [name, entries]), [['Nuevo', 0], ['SGA', 1]]);
  await pagina.fill('#project-name', 'nuevo');
  await pagina.press('#project-name', 'Enter');
  await pagina.locator('#project-status', { hasText: YA_EXISTE }).waitFor();
  assert.equal((await pedir('/admin/projects')).length, 2);
  await pagina.fill('#project-name', 'x'.repeat(81));
  await pagina.click('#project-add');
  await pagina.locator('#project-status', { hasText: SIN_NOMBRE }).waitFor();
  assert.equal(await pagina.inputValue('#project-name'), 'x'.repeat(81));
  await pagina.click('#project-list li[data-name="SGA"] [data-remove]');
  await pagina.click('#dialog-actions .lab-btn.primary');
  await pagina.locator('#project-list li[data-name="SGA"]').waitFor({ state: 'detached' });
  assert.deepEqual(await filasEnPantalla(pagina), ['Nuevo0 entradas']);
  assert.deepEqual(errores, []);
});
