import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { SIN_CUENTA, SIN_SESION } from './constantes.js';

test('si al comprobarla sigue sin sesión, lo dice', E2E, async (t) => {
  const { pagina, errores, decir, responder } = await abrirChat(t);
  responder(SIN_CUENTA);
  await decir(SIN_SESION);
  await pagina.click(conMarca('comprobar-en-el-aviso'));
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  assert.deepEqual(errores, []);
});

test('cuando ya la hay, el mensaje se reenvía una vez', E2E, async (t) => {
  const { pagina, decir, dichos, recibido, responder, hasta } = await abrirChat(t);
  responder(SIN_CUENTA);
  await decir(SIN_SESION);
  await hasta(() => assert.equal(recibido().filter(({ method }) => method === 'auth.getStatus').length, 2));
  responder({});
  await pagina.click(conMarca('comprobar-en-el-aviso'));
  await pagina.dblclick(conMarca('reenviar-en-el-aviso'));
  await hasta(() => assert.deepEqual(dichos(), ['hola', JSON.stringify(SIN_SESION), JSON.stringify(SIN_SESION)]));
});

test('el aviso lleva a iniciar sesión en Proveedores IA', E2E, async (t) => {
  const { pagina, decir, responder } = await abrirChat(t);
  responder(SIN_CUENTA);
  await decir(SIN_SESION);
  await pagina.click(conMarca('entrar-en-el-aviso'));
  await pagina.locator(conMarca('estado-de-copilot')).waitFor();
});
