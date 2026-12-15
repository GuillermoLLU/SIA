import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirEquipo, conFotoDeRemedy, deLaBase, respuestaA } from './ayudantes-e2e.js';
import { GESTORA } from './constantes.js';

test('en Configuración → Equipo se ve el equipo, con la inicial del avatar entera aunque sea un emoji; «Roles» abre su pantalla y la flecha vuelve', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: GESTORA });
  await abrirEquipo(pagina);
  const yo = pagina.locator(`${conMarca('fila-de-persona')}[data-id="${GESTORA.id}"]`);
  await yo.waitFor();
  assert.equal(await yo.locator(conMarca('avatar-de-la-fila')).textContent(), 'G😀');
  await pagina.click('[data-act="roles"]');
  await pagina.waitForSelector('[data-new-role]:visible');
  await pagina.click(conMarca('volver-en-configuracion'));
  await pagina.waitForSelector('[data-roles-screen]', { state: 'hidden' });
  await yo.waitFor();
  assert.deepEqual(errores, []);
});

test('una persona se da de alta una sola vez aunque se pulse dos veces, se le quita el acceso y se borra tras escribir su email', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: GESTORA });
  await abrirEquipo(pagina);
  await pagina.click('[data-act="new"]');
  await pagina.fill('[data-new="name"]', 'Ana López');
  await pagina.fill('[data-new="email"]', 'ana@sia.test');
  await pagina.dblclick('[data-new-ok]');
  await pagina.waitForSelector('[data-copy-both]');
  assert.deepEqual((await deLaBase(pedir, 'ana@sia.test')).map(({ name }) => name), ['ANA LÓPEZ']);
  await pagina.click('[data-access]');
  await Promise.all([respuestaA(pagina, 'PUT'), pagina.click('[data-save]')]);
  assert.equal((await deLaBase(pedir, 'ana@sia.test'))[0].active, false);
  await pagina.click('[data-foot="delete"]');
  await pagina.fill('[data-foot-confirm]', ' ANA@sia.test ');
  await Promise.all([respuestaA(pagina, 'DELETE'), pagina.click('[data-foot-ok]')]);
  assert.deepEqual(await deLaBase(pedir, 'ana@sia.test'), []);
  assert.deepEqual(errores, []);
});

test('lo que el bridge no admite en el alta o en una contraseña nueva se dice en la pantalla, con su motivo, sin dar de alta a nadie', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: GESTORA });
  await abrirEquipo(pagina);
  await pagina.click('[data-act="new"]');
  for (const [nombre, email, clave, motivo] of [['', 'ana@sia.test', 'clave-1', 'El nombre necesita de 1 a 80 caracteres.'], ['x'.repeat(81), 'ana@sia.test', 'clave-1', 'El nombre necesita de 1 a 80 caracteres.'], ['Ana', 'ana.sia.test', 'clave-1', 'Email no válido.'], ['Ana', 'ana@sia.test', '   ', 'Escribe la contraseña.']]) {
    await pagina.fill('[data-new="name"]', nombre);
    await pagina.fill('[data-new="email"]', email);
    await pagina.fill('[data-new="pw"]', clave);
    await Promise.all([respuestaA(pagina, 'POST'), pagina.click('[data-new-ok]')]);
    await pagina.waitForFunction((esperado) => document.querySelector('[data-new-msg]').textContent === esperado, motivo);
    assert.equal(await pagina.inputValue('[data-new="name"]'), nombre.toUpperCase());
  }
  assert.deepEqual(await deLaBase(pedir, 'ana@sia.test'), []);
  assert.deepEqual(errores, []);
});

test('al dar de alta, el nombre se escribe en mayúsculas y dice si se vincula con las issues de Remedy de la foto', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: GESTORA, entorno: conFotoDeRemedy });
  await abrirEquipo(pagina);
  await pagina.click('[data-act="new"]');
  await pagina.locator('[data-new="name"]').pressSequentially('javier varela');
  await pagina.waitForSelector(`${conMarca('vinculo-con-remedy')}[data-tono="aviso"]`);
  await pagina.locator('[data-new="name"]').pressSequentially(' gonzalez');
  await pagina.waitForSelector(`${conMarca('vinculo-con-remedy')}[data-tono="ok"]`);
  assert.deepEqual([await pagina.inputValue('[data-new="name"]'), errores], ['JAVIER VARELA GONZALEZ', []]);
});
