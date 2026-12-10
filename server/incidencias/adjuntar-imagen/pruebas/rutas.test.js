import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, PNG } from '../../compartido/pruebas/constantes.js';
import { rutaAdjuntarImagen } from '../rutas.js';
import { TEXTO } from './constantes.js';

test('añade la imagen al borrador con el número que le toca, que no se reutiliza', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-29T10:00:00Z') });
  const borradores = borradoresEn(t);
  borradores.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at, note) VALUES (?, 'INC1', 'ayer', 'escrito')").run(ANA.id);
  borradores.prepare("INSERT INTO resolve_draft_images (user_id, issue_id, n, name, data) VALUES (?, 'INC1', 3, 'vieja', CAST('x' AS BLOB))").run(ANA.id);
  const url = await servirComo(t, rutaAdjuntarImagen({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores }));
  assert.deepEqual(await pedir(`${url}/INC1/draft/file`, 'PUT', { name: 'captura.png', type: 'image/png', data: PNG }), { status: 200, body: { at: '2026-10-29T10:00:00.000Z', image: { n: 4, name: 'captura.png', type: 'image/png', size: 70 } } });
  assert.deepEqual([{ ...borradores.prepare('SELECT at, note FROM resolve_drafts').get() }, borradores.prepare('SELECT n FROM resolve_draft_images ORDER BY n').all().map(({ n }) => n)], [{ at: '2026-10-29T10:00:00.000Z', note: 'escrito' }, [3, 4]]);
});

test('sin borrador aún, lo empieza con la imagen 1', async (t) => {
  const borradores = borradoresEn(t);
  const url = await servirComo(t, rutaAdjuntarImagen({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores }));
  assert.equal((await pedir(`${url}/INC1/draft/file`, 'PUT', { name: 'a.png', type: 'image/png', data: PNG })).body.image.n, 1);
  assert.equal(borradores.prepare('SELECT COUNT(*) AS n FROM resolve_drafts').get().n, 1);
});

test('como mucho diez imágenes por resolución', async (t) => {
  const borradores = borradoresEn(t);
  const url = await servirComo(t, rutaAdjuntarImagen({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores }));
  for (let n = 1; n <= 9; n += 1) await pedir(`${url}/INC1/draft/file`, 'PUT', { name: `${n}.png`, type: 'image/png', data: PNG });
  assert.equal((await pedir(`${url}/INC1/draft/file`, 'PUT', { name: '10.png', type: 'image/png', data: PNG })).body.image.n, 10);
  assert.deepEqual(await pedir(`${url}/INC1/draft/file`, 'PUT', { name: '11.png', type: 'image/png', data: PNG }), { status: 400, body: { error: 'Como mucho 10 imágenes por resolución.' } });
});

for (const [caso, ruta, issues, cuerpo, borradores, respuesta] of [
  ['una que no es una issue', 'x', [], { name: 'a.png', type: 'image/png', data: PNG }, true, { status: 404, body: { error: 'No existe.' } }],
  ['lo que no es una imagen, aunque la issue no sea mía', 'INC1', [issue('INC1')], { name: 'a.pdf', type: 'application/pdf', data: PNG }, true, { status: 400, body: { error: 'Solo se adjuntan imágenes.' } }],
  ['un texto que dice ser una imagen', 'INC1', [issue('INC1')], { name: 'rota.png', type: 'image/png', data: TEXTO }, true, { status: 400, body: { error: 'Ese archivo no es una imagen.' } }],
  ['la de otra persona', 'INC1', [issue('INC1')], { name: 'a.png', type: 'image/png', data: PNG }, true, { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
  ['sin BBDD de borradores', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ' })], { name: 'a.png', type: 'image/png', data: PNG }, false, { status: 503, body: { error: 'La BBDD local de borradores no está disponible.' } }],
]) {
  test(`${caso}: no se adjunta`, async (t) => {
    const url = await servirComo(t, rutaAdjuntarImagen({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_claims: [] }), borradores: borradores ? borradoresEn(t) : null }));
    assert.deepEqual(await pedir(`${url}/${ruta}/draft/file`, 'PUT', cuerpo), respuesta);
  });
}
