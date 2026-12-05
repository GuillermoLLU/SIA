import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pedir, servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { rutaVerAdjunto } from '../rutas.js';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes-carpetas.js';
import { NO_ESTA } from './constantes.js';

for (const nombre of ['1-a.txt', `1234567-${'Z'.repeat(40)}.md`, '9-_-0.c9']) {
  test(`da el adjunto ${nombre.slice(0, 20)} con su tipo, sin dejarle ejecutar nada`, async (t) => {
    const carpeta = carpetaTemporal(t);
    fs.writeFileSync(path.join(carpeta, nombre), 'hola ñ 😀');
    const url = await servirConSesion(t, rutaVerAdjunto(carpeta));
    const respuesta = await fetch(`${url}/${nombre}`);
    assert.deepEqual([respuesta.status, await respuesta.text()], [200, 'hola ñ 😀']);
    assert.deepEqual(['x-content-type-options', 'content-security-policy'].map((cabecera) => respuesta.headers.get(cabecera)), ['nosniff', "script-src 'none'"]);
  });
}

test('el tipo sale de la extensión', async (t) => {
  const carpeta = carpetaTemporal(t);
  fs.writeFileSync(path.join(carpeta, '1-a.png'), 'png');
  const url = await servirConSesion(t, rutaVerAdjunto(carpeta));
  assert.equal((await fetch(`${url}/1-a.png`)).headers.get('content-type'), 'image/png');
});

for (const nombre of ['', '2-a.txt', 'a.txt', '1-.txt', '1-a', '1-a.', '1-a.TXT', 'x1-a.txt', '1-a.txt/', '1-a b.txt', `1-${'a'.repeat(41)}.txt`, '1-ñ.txt', '..%2F1-a.txt', '%2e%2e%2f1-a.txt', '%E0%A4%A', '1-a.txt%0A']) {
  test(`${JSON.stringify(nombre.slice(0, 20))} (${nombre.length}) no es un adjunto que esté`, async (t) => {
    const carpeta = carpetaTemporal(t);
    for (const fichero of ['a.txt', '1-.txt', '1-a', '1-a.', '1-a b.txt', `1-${'a'.repeat(41)}.txt`]) fs.writeFileSync(path.join(carpeta, fichero), 'x');
    const url = await servirConSesion(t, rutaVerAdjunto(carpeta));
    assert.deepEqual(await pedir(`${url}/${nombre}`, 'GET'), { status: 404, body: NO_ESTA });
  });
}

test('si no se puede leer, 500 sin detalles', async (t) => {
  t.mock.method(console, 'error', () => {});
  const carpeta = carpetaTemporal(t);
  fs.mkdirSync(path.join(carpeta, '1-a.txt'));
  const url = await servirConSesion(t, rutaVerAdjunto(carpeta));
  assert.deepEqual(await pedir(`${url}/1-a.txt`, 'GET'), { status: 500, body: { error: 'Error interno.' } });
});
