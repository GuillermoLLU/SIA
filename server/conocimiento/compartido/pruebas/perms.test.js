import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanPerms, permsFromRow } from '../perms.js';

for (const [perms, limpios] of [
  [{ lab: 1, admin: 'yes', hack: true }, { lab: true, admin: true, links: false }],
  [{ links: true, lab: 0, admin: '' }, { lab: false, admin: false, links: true }],
  [{}, { lab: false, admin: false, links: false }],
  [null, { lab: false, admin: false, links: false }],
]) {
  test(`solo los permisos conocidos, como sí o no: ${JSON.stringify(perms)}`, () => {
    assert.deepEqual(cleanPerms(perms), limpios);
  });
}

for (const [fila, permisos] of [
  [{ name: 'Owner', owner: true, perms: {} }, { name: 'Owner', owner: true, lab: true, admin: true, links: true }],
  [{ name: 'Edi', owner: false, perms: { links: true, invite: true } }, { name: 'Edi', owner: false, lab: false, admin: false, links: true }],
  [{}, { name: '', owner: false, lab: false, admin: false, links: false }],
  [{ name: 7, owner: 1 }, { name: '7', owner: true, lab: true, admin: true, links: true }],
]) {
  test(`lo que abre una clave: ${JSON.stringify(fila)}`, () => {
    assert.deepEqual(permsFromRow(fila), permisos);
  });
}

for (const fila of [null, undefined, 'x', 5]) {
  test(`lo que no es una fila no abre nada: ${JSON.stringify(fila)}`, () => {
    assert.equal(permsFromRow(fila), null);
  });
}
