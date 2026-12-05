import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pedir, servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { rutaSubirAdjunto } from '../rutas.js';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes-carpetas.js';
import { HOLA } from './constantes.js';

test('guarda el fichero con su nombre saneado y dice dónde', async (t) => {
  const carpeta = carpetaTemporal(t);
  const url = await servirConSesion(t, rutaSubirAdjunto(carpeta));
  const ruta = path.join(carpeta, '1-foto_1.png');
  assert.deepEqual(await pedir(url, 'POST', { name: 'foto 1.PNG', data: HOLA }), { status: 200, body: { ok: true, name: '1-foto_1.png', absPath: ruta } });
  assert.equal(fs.readFileSync(ruta, 'utf8'), 'hola ñ 😀');
});

test('el mismo fichero dos veces son dos adjuntos', async (t) => {
  const url = await servirConSesion(t, rutaSubirAdjunto(carpetaTemporal(t)));
  const subidos = await Promise.all([1, 2].map(() => pedir(url, 'POST', { name: 'a.txt', data: HOLA })));
  assert.deepEqual(subidos.map(({ body }) => body.name).sort(), ['1-a.txt', '2-a.txt']);
});

test('sin nombre ni extensión es un binario', async (t) => {
  const url = await servirConSesion(t, rutaSubirAdjunto(carpetaTemporal(t)));
  assert.equal((await pedir(url, 'POST', { data: HOLA })).body.name, '1-adjunto.bin');
});

for (const [caso, cuerpo, error] of [['vacío', { name: 'a.txt', data: '' }, 'El fichero está vacío.'], ['sin cuerpo', undefined, 'El fichero está vacío.'], ['con null', 'null', 'El fichero está vacío.'], ['roto', '{', 'Lo enviado no es JSON válido.']]) {
  test(`un envío ${caso} se rechaza y no guarda nada`, async (t) => {
    const carpeta = carpetaTemporal(t);
    const url = await servirConSesion(t, rutaSubirAdjunto(carpeta));
    assert.deepEqual(await pedir(url, 'POST', cuerpo), { status: 400, body: { error } });
    assert.deepEqual(fs.readdirSync(carpeta), []);
  });
}

test('si no se puede escribir, 500 sin detalles', async (t) => {
  t.mock.method(console, 'error', () => {});
  const url = await servirConSesion(t, rutaSubirAdjunto(path.join(carpetaTemporal(t), 'no-esta')));
  assert.deepEqual(await pedir(url, 'POST', { name: 'a.txt', data: HOLA }), { status: 500, body: { error: 'Error interno.' } });
});

test('no pisa un fichero que ya estuviera', async (t) => {
  t.mock.method(console, 'error', () => {});
  const carpeta = carpetaTemporal(t);
  fs.writeFileSync(path.join(carpeta, '1-a.txt'), 'de antes');
  const url = await servirConSesion(t, rutaSubirAdjunto(carpeta));
  assert.equal((await pedir(url, 'POST', { name: 'a.txt', data: HOLA })).status, 500);
  assert.equal(fs.readFileSync(path.join(carpeta, '1-a.txt'), 'utf8'), 'de antes');
});
