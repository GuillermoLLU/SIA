import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, LUIS } from '../../compartido/pruebas/constantes.js';
import { rutaCrearGrupo } from '../rutas.js';

const FOTO = [
  issue('INC1', { module: 'EWMS', priority: 'MEDIUM', reported: '2026-10-05 08:00' }),
  issue('INC2', { module: 'EWMS', priority: 'HIGH', reported: '2026-10-04 08:00', sisu: true }),
  issue('INC3', { module: 'EWMS', priority: 'HIGH', reported: '2026-10-05 08:00' }),
];

const MIA = { issue_id: 'INC1', user_id: ANA.id, user_name: ANA.name };
const NOTA = 'Nuevo grupo de incidencias recurrentes que tratan el problema: PDA sin red. Padre: INC2; hijas: INC3, INC1.';

test('crea el grupo con la padre por criticidad y edad: se queda todas, deja la nota en cada una y da las relaciones que faltan en Remedy', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [MIA, { issue_id: 'INC2', user_id: LUIS.id, user_name: LUIS.name }] });
  const url = await servirComo(t, rutaCrearGrupo({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence/group`, 'POST', { children: ['INC3', 'INC2'], problem: ' PDA sin red ' });
  assert.deepEqual([status, body.holder, body.parent, body.family, body.remedy], [200, ANA.name, 'INC2', null, [{ parent: 'INC2', child: 'INC3' }, { parent: 'INC2', child: 'INC1' }]]);
  assert.deepEqual(platform.llamadas.slice(1), [
    ['jwt-de-ana', 'platform_take_issue', { p_issue: 'INC2', p_origin: 'SISU' }],
    ['jwt-de-ana', 'platform_claim_next_issue', { p_candidates: ['INC3'] }],
    ...['INC2', 'INC3', 'INC1'].map((miembro) => ['jwt-de-ana', 'platform_add_issue_note', { p_issue: miembro, p_body: NOTA, p_visibility: 'internal', p_tag: 'RECURRENCIA' }]),
  ]);
});

test('una issue que no es suya: no agrupa', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [] });
  const url = await servirComo(t, rutaCrearGrupo({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual([await pedir(`${url}/INC1/recurrence/group`, 'POST', { children: ['INC2'], problem: 'x' }), platform.llamadas.length], [{ status: 403, body: { error: 'Esa issue no es tuya.' } }, 1]);
});

for (const [caso, cuerpo, error] of [
  ['sin marcadas', { problem: 'x' }, 'Marca al menos una incidencia con el mismo problema.'],
  ['un cuerpo vacío', 'null', 'Marca al menos una incidencia con el mismo problema.'],
  ['sin problema', { children: ['INC2'] }, 'Escribe el problema que comparten.'],
  ['una marcada que no es suelta', { children: ['INC1'], problem: 'x' }, 'Una de las marcadas ya no se puede agrupar: vuelve a buscar.'],
]) {
  test(`${caso}: lo dice y no agrupa`, async (t) => {
    const platform = plataformaFalsa({ platform_issue_claims: [MIA] });
    const url = await servirComo(t, rutaCrearGrupo({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/INC1/recurrence/group`, 'POST', cuerpo), platform.llamadas.map(([, funcion]) => funcion)], [{ status: 400, body: { error } }, ['platform_issue_claims']]);
  });
}

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'abc', {}, { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC9', {}, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['un cuerpo que no es JSON', 'INC1', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}: no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaCrearGrupo({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/recurrence/group`, 'POST', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no la deja, dice por qué', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [MIA], platform_claim_next_issue: () => Promise.reject(Object.assign(new Error('Esa persona no tiene el conocimiento de SISU.'), { status: 403 })) });
  const url = await servirComo(t, rutaCrearGrupo({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/group`, 'POST', { children: ['INC2'], problem: 'x' }), { status: 403, body: { error: 'Esa persona no tiene el conocimiento de SISU.' } });
});
