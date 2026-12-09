import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, issue, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { rutaEscalarIssue } from '../rutas.js';
import { piezasCon } from './ayudantes.js';
import { ESCALADO, HASTA_EL_ANALISIS } from './constantes.js';

const MIA = { assignee: 'ANA LOPEZ', worklog: HASTA_EL_ANALISIS };

test('se escala y el borrador deja de hacer falta (el de otra persona, no)', async (t) => {
  const borradores = borradoresEn(t);
  borradores.prepare("INSERT INTO escalate_drafts (user_id, issue_id, at, fields) VALUES (?, 'INC1', 'ayer', '{}'), ('otra', 'INC1', 'ayer', '{}')").run(ANA.id);
  const url = await servirComo(t, rutaEscalarIssue(piezasCon([issue('INC1', MIA)], { borradores })));
  const r = await pedir(`${url}/INC1/escalate`, 'POST', ESCALADO);
  assert.deepEqual([r.status, r.body.ok, r.body.sent], [200, true, false]);
  assert.deepEqual(borradores.prepare('SELECT user_id FROM escalate_drafts').all().map(({ user_id }) => user_id), ['otra']);
});

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'x', ESCALADO, { status: 404, body: { error: 'No existe.' } }],
  ['un cuerpo que no es JSON', 'INC1', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}: no se escala`, async (t) => {
    const url = await servirComo(t, rutaEscalarIssue(piezasCon([issue('INC1', MIA)])));
    assert.deepEqual(await pedir(`${url}/${ruta}/escalate`, 'POST', cuerpo), respuesta);
  });
}
