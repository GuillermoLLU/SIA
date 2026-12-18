import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, DEL_EQUIPO } from '../../compartido/pruebas/constantes.js';
import { rutaAbrirResolver } from '../rutas.js';
import { conBorrador, piezasDeAna } from './ayudantes.js';
import { CATEGORIAS, MOTIVOS, NOTAS_DE_TRABAJO, PRODUCTO } from './constantes.js';

test('al abrir Resolver: lo que hay en Remedy y lo que falta, las categorías de cierre de su tipo, los motivos de no analizarla, su categorización de producto y mi borrador con su categoría, su motivo y sus imágenes', async (t) => {
  const borradores = conBorrador(borradoresEn(t));
  const piezas = { foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: NOTAS_DE_TRABAJO, service: 'USER_SERVICE_RESTORATION', product: PRODUCTO })]), platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [] }), borradores };
  const { status, body } = await pedir(`${await servirComo(t, rutaAbrirResolver(piezas))}/INC1/resolve`, 'GET');
  assert.deepEqual([status, body.check.missing, body.categories, body.reasons, body.product, body.draft], [200, [], CATEGORIAS, MOTIVOS, PRODUCTO, { at: 'ayer', note: 'n', what: 'w', how: 'h', prevent: 'p', category: 'NO ANALIZADA', unanalyzed: 'sin-trazas', suggested: 'BBDD', why: 'Cae el DB2.', lang: 'en', step: 3, images: [{ n: 1, name: 'a.png', type: 'image/png', size: 3 }] }]);
});

test('sin borrador, o si no se puede leer, Resolver se abre sin él', async (t) => {
  const sinFilas = await servirComo(t, rutaAbrirResolver(piezasDeAna(t, borradoresEn(t))));
  const sinBBDD = await servirComo(t, rutaAbrirResolver(piezasDeAna(t, null)));
  assert.deepEqual([(await pedir(`${sinFilas}/INC1/resolve`, 'GET')).body.draft, (await pedir(`${sinBBDD}/INC1/resolve`, 'GET')).body.draft], [null, null]);
});

test('un borrador de antes del idioma, del paso y de la categoría va en español, en el paso 1 y sin categoría', async (t) => {
  const borradores = borradoresEn(t);
  borradores.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at, note) VALUES (?, 'INC1', 'antes', 'n')").run(ANA.id);
  assert.deepEqual((await pedir(`${await servirComo(t, rutaAbrirResolver(piezasDeAna(t, borradores)))}/INC1/resolve`, 'GET')).body.draft, { at: 'antes', note: 'n', what: null, how: null, prevent: null, category: '', unanalyzed: '', suggested: '', why: '', lang: 'es', step: 1, images: [] });
});

for (const [caso, ruta, issues, respuesta] of [
  ['una que no es una issue', 'x', [], { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC1', [], { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['la de otra persona', 'INC1', [issue('INC1')], { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
  ['una ya resuelta', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', status: 'RESOLVED' })], { status: 409, body: { error: 'Esta incidencia ya está resuelta o cerrada.' } }],
]) {
  test(`${caso} no se abre`, async (t) => {
    const url = await servirComo(t, rutaAbrirResolver({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [] }), borradores: null }));
    assert.deepEqual(await pedir(`${url}/${ruta}/resolve`, 'GET'), respuesta);
  });
}

test('las notas del equipo de la issue cuentan para el método', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO'].map((tag) => ({ ...DEL_EQUIPO, tag })) });
  const url = await servirComo(t, rutaAbrirResolver({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform, borradores: null }));
  const { status, body } = await pedir(`${url}/INC1/resolve`, 'GET');
  assert.deepEqual([status, body.check.missing, platform.llamadas.at(-1).slice(1)], [200, [], ['platform_issue_notes', { p_issue: 'INC1' }]]);
});

test('a una petición, las categorías de petición; una categoría o una sugerida guardadas que no son de su lista se descartan', async (t) => {
  const borradores = conBorrador(borradoresEn(t));
  const url = await servirComo(t, rutaAbrirResolver({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', service: 'USER_SERVICE_REQUEST' })]), platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [] }), borradores }));
  const { body } = await pedir(`${url}/INC1/resolve`, 'GET');
  assert.deepEqual([body.categories.map(({ id }) => id), body.draft.category, body.draft.suggested, body.draft.unanalyzed], [['CANCEL Y CIERRES', 'CONSULTA GENERICA', 'MAESTROS', 'OTRAS SOLICITUDES', 'POS. ALMACENAMIENTO', 'SOPORTE FUNCIONAL', 'TAREA PROGRAMADA', 'USUARIOS'], '', '', 'sin-trazas']);
});
