import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { SIN_SESION } from './constantes.js';

test('sin sesión, el aviso deja comprobarla y, cuando ya está, reenviar el mensaje una vez', E2E, async (t) => {
  const { pagina, errores, decir, dichos, sinCuenta, conCuenta, hasta } = await abrirChat(t);
  sinCuenta();
  await decir(SIN_SESION);
  await pagina.click(conMarca('comprobar-en-el-aviso'));
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  await pagina.keyboard.press('Escape');
  await pagina.locator(conMarca('dialogo')).waitFor({ state: 'hidden' });
  conCuenta();
  await pagina.click(conMarca('comprobar-en-el-aviso'));
  await pagina.dblclick(conMarca('reenviar-en-el-aviso'));
  await hasta(() => assert.deepEqual(dichos(), ['hola', JSON.stringify(SIN_SESION), JSON.stringify(SIN_SESION)]));
  assert.deepEqual(errores, []);
});

test('el aviso lleva a iniciar sesión en Proveedores IA', E2E, async (t) => {
  const { pagina, decir, sinCuenta } = await abrirChat(t);
  sinCuenta();
  await decir(SIN_SESION);
  await pagina.click(conMarca('entrar-en-el-aviso'));
  await pagina.locator(conMarca('estado-de-copilot')).waitFor();
});
