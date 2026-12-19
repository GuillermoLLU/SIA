import { test } from 'node:test';
import assert from 'node:assert/strict';
import { notaNueva, problemaDeLaNota } from '../ayudantes.js';

for (const [cuerpo, problema] of [
  [{ body: 'x' }, null],
  [{ body: ` ${'😀'.repeat(4000)} `, visibility: 'public', tag: 'RESOLUCION' }, null],
  [{ body: 'x', visibility: 'internal', tag: '' }, null],
  [{ body: 'x', tag: 'SITUACION INICIAL' }, null],
  [{ body: 'x', tag: 'RECURRENCIA' }, null],
  [{ body: 'x', tag: 'MAJOR INCIDENT' }, null],
  [{ body: '😀'.repeat(4001) }, 'La nota necesita texto, hasta 4.000 caracteres.'],
  [{ body: '' }, 'Escribe la nota.'],
  [{ body: '  ' }, 'Escribe la nota.'],
  [{}, 'Escribe la nota.'],
  [{ body: 5 }, 'Escribe la nota.'],
  [{ body: 'x', visibility: 'secreta' }, 'Una nota es privada, interna o pública.'],
  [{ body: 'x', visibility: null }, 'Una nota es privada, interna o pública.'],
  [{ body: 'x', tag: 'analisis' }, 'Esa etiqueta no existe.'],
  [{ body: 'x', tag: 5 }, 'Esa etiqueta no existe.'],
]) {
  test(`anotar ${JSON.stringify(cuerpo).slice(0, 60)}: ${problema ?? 'vale'}`, () => assert.equal(problemaDeLaNota(cuerpo), problema));
}

test('lo que va a la base: el texto limpio, interna si no se dice y sin etiqueta si va vacía', () => assert.deepEqual([notaNueva({ body: ' a ' }), notaNueva({ body: 'b', visibility: 'public', tag: '' }), notaNueva({ body: 'c', visibility: 'private', tag: 'INF' })], [{ p_body: 'a', p_visibility: 'internal', p_tag: null }, { p_body: 'b', p_visibility: 'public', p_tag: null }, { p_body: 'c', p_visibility: 'private', p_tag: 'INF' }]));
