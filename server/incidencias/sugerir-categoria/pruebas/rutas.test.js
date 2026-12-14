import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaSugerirCategoria } from '../rutas.js';
import { CON_DIAGNOSTICO } from './constantes.js';

const servirCon = async (t, issues, preguntar) => servirComo(t, rutaSugerirCategoria({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [] }), preguntar }));

test('propone la categoría de una issue mía y abierta, y aunque se pida dos veces a la vez, pregunta una sola', async (t) => {
  let preguntas = 0;
  let contestar;
  const url = await servirCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: CON_DIAGNOSTICO })], () => {
    preguntas += 1;
    return new Promise((listo) => { contestar = listo; });
  });
  const pedidas = [pedir(`${url}/INC1/resolve/suggestion`, 'GET'), pedir(`${url}/INC1/resolve/suggestion`, 'GET')];
  while (!contestar) await new Promise((listo) => setImmediate(listo));
  contestar('BBDD\nCae el DB2.');
  assert.deepEqual(await Promise.all(pedidas), [{ status: 200, body: { category: 'BBDD', reason: 'Cae el DB2.' } }, { status: 200, body: { category: 'BBDD', reason: 'Cae el DB2.' } }]);
  assert.equal(preguntas, 1);
});

for (const [caso, ruta, issues, respuesta] of [
  ['una que no es una issue', 'x', [], { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC1', [], { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['la de otra persona', 'INC1', [issue('INC1', { worklog: CON_DIAGNOSTICO })], { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
  ['una ya resuelta', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', status: 'RESOLVED', worklog: CON_DIAGNOSTICO })], { status: 409, body: { error: 'Esta incidencia ya está resuelta o cerrada.' } }],
]) {
  test(`${caso}: no se propone ni se pregunta a la IA`, async (t) => {
    let preguntas = 0;
    const url = await servirCon(t, issues, async () => { preguntas += 1; return 'BBDD'; });
    assert.deepEqual([await pedir(`${url}/${ruta}/resolve/suggestion`, 'GET'), preguntas], [respuesta, 0]);
  });
}
