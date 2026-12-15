import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaCrearGrupo } from '../rutas.js';

const FOTO = [
  issue('INC1', { module: 'EWMS', priority: 'MEDIUM', reported: '2026-10-05 08:00' }),
  issue('INC2', { module: 'EWMS', priority: 'HIGH', reported: '2026-10-04 08:00', sisu: true }),
  issue('INC3', { module: 'EWMS', priority: 'HIGH', reported: '2026-10-05 08:00' }),
];

test('crea el grupo con la padre por criticidad y edad, la nota y los orígenes, y da quién la tiene y la familia', async (t) => {
  const enlaces = [[], [{ parent_id: 'INC2', child_id: 'INC1' }, { parent_id: 'INC2', child_id: 'INC3' }]];
  const platform = plataformaFalsa({ platform_issue_links: () => enlaces.shift(), platform_issue_claims: [], platform_create_recurrence_group: 'Luis', platform_issue_backgrounds: [] });
  const url = await servirComo(t, rutaCrearGrupo({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence/group`, 'POST', { children: ['INC3', 'INC2'], problem: ' PDA sin red ' });
  assert.deepEqual([status, body.holder, body.parent, body.family.children.map(({ id }) => id)], [200, 'Luis', 'INC2', ['INC1', 'INC3']]);
  assert.deepEqual(platform.llamadas.slice(2), [
    ['jwt-de-ana', 'platform_create_recurrence_group', { p_issue: 'INC1', p_parent: 'INC2', p_members: ['INC2', 'INC3', 'INC1'], p_note: 'Nuevo grupo de incidencias recurrentes que tratan el problema: PDA sin red. Padre: INC2; hijas: INC3, INC1.', p_origins: { INC2: 'SISU', INC3: 'SGA', INC1: 'SGA' } }],
    ['jwt-de-ana', 'platform_issue_links', undefined],
    ['jwt-de-ana', 'platform_issue_backgrounds', undefined],
  ]);
});

for (const [caso, cuerpo, error] of [
  ['sin marcadas', { problem: 'x' }, 'Marca al menos una incidencia con el mismo problema.'],
  ['un cuerpo vacío', 'null', 'Marca al menos una incidencia con el mismo problema.'],
  ['sin problema', { children: ['INC2'] }, 'Escribe el problema que comparten.'],
  ['una marcada que no es suelta', { children: ['INC1'], problem: 'x' }, 'Una de las marcadas ya no se puede agrupar: vuelve a buscar.'],
]) {
  test(`${caso}: lo dice y no agrupa`, async (t) => {
    const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [] });
    const url = await servirComo(t, rutaCrearGrupo({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/INC1/recurrence/group`, 'POST', cuerpo), platform.llamadas.map(([, funcion]) => funcion)], [{ status: 400, body: { error } }, ['platform_issue_links', 'platform_issue_claims']]);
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
  const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [], platform_create_recurrence_group: () => Promise.reject(Object.assign(new Error('Una de ellas ya está en una familia.'), { status: 400 })) });
  const url = await servirComo(t, rutaCrearGrupo({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/group`, 'POST', { children: ['INC2'], problem: 'x' }), { status: 400, body: { error: 'Una de ellas ya está en una familia.' } });
});
