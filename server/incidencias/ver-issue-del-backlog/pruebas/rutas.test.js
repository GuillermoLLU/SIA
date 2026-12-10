import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, LUIS, QUIEN } from '../../compartido/pruebas/constantes.js';
import { rutaVerIssueDelBacklog } from '../rutas.js';

test('una issue entera y quién la tiene en SIA', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: LUIS.id, user_name: LUIS.name, claimed_at: 'ayer' }] });
  const url = await servirComo(t, rutaVerIssueDelBacklog({ foto: fotoCon(t, [issue('INC1'), issue('INC2')]), platform }));
  const [cogida, libre] = [await pedir(`${url}/INC1`, 'GET'), await pedir(`${url}/INC2`, 'GET')];
  assert.deepEqual([cogida.status, cogida.body.issue.notes, cogida.body.claimedBy, libre.body.claimedBy], [200, 'No va', { id: LUIS.id, name: LUIS.name, at: 'ayer' }, null]);
  assert.deepEqual(platform.llamadas[0], ['jwt-de-ana', 'platform_issue_claims', undefined]);
});

for (const [caso, ruta, respuesta] of [['una que no es una issue', 'abc', { status: 404, body: { error: 'No existe.' } }], ['una que no está en la foto', 'INC9', { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }], ['una de un origen que no lleva', 'INC2', { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }]]) {
  test(`${caso} no se ve y no se busca en la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaVerIssueDelBacklog({ foto: fotoCon(t, [issue('INC1'), issue('INC2', { sisu: true })]), platform }), { ...QUIEN, user: { ...ANA, groups: ['SGA'] } });
    assert.deepEqual([await pedir(`${url}/${ruta}`, 'GET'), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no responde, lo dice', async (t) => {
  const url = await servirComo(t, rutaVerIssueDelBacklog({ foto: fotoCon(t, [issue('INC1')]), platform: plataformaFalsa({ platform_issue_claims: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })) }) }));
  assert.deepEqual(await pedir(`${url}/INC1`, 'GET'), { status: 503, body: { error: 'Sin conexión.' } });
});
