import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { rutaGuardarBorradorDeResolver } from '../rutas.js';

test('guarda lo escrito, la categoría de cierre, el motivo de no analizarla, la que propuso SIA y su porqué, el idioma y el paso, y dice cuándo; la segunda vez lo cambia', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-29T10:00:00Z') });
  const borradores = borradoresEn(t);
  const url = await servirComo(t, rutaGuardarBorradorDeResolver({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores }));
  assert.deepEqual(await pedir(`${url}/INC1/draft`, 'PUT', { note: 'n', what: 'w', how: 'h', prevent: 'p', category: 'NO ANALIZADA', unanalyzed: 'sin-logs', suggested: 'BBDD', why: 'Cae el DB2.', lang: 'en', step: 2 }), { status: 200, body: { at: '2026-10-29T10:00:00.000Z' } });
  assert.deepEqual({ ...borradores.prepare('SELECT category, unanalyzed, suggested, why FROM resolve_drafts').get() }, { category: 'NO ANALIZADA', unanalyzed: 'sin-logs', suggested: 'BBDD', why: 'Cae el DB2.' });
  t.mock.timers.tick(60_000);
  assert.deepEqual(await pedir(`${url}/INC1/draft`, 'PUT', { note: 'n2' }), { status: 200, body: { at: '2026-10-29T10:01:00.000Z' } });
  assert.deepEqual({ ...borradores.prepare('SELECT * FROM resolve_drafts').get() }, { user_id: ANA.id, issue_id: 'INC1', at: '2026-10-29T10:01:00.000Z', note: 'n2', what: '', how: '', prevent: '', lang: 'es', step: 1, category: '', unanalyzed: '', suggested: '', why: '' });
});

for (const [caso, ruta, issues, cuerpo, borradores, respuesta] of [
  ['una que no es una issue', 'x', [], {}, true, { status: 404, body: { error: 'No existe.' } }],
  ['lo que no vale, aunque la issue no sea mía', 'INC1', [issue('INC1')], { lang: 'fr' }, true, { status: 400, body: { error: 'Ese idioma no está.' } }],
  ['una categoría que no está en la lista', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ' })], { category: 'otra' }, true, { status: 400, body: { error: 'Esa categoría no está en la lista de este ticket.' } }],
  ['una categoría de petición en una incidencia', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', service: 'USER_SERVICE_RESTORATION' })], { category: 'USUARIOS' }, true, { status: 400, body: { error: 'Esa categoría no está en la lista de este ticket.' } }],
  ['una sugerida que no es de la lista de su ticket', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ' })], { suggested: 'USUARIOS' }, true, { status: 400, body: { error: 'Esa categoría no está en la lista de este ticket.' } }],
  ['un motivo que no está en la lista', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ' })], { unanalyzed: 'otro' }, true, { status: 400, body: { error: 'Ese motivo no está en la lista.' } }],
  ['una categoría que no vale, aunque la issue no sea mía', 'INC1', [issue('INC1')], { category: 'otra' }, true, { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
  ['la de otra persona', 'INC1', [issue('INC1')], {}, true, { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
  ['sin BBDD de borradores', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ' })], {}, false, { status: 503, body: { error: 'La BBDD local de borradores no está disponible.' } }],
]) {
  test(`${caso}: no se guarda`, async (t) => {
    const url = await servirComo(t, rutaGuardarBorradorDeResolver({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores: borradores ? borradoresEn(t) : null }));
    assert.deepEqual(await pedir(`${url}/${ruta}/draft`, 'PUT', cuerpo), respuesta);
  });
}
