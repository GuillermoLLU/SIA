import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { enRemedyFalso, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaAnotarIssue } from '../rutas.js';

const piezasDe = (t, platform, clave = null) => {
  const foto = fotoCon(t, [issue('INC1')]);
  const { remedy, enRemedy } = enRemedyFalso(foto, clave);
  return { remedy, piezas: { foto, platform, enRemedy } };
};

test('añade la nota en la base y da su id; interna y sin etiqueta si no se dice; sin Remedy, solo en SIA', async (t) => {
  const platform = plataformaFalsa({ platform_add_issue_note: 9 });
  const url = await servirComo(t, rutaAnotarIssue(piezasDe(t, platform).piezas));
  assert.deepEqual([await pedir(`${url}/INC1/notes`, 'POST', { body: '  Revisado.  ' }), await pedir(`${url}/INC1/notes`, 'POST', { body: 'Llamar', visibility: 'private', tag: 'CALLKO' })], [{ status: 200, body: { id: 9, remedy: false } }, { status: 200, body: { id: 9, remedy: false } }]);
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC1', p_body: 'Revisado.', p_visibility: 'internal', p_tag: null }], ['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC1', p_body: 'Llamar', p_visibility: 'private', p_tag: 'CALLKO' }]]);
});

test('con Remedy, la situación inicial se escribe en Remedy y pasa la issue a En curso', async (t) => {
  const { remedy, piezas } = piezasDe(t, plataformaFalsa({ platform_add_issue_note: 9 }), 'http://remedy · ana');
  const url = await servirComo(t, rutaAnotarIssue(piezas));
  assert.deepEqual(await pedir(`${url}/INC1/notes`, 'POST', { body: 'No imprime', tag: 'SITUACION INICIAL' }), { status: 200, body: { id: 9, remedy: true, started: true } });
  assert.deepEqual(remedy.escritas.map(([como, , valores]) => [como, valores]), [
    ['addWorklog', { 'Detailed Description': '[SITUACION INICIAL] No imprime', 'View Access': 'Internal' }],
    ['updateIncident', { Assignee: 'Ana López' }],
    ['updateIncident', { Status: 'In Progress' }],
  ]);
});

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'INC', { body: 'x' }, { status: 404, body: { error: 'No existe.' } }],
  ['una nota en blanco', 'INC1', { body: '  ' }, { status: 400, body: { error: 'Escribe la nota.' } }],
  ['una nota de las que deja SIA', 'INC1', { body: '[RESOLUCION] Hecho' }, { status: 400, body: { error: 'La nota de resolución la deja Resolver, al resolverla.' } }],
  ['un cuerpo vacío', 'INC1', 'null', { status: 400, body: { error: 'Escribe la nota.' } }],
  ['un cuerpo que no es JSON', 'INC1', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}, no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaAnotarIssue(piezasDe(t, platform).piezas));
    assert.deepEqual([await pedir(`${url}/${ruta}/notes`, 'POST', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no la deja, dice por qué', async (t) => {
  const url = await servirComo(t, rutaAnotarIssue(piezasDe(t, plataformaFalsa({ platform_add_issue_note: () => Promise.reject(Object.assign(new Error('Sin la vista Issues.'), { status: 403 })) })).piezas));
  assert.deepEqual(await pedir(`${url}/INC1/notes`, 'POST', { body: 'x' }), { status: 403, body: { error: 'Sin la vista Issues.' } });
});
