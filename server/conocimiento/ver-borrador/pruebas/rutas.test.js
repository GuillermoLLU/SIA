import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { rutaVerBorrador } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { carpetaTemporal, ponerBorrador, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, BORRADOR, ID_MAL, IDS_DE_SKILL_EN_EL_LIMITE, IDS_DE_SKILL_NO_VALIDOS, NO_LABORATORIO, SOLO_LAB, SOLO_LECTURA } from '../../compartido/pruebas/constantes.js';
import { sistemaQueDesordena } from './ayudantes.js';
import { DESORDENADO, NO_ENCONTRADO, ORDENADO } from './constantes.js';

test('da el borrador con todos sus ficheros, con rutas de Unix y su contenido tal cual', async (t) => {
  const carpeta = carpetaTemporal(t);
  ponerBorrador(carpeta, 'faq', BORRADOR);
  ponerBorrador(carpeta, 'otra', [{ path: 'SKILL.md', content: 'otra' }]);
  const url = await servirConContexto(t, rutaVerBorrador(carpeta), { perms: SOLO_LAB });
  assert.deepEqual(await pedir(`${url}/faq`, 'GET'), { status: 200, body: { id: 'faq', files: BORRADOR } });
});

test('los ficheros salen por su nombre aunque el sistema de ficheros los dé en otro orden', async (t) => {
  const carpeta = carpetaTemporal(t);
  ponerBorrador(carpeta, 'faq', DESORDENADO);
  sistemaQueDesordena(t);
  const url = await servirConContexto(t, rutaVerBorrador(carpeta), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/faq`, 'GET'), { status: 200, body: { id: 'faq', files: ORDENADO } });
});

for (const id of IDS_DE_SKILL_EN_EL_LIMITE) {
  test(`un id en el límite vale: ${id}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    ponerBorrador(carpeta, decodeURIComponent(id), BORRADOR);
    const url = await servirConContexto(t, rutaVerBorrador(carpeta), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/${id}`, 'GET'), { status: 200, body: { id: decodeURIComponent(id), files: BORRADOR } });
  });
}

test('uno que no está, 404', async (t) => {
  const carpeta = carpetaTemporal(t);
  ponerBorrador(carpeta, 'faq', BORRADOR);
  const url = await servirConContexto(t, rutaVerBorrador(carpeta), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/otra`, 'GET'), { status: 404, body: { error: NO_ENCONTRADO } });
});

for (const id of IDS_DE_SKILL_NO_VALIDOS) {
  test(`un id que no vale, 400: ${id}`, async (t) => {
    const url = await servirConContexto(t, rutaVerBorrador(carpetaTemporal(t)), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/${id}`, 'GET'), { status: 400, body: { error: ID_MAL } });
  });
}

for (const perms of [SOLO_LECTURA, null]) {
  test(`sin el Laboratorio en la clave de poder, 403: ${JSON.stringify(perms)}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    ponerBorrador(carpeta, 'faq', BORRADOR);
    const url = await servirConContexto(t, rutaVerBorrador(carpeta), { perms });
    assert.deepEqual(await pedir(`${url}/faq`, 'GET'), { status: 403, body: { error: NO_LABORATORIO } });
  });
}

test('si no se puede leer, un error interno sin detalles', async (t) => {
  t.mock.method(console, 'error', () => {});
  const carpeta = carpetaTemporal(t);
  fs.writeFileSync(path.join(carpeta, 'faq'), 'no es una carpeta');
  const url = await servirConContexto(t, rutaVerBorrador(carpeta), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/faq`, 'GET'), { status: 500, body: { error: 'Error interno.' } });
});
