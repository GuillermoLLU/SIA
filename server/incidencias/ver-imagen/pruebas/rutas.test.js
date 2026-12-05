import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { conImagen } from './ayudantes.js';
import { rutaVerImagen } from '../rutas.js';

test('la imagen n del borrador, para verla al retomarlo', async (t) => {
  const url = await servirComo(t, rutaVerImagen({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores: conImagen(borradoresEn(t)) }));
  assert.deepEqual(await pedir(`${url}/INC1/draft/file/2`, 'GET'), { status: 200, body: { name: 'a.png', type: 'image/png', data: Buffer.from('png').toString('base64') } });
});

for (const [caso, ruta, issues, borradores, respuesta] of [
  ['una que no es una issue', 'x/draft/file/2', [], true, { status: 404, body: { error: 'No existe.' } }],
  ['la imagen 0', 'INC1/draft/file/0', [issue('INC1', { assignee: 'ANA LOPEZ' })], true, { status: 404, body: { error: 'no encontrado' } }],
  ['una imagen que no hay', 'INC1/draft/file/3', [issue('INC1', { assignee: 'ANA LOPEZ' })], true, { status: 404, body: { error: 'No existe.' } }],
  ['la imagen de otra persona', 'INC2/draft/file/2', [issue('INC2', { assignee: 'ANA LOPEZ' })], true, { status: 404, body: { error: 'No existe.' } }],
  ['sin BBDD de borradores', 'INC1/draft/file/2', [issue('INC1', { assignee: 'ANA LOPEZ' })], false, { status: 404, body: { error: 'No existe.' } }],
  ['la de una issue de otra persona', 'INC1/draft/file/2', [issue('INC1')], true, { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
]) {
  test(`${caso}: no se ve`, async (t) => {
    const url = await servirComo(t, rutaVerImagen({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores: borradores ? conImagen(borradoresEn(t)) : null }));
    assert.deepEqual(await pedir(`${url}/${ruta}`, 'GET'), respuesta);
  });
}
