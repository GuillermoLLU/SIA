import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createConfigStore } from '../personal-store.js';
import { avisos, enDisco, ficheroDePrueba, permisos } from './ayudantes-almacen.js';
import { ANTIGUA, AVISO, MIGRADA, NO_OBJETOS, SESIONES, TOKEN_ANTIGUO } from './constantes-almacen.js';

test('sin fichero: se lee vacío y no se escribe nada al abrir', (t) => {
  const log = avisos(t);
  const fichero = ficheroDePrueba(t);
  assert.deepEqual(createConfigStore(fichero).read(), {});
  assert.equal(fs.existsSync(fichero), false);
  assert.equal(log.mock.callCount(), 0);
});

for (const contenido of NO_OBJETOS) {
  test(`un fichero que no es un objeto JSON se lee vacío, sin caerse ni reescribirlo: ${contenido}`, (t) => {
    const log = avisos(t);
    const fichero = ficheroDePrueba(t, contenido);
    assert.deepEqual(createConfigStore(fichero).read(), {});
    assert.equal(fs.readFileSync(fichero, 'utf8'), contenido);
    assert.equal(log.mock.callCount(), 0);
  });
}

test('un fichero vacío se lee vacío', (t) => {
  avisos(t);
  assert.deepEqual(createConfigStore(ficheroDePrueba(t, '')).read(), {});
});

test('escribir crea la carpeta y deja el fichero solo para su dueño (0600)', (t) => {
  const fichero = ficheroDePrueba(t);
  createConfigStore(fichero).write({ jira: { baseUrl: 'j' } });
  assert.deepEqual(enDisco(fichero), { jira: { baseUrl: 'j' } });
  assert.equal(permisos(fichero), 0o600);
});

test('un fichero que ya existía con permisos abiertos queda solo para su dueño al escribirlo', (t) => {
  const fichero = ficheroDePrueba(t, {});
  fs.chmodSync(fichero, 0o644);
  createConfigStore(fichero).patch({ jira: { baseUrl: 'j' } });
  assert.equal(permisos(fichero), 0o600);
});

test('cambiar una parte parte de lo que hay en el fichero y conserva el resto', (t) => {
  const fichero = ficheroDePrueba(t, { lock: { len: 4 }, jira: { baseUrl: 'a' } });
  const almacen = createConfigStore(fichero);
  fs.writeFileSync(fichero, JSON.stringify({ lock: { len: 4 }, jira: { baseUrl: 'a' }, sessions: [] }));
  almacen.patch({ jira: { baseUrl: 'b' } });
  assert.deepEqual(enDisco(fichero), { lock: { len: 4 }, jira: { baseUrl: 'b' }, sessions: [] });
});

test('al abrir, quita los usuarios locales de versiones antiguas, avisa una vez y deja las sesiones tal cual', (t) => {
  const log = avisos(t);
  const fichero = ficheroDePrueba(t, { users: [], sessions: SESIONES });
  createConfigStore(fichero);
  assert.deepEqual(enDisco(fichero), { sessions: SESIONES });
  assert.deepEqual(log.mock.calls.map((llamada) => llamada.arguments), [[AVISO]]);
});

test('al abrir, la clave de GitHub antigua pasa a ser la entrada «Principal», activa', (t) => {
  avisos(t);
  const fichero = ficheroDePrueba(t, { github: { token: TOKEN_ANTIGUO } });
  createConfigStore(fichero);
  assert.deepEqual(enDisco(fichero), { github: { keys: [{ id: 'gh1', name: 'Principal', token: TOKEN_ANTIGUO }], activeId: 'gh1' } });
});

test('al abrir, las dos migraciones a la vez', (t) => {
  avisos(t);
  const fichero = ficheroDePrueba(t, ANTIGUA);
  createConfigStore(fichero);
  assert.deepEqual(enDisco(fichero), MIGRADA);
});

for (const actual of [{ jira: {} }, { sessions: SESIONES }, { github: { keys: [], activeId: null } }, { github: { token: TOKEN_ANTIGUO, keys: [] } }, { github: null }]) {
  test(`al abrir, lo que ya está al día no se reescribe: ${JSON.stringify(actual).slice(0, 50)}`, (t) => {
    const log = avisos(t);
    const texto = JSON.stringify(actual);
    const fichero = ficheroDePrueba(t, texto);
    createConfigStore(fichero);
    assert.equal(fs.readFileSync(fichero, 'utf8'), texto);
    assert.equal(log.mock.callCount(), 0);
  });
}
