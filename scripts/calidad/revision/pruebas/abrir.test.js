import { test } from 'node:test';
import assert from 'node:assert/strict';
import procesos from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { abrirRevision, revisarDesdeConsola } from '../abrir.js';
import { comprobarRevision, espiarArranque, libreOtraVez, nuevos, ocupar, pedir, puertoLibre, salidaDe, silenciar } from './ayudantes.js';
import { LENTA, REVISION_BUENA, USO } from './constantes.js';

test('abre SIA en un solo puerto: la web, la API y el socket por él, con las dos cuentas, sin cerrarse porque se acabe la entrada; al cerrar no deja nada', LENTA, async (t) => {
  const espia = espiarArranque(t, fs, procesos);
  silenciar(t);
  const puerto = await puertoLibre();
  const finesDeLaEntrada = process.stdin.listeners('end');
  const revision = await abrirRevision(puerto);
  assert.deepEqual(process.stdin.listeners('end'), finesDeLaEntrada);
  const marca = crypto.randomUUID();
  fs.writeFileSync(path.join(espia.carpetas[1], 'marca.txt'), marca);
  assert.equal((await pedir(`http://localhost:${puerto}/marca.txt`)).texto, marca);
  assert.equal(revision.url, `http://localhost:${puerto}/?ws=${puerto}&api=${puerto}`);
  assert.deepEqual(espia.carpetas.map((carpeta) => path.basename(carpeta).replace(/[^-]+$/, '')), ['sia-revision-', 'sia-revision-web-']);
  assert.equal(espia.bridges[0].stdout, null);
  assert.equal(espia.bridges[0].connected, true);
  assert.equal((await pedir(`http://localhost:${puerto}/`)).texto, fs.readFileSync(path.join(espia.carpetas[1], 'index.html'), 'utf8'));
  assert.deepEqual(await comprobarRevision(puerto, revision.cuentas), REVISION_BUENA);
  await revision.cerrar();
  await Promise.all(espia.bridges.map(salidaDe));
  assert.equal(await libreOtraVez(puerto), true);
  assert.equal(espia.carpetas.length, 2);
  assert.deepEqual(espia.carpetas.map((carpeta) => fs.existsSync(carpeta)), [false, false]);
  assert.equal(espia.bridges.length, 1);
});

test('con el puerto ocupado falla con el motivo y para el bridge y borra lo temporal', LENTA, async (t) => {
  const espia = espiarArranque(t, fs, procesos);
  silenciar(t);
  const puerto = await puertoLibre();
  await ocupar(t, puerto, 'localhost');
  await assert.rejects(abrirRevision(puerto), (error) => error.message.includes(String(puerto)));
  await Promise.all(espia.bridges.map(salidaDe));
  assert.equal(espia.bridges[0].killed, true);
  assert.deepEqual(espia.carpetas.map((carpeta) => fs.existsSync(carpeta)), [false, false]);
});

test('por la consola, sin un puerto válido dice el uso y devuelve 2 sin arrancar nada', async (t) => {
  const espia = espiarArranque(t, fs, procesos);
  const errores = t.mock.method(console, 'error', () => {});
  assert.equal(await revisarDesdeConsola(['node', 'revision.js', 'abc']), 2);
  assert.deepEqual(errores.mock.calls.map((llamada) => llamada.arguments), [[USO]]);
  assert.deepEqual(espia.bridges, []);
});

test('por la consola, con el puerto ocupado dice el motivo y devuelve 2', LENTA, async (t) => {
  const espia = espiarArranque(t, fs, procesos);
  silenciar(t);
  const errores = t.mock.method(console, 'error', () => {});
  const puerto = await puertoLibre();
  await ocupar(t, puerto, 'localhost');
  assert.equal(await revisarDesdeConsola(['node', 'revision.js', String(puerto)]), 2);
  await Promise.all(espia.bridges.map(salidaDe));
  assert.match(errores.mock.calls[0].arguments[0], new RegExp(String(puerto)));
});

test('por la consola, abre la revisión, anuncia la URL y las cuentas, atiende la entrada por si le piden salir, y una señal la cierra y sale con 0', LENTA, async (t) => {
  const espia = espiarArranque(t, fs, procesos);
  silenciar(t);
  const log = t.mock.method(console, 'log', () => {});
  t.mock.method(process.stdin, 'resume', () => process.stdin);
  const antes = { SIGTERM: process.listeners('SIGTERM'), SIGINT: process.listeners('SIGINT'), entrada: process.stdin.listeners('data') };
  const puerto = await puertoLibre();
  assert.equal(await revisarDesdeConsola(['node', 'revision.js', String(puerto)]), 0);
  const lectores = nuevos(antes.entrada, process.stdin.listeners('data'));
  t.after(() => lectores.forEach((lector) => process.stdin.off('data', lector)));
  assert.equal(lectores.length, 1);
  const anadidos = { SIGTERM: nuevos(antes.SIGTERM, process.listeners('SIGTERM')), SIGINT: nuevos(antes.SIGINT, process.listeners('SIGINT')) };
  t.after(() => Object.entries(anadidos).forEach(([senal, oyentes]) => oyentes.forEach((oyente) => process.off(senal, oyente))));
  const oyente = anadidos.SIGTERM.at(-1);
  const salida = t.mock.method(process, 'exit', () => {});
  const todas = log.mock.calls.map((llamada) => String(llamada.arguments[0]));
  const lineas = todas.slice(todas.findIndex((linea) => linea.startsWith('SIA de revisión')));
  assert.match(lineas[0], new RegExp(`en http://localhost:${puerto}/\\?ws=${puerto}&api=${puerto}$`));
  assert.match(lineas[1], /^ {2}elena@sia\.test · [\w-]{12}$/);
  assert.match(lineas[2], /^ {2}luis@sia\.test · [\w-]{12} \(contraseña por elegir\)$/);
  await oyente();
  await Promise.all(espia.bridges.map(salidaDe));
  assert.deepEqual(salida.mock.calls.map((llamada) => llamada.arguments), [[0]]);
  assert.equal(await libreOtraVez(puerto), true);
});
