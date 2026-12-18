import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('lo que lleva escrito en Resolver, con la categoría de cierre de una petición, queda en la BBDD local de este ordenador', E2E, async (t) => {
  const { pedir, token, casa } = await abrirConIncidencias(t, { issues: [issue('INC1', { service: 'USER_SERVICE_REQUEST' })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  const { status, body } = await pedir('/issues/INC1/draft', { token, metodo: 'PUT', cuerpo: { note: 'Se relanza', what: 'Se paró', category: 'USUARIOS', lang: 'en', step: 3 } });
  const db = new DatabaseSync(path.join(casa(), 'workspace', 'issues', 'borradores.sqlite'));
  const guardado = { ...db.prepare('SELECT at, note, what, how, category, lang, step FROM resolve_drafts').get() };
  db.close();
  assert.deepEqual([status, guardado], [200, { at: body.at, note: 'Se relanza', what: 'Se paró', how: '', category: 'USUARIOS', lang: 'en', step: 3 }]);
});
