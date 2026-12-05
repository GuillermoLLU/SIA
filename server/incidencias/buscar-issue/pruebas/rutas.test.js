import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaBuscarIssue } from '../rutas.js';
import { ISSUES_DE_BUSCAR } from './constantes.js';

test('por su número, sea de quien sea, con quién la tiene en SIA', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC000027680016', user_id: 'u-luis', user_name: 'Luis' }] });
  const url = await servirComo(t, rutaBuscarIssue({ foto: fotoCon(t, ISSUES_DE_BUSCAR), platform }));
  const { status, body } = await pedir(`${url}/?q=0016`, 'GET');
  assert.deepEqual([status, body.results.map(({ id, holder }) => [id, holder])], [200, [['INC000027680016', 'Luis']]]);
  assert.deepEqual([(await pedir(`${url}/?q=276`, 'GET')).body, (await pedir(url, 'GET')).body], [{ results: [] }, { results: [] }]);
  assert.deepEqual(platform.llamadas[0], ['jwt-de-ana', 'platform_issue_claims', undefined]);
});

test('si la base no responde, lo dice', async (t) => {
  const url = await servirComo(t, rutaBuscarIssue({ foto: fotoCon(t, []), platform: plataformaFalsa({ platform_issue_claims: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })) }) }));
  assert.deepEqual(await pedir(`${url}/?q=0016`, 'GET'), { status: 503, body: { error: 'Sin conexión.' } });
});
