import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaVerPermisos } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, SIN_ADMINISTRACION_EN_LA_CLAVE } from '../../compartido/pruebas/constantes.js';

for (const perms of [ABRE_TODO, SIN_ADMINISTRACION_EN_LA_CLAVE, null]) {
  test(`da lo que abre en la base la clave de poder de quien llama: ${JSON.stringify(perms)}`, async (t) => {
    const url = await servirConContexto(t, rutaVerPermisos, { perms });
    assert.deepEqual(await pedir(`${url}/check`, 'GET'), { status: 200, body: { base: { perms } } });
  });
}
