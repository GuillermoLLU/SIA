import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('quien escribió una nota la corrige dentro de su plazo', E2E, async (t) => {
  const notas = [{ issue_id: 'INC1', id: 5, author_id: ANA.id, author_name: ANA.name, kind: 'note', body: 'ojo', created_at: new Date().toISOString(), edited_at: null }];
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { plataforma: { notas } });
  assert.deepEqual(await pedir('/issues/INC1/notes/5', { token, metodo: 'PUT', cuerpo: { body: 'Ojo: el centro llama a las 9.' } }), { status: 200, body: { ok: true } });
  assert.deepEqual(llamadas().at(-1), { funcion: 'platform_edit_issue_note', argumentos: { p_note: 5, p_body: 'Ojo: el centro llama a las 9.' } });
});
