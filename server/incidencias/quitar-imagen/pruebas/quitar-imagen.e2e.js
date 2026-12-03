import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('quitar una imagen del borrador de Resolver la borra de la BBDD local', E2E, async (t) => {
  const { pedir, token, casa } = await abrirConIncidencias(t, { issues: [issue('INC1')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  await pedir('/issues/INC1/draft/file', { token, metodo: 'PUT', cuerpo: { name: 'a.png', type: 'image/png', data: Buffer.from('png').toString('base64') } });
  const { status, body } = await pedir('/issues/INC1/draft/file/1', { token, metodo: 'DELETE' });
  const db = new DatabaseSync(path.join(casa(), 'workspace', 'issues', 'borradores.sqlite'));
  t.after(() => db.close());
  assert.deepEqual([status, db.prepare('SELECT at FROM resolve_drafts').get().at, db.prepare('SELECT COUNT(*) AS n FROM resolve_draft_images').get().n], [200, body.at, 0]);
});
