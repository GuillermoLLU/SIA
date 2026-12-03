import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { rutaGuardarBorradorDeEscalar } from '../rutas.js';

test('guarda lo escrito y dice cuándo; la segunda vez lo cambia', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-29T10:00:00Z') });
  const borradores = borradoresEn(t);
  const url = await servirComo(t, rutaGuardarBorradorDeEscalar({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', status: 'RESOLVED' })]), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores }));
  assert.deepEqual(await pedir(`${url}/INC1/escalate/draft`, 'PUT', { dest: 'era' }), { status: 200, body: { at: '2026-10-29T10:00:00.000Z' } });
  t.mock.timers.tick(1000);
  assert.deepEqual(await pedir(`${url}/INC1/escalate/draft`, 'PUT', { mode: 'link', step: 2 }), { status: 200, body: { at: '2026-10-29T10:00:01.000Z' } });
  assert.deepEqual(borradores.prepare('SELECT user_id, issue_id, at, fields FROM escalate_drafts').all().map((fila) => ({ ...fila, fields: JSON.parse(fila.fields) })), [{ user_id: ANA.id, issue_id: 'INC1', at: '2026-10-29T10:00:01.000Z', fields: { mode: 'link', dest: '', destOther: '', linked: '', linkedOther: '', reason: '', jiraPriority: '', sent: '', mins: '', comment: '', step: 2 } }]);
});

for (const [caso, ruta, issues, cuerpo, borradores, respuesta] of [
  ['una que no es una issue', 'x', [], {}, true, { status: 404, body: { error: 'No existe.' } }],
  ['lo que no vale, aunque la issue no sea mía', 'INC1', [issue('INC1')], { mode: 'x' }, true, { status: 400, body: { error: 'El borrador no es válido.' } }],
  ['la de otra persona', 'INC1', [issue('INC1')], {}, true, { status: 403, body: { error: 'Solo puedes escalar tus incidencias.' } }],
  ['sin BBDD de borradores', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ' })], {}, false, { status: 503, body: { error: 'La BBDD local de borradores no está disponible.' } }],
]) {
  test(`${caso}: no se guarda`, async (t) => {
    const url = await servirComo(t, rutaGuardarBorradorDeEscalar({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores: borradores ? borradoresEn(t) : null }));
    assert.deepEqual(await pedir(`${url}/${ruta}/escalate/draft`, 'PUT', cuerpo), respuesta);
  });
}
