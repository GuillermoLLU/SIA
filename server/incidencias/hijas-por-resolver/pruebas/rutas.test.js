import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaHijasPorResolver } from '../rutas.js';
import { COGIDAS, ENLACES, ISSUES } from './constantes.js';

test('de una padre mía, las hijas que me quedan por resolver y las que se saltan, con los enlaces y lo cogido de quien llama', async (t) => {
  const platform = plataformaFalsa({ platform_issue_links: ENLACES, platform_issue_claims: COGIDAS });
  const url = await servirComo(t, rutaHijasPorResolver({ foto: fotoCon(t, ISSUES), platform }));
  assert.deepEqual([await pedir(`${url}/INC1/children`, 'GET'), platform.llamadas.map(([jwt, funcion]) => [jwt, funcion])], [
    { status: 200, body: { children: ['INC3', 'INC4', 'INC2', 'INC8'], skipped: ['INC5', 'INC6', 'INC7'] } },
    [['jwt-de-ana', 'platform_issue_claims'], ['jwt-de-ana', 'platform_issue_links'], ['jwt-de-ana', 'platform_issue_claims']],
  ]);
});

for (const [caso, ruta, issues, respuesta] of [
  ['una que no es una issue', 'x', [], { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC1', [], { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['la de otra persona', 'INC1', [issue('INC1')], { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
]) {
  test(`${caso}: no dice sus hijas`, async (t) => {
    const url = await servirComo(t, rutaHijasPorResolver({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [] }) }));
    assert.deepEqual(await pedir(`${url}/${ruta}/children`, 'GET'), respuesta);
  });
}
