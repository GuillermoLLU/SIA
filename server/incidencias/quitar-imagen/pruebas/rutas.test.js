import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaQuitarImagen } from '../rutas.js';
import { conDosImagenes } from './ayudantes.js';

test('quita la imagen del borrador y dice cuándo cambió', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-29T10:00:00Z') });
  const borradores = conDosImagenes(borradoresEn(t));
  const url = await servirComo(t, rutaQuitarImagen({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores }));
  assert.deepEqual(await pedir(`${url}/INC1/draft/file/1`, 'DELETE'), { status: 200, body: { at: '2026-10-29T10:00:00.000Z' } });
  assert.deepEqual([borradores.prepare('SELECT n FROM resolve_draft_images').all().map(({ n }) => n), borradores.prepare('SELECT at FROM resolve_drafts').get().at], [[2], '2026-10-29T10:00:00.000Z']);
});

test('quitar una que no hay no toca el borrador: dice su hora de antes, o nada si no hay borrador', async (t) => {
  const piezas = { foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' }), issue('INC2', { assignee: 'ANA LOPEZ' })]), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores: conDosImagenes(borradoresEn(t)) };
  const url = await servirComo(t, rutaQuitarImagen(piezas));
  assert.deepEqual([await pedir(`${url}/INC1/draft/file/9`, 'DELETE'), await pedir(`${url}/INC2/draft/file/1`, 'DELETE')], [{ status: 200, body: { at: 'ayer' } }, { status: 200, body: { at: null } }]);
});

for (const [caso, ruta, issues, borradores, respuesta] of [
  ['una que no es una issue', 'x/draft/file/1', [], true, { status: 404, body: { error: 'No existe.' } }],
  ['la imagen 0', 'INC1/draft/file/0', [issue('INC1', { assignee: 'ANA LOPEZ' })], true, { status: 404, body: { error: 'no encontrado' } }],
  ['la de una issue de otra persona', 'INC1/draft/file/1', [issue('INC1')], true, { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
  ['sin BBDD de borradores', 'INC1/draft/file/1', [issue('INC1', { assignee: 'ANA LOPEZ' })], false, { status: 503, body: { error: 'La BBDD local de borradores no está disponible.' } }],
]) {
  test(`${caso}: no se quita`, async (t) => {
    const url = await servirComo(t, rutaQuitarImagen({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores: borradores ? conDosImagenes(borradoresEn(t)) : null }));
    assert.deepEqual(await pedir(`${url}/${ruta}`, 'DELETE'), respuesta);
  });
}
