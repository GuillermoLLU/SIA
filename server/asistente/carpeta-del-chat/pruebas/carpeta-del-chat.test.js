import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { conWorkspace, enlace, instrucciones } from './ayudantes.js';
import { BASE } from './constantes.js';

for (const [base, rincon] of [[BASE, 'p-1'], [null, 'sin-base']]) {
  test(`${base ? 'con' : 'sin'} base, su carpeta del modo con sus instrucciones y sus skills`, (t) => {
    const { raiz, skillsDe, carpetaDelChat } = conWorkspace(t);
    const carpeta = carpetaDelChat('auto', base);
    assert.equal(carpeta, path.join(raiz, rincon, 'modes', 'auto'));
    assert.equal(fs.readFileSync(instrucciones(carpeta), 'utf8'), 'modo auto con nuevo');
    assert.equal(fs.realpathSync(enlace(carpeta)), fs.realpathSync(skillsDe(base)));
  });
}

test('las instrucciones retocadas se quedan, con el nombre del servidor al día', (t) => {
  const { carpetaDelChat } = conWorkspace(t);
  const carpeta = carpetaDelChat('auto', BASE);
  fs.writeFileSync(instrucciones(carpeta), 'retocadas con viejo');
  carpetaDelChat('auto', BASE);
  assert.equal(fs.readFileSync(instrucciones(carpeta), 'utf8'), 'retocadas con nuevo');
});

test('si ya están al día no se vuelven a escribir', (t) => {
  const { carpetaDelChat } = conWorkspace(t);
  carpetaDelChat('auto', BASE);
  const { mock: escritura } = t.mock.method(fs, 'writeFileSync');
  carpetaDelChat('auto', BASE);
  assert.equal(escritura.callCount(), 0);
});

test('un enlace que ya lleva a sus skills se queda', (t) => {
  const { carpetaDelChat } = conWorkspace(t);
  const carpeta = carpetaDelChat('auto', BASE);
  const { ino } = fs.lstatSync(enlace(carpeta));
  carpetaDelChat('auto', BASE);
  assert.equal(fs.lstatSync(enlace(carpeta)).ino, ino);
});

for (const otras of ['otras', 'no-estan']) {
  test(`un enlace que lleva a ${otras === 'otras' ? 'otras' : 'unas que no están'} se cambia`, (t) => {
    const { raiz, skillsDe, carpetaDelChat } = conWorkspace(t);
    const carpeta = carpetaDelChat('auto', BASE);
    fs.mkdirSync(path.join(raiz, 'otras'));
    fs.unlinkSync(enlace(carpeta));
    fs.symlinkSync(path.join(raiz, otras), enlace(carpeta));
    carpetaDelChat('auto', BASE);
    assert.equal(fs.realpathSync(enlace(carpeta)), fs.realpathSync(skillsDe(BASE)));
  });
}

for (const [caso, ocupar, codigo] of [
  ['el sitio del enlace ocupado', (carpeta) => fs.mkdirSync(enlace(carpeta), { recursive: true }), 'EEXIST'],
  ['el modo ocupado por un fichero', (carpeta) => fs.mkdirSync(path.dirname(carpeta), { recursive: true }) && fs.writeFileSync(carpeta, ''), 'EEXIST'],
]) {
  test(`con ${caso} lo avisa y da la carpeta igual`, (t) => {
    const { raiz, carpetaDelChat } = conWorkspace(t);
    const { mock: aviso } = t.mock.method(console, 'error', () => {});
    const carpeta = path.join(raiz, 'p-1', 'modes', 'auto');
    ocupar(carpeta);
    assert.equal(carpetaDelChat('auto', BASE), carpeta);
    assert.deepEqual(aviso.calls.map(({ arguments: dicho }) => dicho), [[`[sia] no se pudo preparar la carpeta del chat: ${codigo}`]]);
  });
}
