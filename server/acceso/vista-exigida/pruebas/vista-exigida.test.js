import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaPermitida } from '../vista-exigida.js';
import { partes } from './ayudantes.js';
import { CON_VISTA, SIN_VISTA, TODAS } from './constantes.js';

for (const [ruta, metodo, vista] of CON_VISTA) {
  test(`${metodo} ${ruta}: solo con la vista ${vista}`, () => {
    assert.equal(rutaPermitida({ views: [vista] }, partes(ruta), metodo), true);
    assert.equal(rutaPermitida({ views: TODAS.filter((otra) => otra !== vista) }, partes(ruta), metodo), false);
  });
}

for (const [ruta, metodo] of SIN_VISTA) {
  test(`${metodo} ${ruta}: basta la sesión, sin ninguna vista`, () => {
    assert.equal(rutaPermitida({ views: [] }, partes(ruta), metodo), true);
  });
}

test('las rutas que no piden vista también se abren sin usuario (las que no piden sesión)', () => {
  assert.equal(rutaPermitida(null, partes('/api/uploads/a.png'), 'GET'), true);
  assert.equal(rutaPermitida(undefined, partes('/api/version'), 'GET'), true);
});

for (const usuario of [null, undefined, {}, { views: 'links' }, { views: { links: true } }, { views: null }]) {
  test(`sin una lista de vistas, una ruta que pide vista se deniega: ${JSON.stringify(usuario)}`, () => {
    assert.equal(rutaPermitida(usuario, partes('/api/links'), 'GET'), false);
  });
}

test('basta con tener la vista entre otras', () => {
  assert.equal(rutaPermitida({ views: ['chat', 'links', 'metrics'] }, partes('/api/links'), 'GET'), true);
});
