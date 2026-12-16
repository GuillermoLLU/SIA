import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { rutaAbrirResolver } from '../rutas.js';
import { conBorrador, piezasDeAna } from './ayudantes.js';
import { CATEGORIAS, NOTAS_DE_TRABAJO } from './constantes.js';

test('al abrir Resolver: lo que hay en Remedy y lo que falta, las categorías de cierre y mi borrador con la suya y sus imágenes', async (t) => {
  const borradores = conBorrador(borradoresEn(t));
  const piezas = { foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: NOTAS_DE_TRABAJO })]), platform: plataformaFalsa({ platform_issue_notes: [], platform_issue_claims: [] }), borradores };
  const { status, body } = await pedir(`${await servirComo(t, rutaAbrirResolver(piezas))}/INC1/resolve`, 'GET');
  assert.deepEqual([status, body.check.missing, body.categories, body.draft], [200, [], CATEGORIAS, { at: 'ayer', note: 'n', what: 'w', how: 'h', prevent: 'p', category: 'usuarios', lang: 'en', step: 3, images: [{ n: 1, name: 'a.png', type: 'image/png', size: 3 }] }]);
});

test('sin borrador, o si no se puede leer, Resolver se abre sin él', async (t) => {
  const sinFilas = await servirComo(t, rutaAbrirResolver(piezasDeAna(t, borradoresEn(t))));
  const sinBBDD = await servirComo(t, rutaAbrirResolver(piezasDeAna(t, null)));
  assert.deepEqual([(await pedir(`${sinFilas}/INC1/resolve`, 'GET')).body.draft, (await pedir(`${sinBBDD}/INC1/resolve`, 'GET')).body.draft], [null, null]);
});

test('un borrador de antes del idioma, del paso y de la categoría va en español, en el paso 1 y sin categoría', async (t) => {
  const borradores = borradoresEn(t);
  borradores.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at, note) VALUES (?, 'INC1', 'antes', 'n')").run(ANA.id);
  assert.deepEqual((await pedir(`${await servirComo(t, rutaAbrirResolver(piezasDeAna(t, borradores)))}/INC1/resolve`, 'GET')).body.draft, { at: 'antes', note: 'n', what: null, how: null, prevent: null, category: '', lang: 'es', step: 1, images: [] });
});

for (const [caso, ruta, issues, respuesta] of [
  ['una que no es una issue', 'x', [], { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC1', [], { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['la de otra persona', 'INC1', [issue('INC1')], { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
  ['una ya resuelta', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', status: 'RESOLVED' })], { status: 409, body: { error: 'Esta incidencia ya está resuelta o cerrada.' } }],
]) {
  test(`${caso} no se abre`, async (t) => {
    const url = await servirComo(t, rutaAbrirResolver({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_notes: [], platform_issue_claims: [] }), borradores: null }));
    assert.deepEqual(await pedir(`${url}/${ruta}/resolve`, 'GET'), respuesta);
  });
}

test('al abrir Resolver, las notas del método guardadas en SIA cuentan como las de Remedy', async (t) => {
  const platform = plataformaFalsa({ platform_issue_notes: [{ tag: 'DIAGNOSTICO', body: 'Grupo de INC2', visibility: 'internal', author_name: 'Ana López', created_at: '2026-10-28T11:00:00.000Z' }, { tag: 'ANTECEDENTES', body: 'Sin antecedentes.', visibility: 'internal', author_name: 'Ana López', created_at: '2026-10-28T11:01:00.000Z' }], platform_issue_claims: [] });
  const url = await servirComo(t, rutaAbrirResolver({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform, borradores: null }));
  const { body } = await pedir(`${url}/INC1/resolve`, 'GET');
  assert.deepEqual([body.check.missing, body.check.draft.what], [['Situación inicial', 'Recurrencia', 'Análisis'], { value: 'Grupo de INC2', from: 'diagnóstico (28/10 12:00, Ana López)' }]);
});
