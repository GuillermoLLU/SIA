import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { rutaBorrarBorrador } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { carpetaTemporal, ponerBorrador, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, BORRADOR, ID_MAL, IDS_DE_SKILL_EN_EL_LIMITE, IDS_DE_SKILL_NO_VALIDOS, NO_LABORATORIO, SOLO_LAB, SOLO_LECTURA } from '../../compartido/pruebas/constantes.js';

test('borra ese borrador entero y ninguno más', async (t) => {
  const carpeta = carpetaTemporal(t);
  ponerBorrador(carpeta, 'faq', BORRADOR);
  ponerBorrador(carpeta, 'otra', BORRADOR);
  const url = await servirConContexto(t, rutaBorrarBorrador(carpeta), { perms: SOLO_LAB });
  assert.deepEqual(await pedir(`${url}/faq`, 'DELETE'), { status: 200, body: { ok: true } });
  assert.deepEqual(fs.readdirSync(carpeta), ['otra']);
});

test('borrar uno que ya no está no falla: borrarlo dos veces deja lo mismo', async (t) => {
  const carpeta = carpetaTemporal(t);
  ponerBorrador(carpeta, 'otra', BORRADOR);
  const url = await servirConContexto(t, rutaBorrarBorrador(carpeta), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/faq`, 'DELETE'), { status: 200, body: { ok: true } });
  assert.deepEqual(fs.readdirSync(carpeta), ['otra']);
});

for (const id of IDS_DE_SKILL_EN_EL_LIMITE) {
  test(`un id en el límite vale: ${id}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    ponerBorrador(carpeta, decodeURIComponent(id), BORRADOR);
    const url = await servirConContexto(t, rutaBorrarBorrador(carpeta), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/${id}`, 'DELETE'), { status: 200, body: { ok: true } });
    assert.deepEqual(fs.readdirSync(carpeta), []);
  });
}

for (const id of IDS_DE_SKILL_NO_VALIDOS) {
  test(`un id que no vale, 400 y nada borrado: ${id}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    ponerBorrador(carpeta, 'faq', BORRADOR);
    const url = await servirConContexto(t, rutaBorrarBorrador(carpeta), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/${id}`, 'DELETE'), { status: 400, body: { error: ID_MAL } });
    assert.deepEqual(fs.readdirSync(carpeta), ['faq']);
  });
}

for (const perms of [SOLO_LECTURA, null]) {
  test(`sin el Laboratorio en la clave de poder, 403 y nada borrado: ${JSON.stringify(perms)}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    ponerBorrador(carpeta, 'faq', BORRADOR);
    const url = await servirConContexto(t, rutaBorrarBorrador(carpeta), { perms });
    assert.deepEqual(await pedir(`${url}/faq`, 'DELETE'), { status: 403, body: { error: NO_LABORATORIO } });
    assert.deepEqual(fs.readdirSync(carpeta), ['faq']);
  });
}

test('si no se puede borrar, un error interno sin detalles', async (t) => {
  t.mock.method(console, 'error', () => {});
  const fichero = path.join(carpetaTemporal(t), 'no-es-carpeta');
  fs.writeFileSync(fichero, 'x');
  const url = await servirConContexto(t, rutaBorrarBorrador(fichero), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/faq`, 'DELETE'), { status: 500, body: { error: 'Error interno.' } });
});
