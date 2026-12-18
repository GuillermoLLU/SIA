import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { rutaQuitarRelacion } from '../rutas.js';

const FOTO = [issue('INC1', { related: 'INC2 | INC3' }), issue('INC2'), issue('INC3')];
const MIAS = ['INC1', 'INC2'].map((id) => ({ issue_id: id, user_id: ANA.id, user_name: ANA.name }));
const nota = (id, texto) => ['platform_add_issue_note', { p_issue: id, p_body: texto, p_visibility: 'internal', p_tag: 'ACT' }];

test('desde la padre o desde la hija: deja las dos notas [ACT], da la familia como sigue en Remedy y la relación que falta quitar allí', async (t) => {
  for (const desdeLa of ['INC1', 'INC2']) {
    const platform = plataformaFalsa({ platform_issue_claims: MIAS });
    const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
    const { status, body } = await pedir(`${url}/${desdeLa}/links`, 'DELETE', { child: 'INC2' });
    assert.deepEqual([status, body.family.children.map(({ id }) => id), body.remedy], [200, ['INC2', 'INC3'], { parent: 'INC1', child: 'INC2' }]);
    assert.deepEqual(platform.llamadas.slice(1).map(([, funcion, argumentos]) => [funcion, argumentos]), [
      nota('INC2', 'Corrección: ya no es hija de INC1; se quita la relación de recurrencia.'),
      nota('INC1', 'Corrección: INC2 ya no es su hija; se quita la relación de recurrencia.'),
    ]);
  }
});

test('una issue que no es suya: no deja notas', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [] });
  const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual([await pedir(`${url}/INC1/links`, 'DELETE', { child: 'INC2' }), platform.llamadas.length], [{ status: 403, body: { error: 'Esa issue no es tuya.' } }, 1]);
});

test('una relación que no hay, o que no es de la issue que se trata, no se quita: lo dice sin llegar a la base', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
  const respuestas = [await pedir(`${url}/INC3/links`, 'DELETE', { child: 'INC2' }), await pedir(`${url}/INC2/links`, 'DELETE', { child: 'INC3' })];
  assert.deepEqual([respuestas, platform.llamadas], [[{ status: 404, body: { error: 'Esa relación no existe.' } }, { status: 404, body: { error: 'Esa relación no existe.' } }], []]);
});

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'abc', { child: 'INC2' }, { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC9', { child: 'INC2' }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['sin hija', 'INC1', {}, { status: 400, body: { error: 'Esa relación no existe.' } }],
  ['un cuerpo vacío', 'INC1', 'null', { status: 400, body: { error: 'Esa relación no existe.' } }],
  ['una hija que no es un código', 'INC1', { child: 'INC2; drop' }, { status: 400, body: { error: 'Esa relación no existe.' } }],
  ['una hija que no es texto', 'INC1', { child: 2 }, { status: 400, body: { error: 'Esa relación no existe.' } }],
  ['un cuerpo que no es JSON', 'INC1', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}: no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/links`, 'DELETE', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no la deja, dice por qué', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: MIAS, platform_add_issue_note: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })) });
  const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/links`, 'DELETE', { child: 'INC2' }), { status: 503, body: { error: 'Sin conexión.' } });
});
