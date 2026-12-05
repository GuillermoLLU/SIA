import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { rutaListarBorradores } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { carpetaTemporal, ponerBorrador, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, BORRADOR, NO_LABORATORIO, SOLO_LAB, SOLO_LECTURA } from '../../compartido/pruebas/constantes.js';

test('da el id de cada borrador guardado, sin los ficheros sueltos ni lo que dejó un guardado cortado', async (t) => {
  const carpeta = carpetaTemporal(t);
  ponerBorrador(carpeta, 'faq', BORRADOR);
  ponerBorrador(carpeta, 'otra', BORRADOR);
  ponerBorrador(carpeta, '.faq', BORRADOR);
  fs.writeFileSync(path.join(carpeta, 'suelto.md'), 'x');
  const url = await servirConContexto(t, rutaListarBorradores(carpeta), { perms: SOLO_LAB });
  const { status, body } = await pedir(url, 'GET');
  assert.deepEqual([status, body.sort()], [200, ['faq', 'otra']]);
});

test('sin ningún borrador guardado todavía, la lista vacía', async (t) => {
  const url = await servirConContexto(t, rutaListarBorradores(path.join(carpetaTemporal(t), 'lab-drafts')), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(url, 'GET'), { status: 200, body: [] });
});

for (const perms of [SOLO_LECTURA, null]) {
  test(`sin el Laboratorio en la clave de poder, 403: ${JSON.stringify(perms)}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    ponerBorrador(carpeta, 'faq', BORRADOR);
    const url = await servirConContexto(t, rutaListarBorradores(carpeta), { perms });
    assert.deepEqual(await pedir(url, 'GET'), { status: 403, body: { error: NO_LABORATORIO } });
  });
}

test('si no se puede leer la carpeta, un error interno sin detalles', async (t) => {
  t.mock.method(console, 'error', () => {});
  const fichero = path.join(carpetaTemporal(t), 'no-es-carpeta');
  fs.writeFileSync(fichero, 'x');
  const url = await servirConContexto(t, rutaListarBorradores(fichero), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(url, 'GET'), { status: 500, body: { error: 'Error interno.' } });
});
