import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cabeceraDe, versionDe } from '../ayudantes.js';

test('la cabecera: en las cajas, «Configuración» sin flecha; en una sección, con flecha a las cajas', () => {
  assert.deepEqual([cabeceraDe({ seccion: null, nombre: '', lateral: false, completa: null }), cabeceraDe({ seccion: 'equipo', nombre: 'Equipo', lateral: false, completa: null })],
    [{ titulo: 'Configuración', volver: false }, { titulo: 'Configuración', volver: true }]);
});

test('en una pantalla a todo el ancho, el nombre de la sección de la que viene; con el formulario de un enlace, la sección de debajo', () => {
  assert.deepEqual([cabeceraDe({ seccion: 'equipo', nombre: 'Equipo', lateral: false, completa: { padre: 'Equipo' } }), cabeceraDe({ seccion: 'seguridad', nombre: 'Seguridad', lateral: true, completa: null }), cabeceraDe({ seccion: null, nombre: '', lateral: true, completa: null })],
    [{ titulo: 'Equipo', volver: true }, { titulo: 'Seguridad', volver: true }, { titulo: 'Configuración', volver: true }]);
});

test('la versión de SIA; sin ella, solo SIA', () => {
  assert.deepEqual([versionDe({ version: '3.2.1' }), versionDe({}), versionDe({ version: '' })], ['SIA v3.2.1', 'SIA', 'SIA']);
});
