import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('lo que lleva escrito en Escalar queda en la BBDD local de este ordenador', E2E, async (t) => {
  const { pedir, token, casa } = await abrirConIncidencias(t, { issues: [issue('INC1')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  const { status, body } = await pedir('/issues/INC1/escalate/draft', { token, metodo: 'PUT', cuerpo: { dest: 'sisupac', reason: 'Timeouts 😀', step: 3 } });
  const db = new DatabaseSync(path.join(casa(), 'workspace', 'issues', 'borradores.sqlite'));
  t.after(() => db.close());
  const fila = db.prepare('SELECT at, fields FROM escalate_drafts').get();
  assert.deepEqual([status, fila.at, JSON.parse(fila.fields).reason, JSON.parse(fila.fields).step], [200, body.at, 'Timeouts 😀', 3]);
});
