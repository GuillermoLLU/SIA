import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { NOTA_NUEVA } from '../../compartido/pruebas/constantes.js';

test('una nota del método, privada, queda en la base y se sabe su id', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t);
  assert.deepEqual(await pedir('/issues/INC1/notes', { token, metodo: 'POST', cuerpo: { body: 'Llamar mañana', visibility: 'private', tag: 'CALLKO' } }), { status: 200, body: { id: NOTA_NUEVA } });
  assert.deepEqual(llamadas(), [{ funcion: 'platform_add_issue_note', argumentos: { p_issue: 'INC1', p_body: 'Llamar mañana', p_visibility: 'private', p_tag: 'CALLKO' } }]);
});

test('una nota de recurrencia o de mayor incidente se guarda con su etiqueta', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t);
  for (const tag of ['RECURRENCIA', 'MAJOR INCIDENT']) assert.deepEqual(await pedir('/issues/INC1/notes', { token, metodo: 'POST', cuerpo: { body: 'Ninguna abierta', tag } }), { status: 200, body: { id: NOTA_NUEVA } });
  assert.deepEqual(llamadas().map(({ argumentos }) => argumentos.p_tag), ['RECURRENCIA', 'MAJOR INCIDENT']);
});
