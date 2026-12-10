import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes-carpetas.js';
import { crearClaveDeLosRepos } from '../clave-de-los-repos.js';
import { clavesEnBash } from './ayudantes.js';

test('bash le da la clave a lo que ejecuta, con lo que ya tuviera la persona', (t) => {
  const carpeta = path.join(carpetaTemporal(t), 'workspace');
  const suyo = path.join(carpetaTemporal(t), 'suyo.sh');
  fs.writeFileSync(suyo, 'DE_LA_PERSONA=suya\n');
  const { env } = crearClaveDeLosRepos({ carpeta, isWin: false })({ PATH: process.env.PATH, GH_TOKEN: 'clave', BASH_ENV: suyo });
  assert.equal(clavesEnBash(env), 'clave|clave|suya\n');
});

test('sin clave, bash no pone ninguna', (t) => {
  const { env } = crearClaveDeLosRepos({ carpeta: carpetaTemporal(t), isWin: false })({ PATH: process.env.PATH });
  assert.equal(clavesEnBash(env), '||\n');
});

test('en Windows no hay guion', (t) => {
  const carpeta = carpetaTemporal(t);
  assert.deepEqual(crearClaveDeLosRepos({ carpeta, isWin: true })({ GH_TOKEN: 'clave' }), { env: {}, args: [] });
  assert.deepEqual(fs.readdirSync(carpeta), []);
});

test('si el guion no se puede escribir lo avisa y la clave no llega', (t) => {
  const { mock: aviso } = t.mock.method(console, 'warn', () => {});
  const ocupada = path.join(carpetaTemporal(t), 'workspace');
  fs.writeFileSync(ocupada, '');
  assert.deepEqual(crearClaveDeLosRepos({ carpeta: ocupada, isWin: false })({ GH_TOKEN: 'clave' }), { env: {}, args: [] });
  assert.deepEqual(aviso.calls.map(({ arguments: dicho }) => dicho), [['[sia] no se pudo escribir .repo-env.sh: EEXIST']]);
});
