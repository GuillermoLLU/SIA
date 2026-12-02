import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { sesionGuardada } from '../sesion-guardada.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';

test('sin sesión guardada, el token está vacío y la cabecera lo manda vacío', (t) => {
  conDom(t);
  assert.equal(sesionGuardada.token(), '');
  assert.deepEqual(sesionGuardada.cabeceras(), { 'X-SIA-Auth': '' });
});

test('con «Mantener la sesión» el token va al almacén del equipo y sobrevive a la ventana', (t) => {
  const ventana = conDom(t);
  const token = randomUUID();
  sesionGuardada.guardar(token, true);
  assert.equal(ventana.localStorage.getItem('sia-auth'), token);
  assert.equal(ventana.sessionStorage.getItem('sia-auth'), null);
  assert.deepEqual(sesionGuardada.cabeceras(), { 'X-SIA-Auth': token });
});

test('sin «Mantener la sesión» el token va al almacén de la ventana', (t) => {
  const ventana = conDom(t);
  const token = randomUUID();
  sesionGuardada.guardar(token, false);
  assert.equal(ventana.sessionStorage.getItem('sia-auth'), token);
  assert.equal(ventana.localStorage.getItem('sia-auth'), null);
  assert.equal(sesionGuardada.token(), token);
});

test('guardar una sesión nueva olvida la anterior, esté donde esté', (t) => {
  const ventana = conDom(t);
  sesionGuardada.guardar(randomUUID(), true);
  const nuevo = randomUUID();
  sesionGuardada.guardar(nuevo, false);
  assert.equal(ventana.localStorage.getItem('sia-auth'), null);
  assert.equal(sesionGuardada.token(), nuevo);
  sesionGuardada.guardar(randomUUID(), true);
  assert.equal(ventana.sessionStorage.getItem('sia-auth'), null);
});

test('olvidar borra el token de los dos almacenes y deja lo demás', (t) => {
  const ventana = conDom(t);
  ventana.localStorage.setItem('sia-auth', randomUUID());
  ventana.sessionStorage.setItem('sia-auth', randomUUID());
  ventana.localStorage.setItem('sia-auth-email', 'elena@sia.test');
  sesionGuardada.olvidar();
  assert.equal(sesionGuardada.token(), '');
  assert.equal(ventana.sessionStorage.getItem('sia-auth'), null);
  assert.equal(ventana.localStorage.getItem('sia-auth-email'), 'elena@sia.test');
});
