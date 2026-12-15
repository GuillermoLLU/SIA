import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaBuscarRecurrencia } from '../rutas.js';

const FOTO = [issue('INC1', { module: 'EWMS' }), issue('INC2', { module: 'EWMS', related: 'INC3' }), issue('INC3', { module: 'EWMS' }), issue('INC4', { module: 'EWMS' })];

test('da las candidatas de los tres pasos con las relaciones y lo cogido de la base', async (t) => {
  const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [{ issue_id: 'INC2', user_name: 'Luis' }] });
  const url = await servirComo(t, rutaBuscarRecurrencia({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence`, 'GET');
  assert.deepEqual([status, body.parents.map(({ id, holder, children }) => [id, holder, children]), body.loose.map(({ id }) => id), body.history], [200, [['INC2', 'Luis', 1]], ['INC4'], []]);
  assert.deepEqual(platform.llamadas.map(([jwt, funcion]) => [jwt, funcion]), [['jwt-de-ana', 'platform_issue_links'], ['jwt-de-ana', 'platform_issue_claims']]);
});

for (const [caso, ruta, respuesta] of [['una que no es una issue', 'abc', { status: 404, body: { error: 'No existe.' } }], ['una que no está en la foto', 'INC9', { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }]]) {
  test(`${caso}: no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaBuscarRecurrencia({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/recurrence`, 'GET'), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no responde, lo dice', async (t) => {
  const url = await servirComo(t, rutaBuscarRecurrencia({ foto: fotoCon(t, FOTO), platform: plataformaFalsa({ platform_issue_links: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })), platform_issue_claims: [] }) }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence`, 'GET'), { status: 503, body: { error: 'Sin conexión.' } });
});
