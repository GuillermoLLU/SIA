import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaAnadirAlGrupo } from '../rutas.js';
import { plataforma } from './ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { COGIDAS, FOTO } from './constantes.js';

const nota = (id, etiqueta, texto) => ['jwt-de-ana', 'platform_add_issue_note', { p_issue: id, p_body: texto, p_visibility: 'internal', p_tag: etiqueta }];
const aLuis = (id, origen) => [['jwt-de-ana', 'platform_claim_next_issue', { p_candidates: [id] }], ['jwt-de-ana', 'platform_transfer_issue', { p_issue: id, p_to: 'luis', p_comment: 'Recurrencia: pasa con su padre INC2.', p_origin: origen }]];

test('añade las marcadas al grupo de la issue: pasan a quien tiene la padre con la nota de recurrencia y los antecedentes de la padre, y da las relaciones que faltan en Remedy', async (t) => {
  const platform = plataforma();
  const url = await servirComo(t, rutaAnadirAlGrupo({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence/add`, 'POST', { children: ['INC3', 'INC4'] });
  assert.deepEqual([status, body.holder, body.parent, body.added, body.family.parent.id, body.remedy], [200, 'Luis', 'INC2', ['INC3', 'INC4'], 'INC2', [{ parent: 'INC2', child: 'INC3' }, { parent: 'INC2', child: 'INC4' }]]);
  assert.deepEqual(platform.llamadas.slice(2), [
    ...aLuis('INC3', 'SGA'),
    ...aLuis('INC4', 'SISU'),
    nota('INC3', 'RECURRENCIA', 'Recurrente con INC2 (PDA sin red), que no está escalada.'),
    nota('INC3', 'ANTECEDENTES', 'Ya pasó en 2025.'),
    nota('INC4', 'RECURRENCIA', 'Recurrente con INC2 (PDA sin red), que no está escalada.'),
    nota('INC4', 'ANTECEDENTES', 'Ya pasó en 2025.'),
  ]);
});

test('con una padre que no tiene nadie: quien añade se queda la padre y las marcadas', async (t) => {
  const platform = plataforma({ platform_issue_claims: COGIDAS.slice(0, 1) });
  const url = await servirComo(t, rutaAnadirAlGrupo({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence/add`, 'POST', { children: ['INC3'] });
  assert.deepEqual([status, body.holder, platform.llamadas.slice(2, 4).map(([, funcion, argumentos]) => [funcion, argumentos])], [200, ANA.name, [['platform_claim_next_issue', { p_candidates: ['INC2'] }], ['platform_claim_next_issue', { p_candidates: ['INC3'] }]]]);
});

test('una issue que no es suya: no añade nada', async (t) => {
  const platform = plataforma({ platform_issue_claims: [] });
  const url = await servirComo(t, rutaAnadirAlGrupo({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual([await pedir(`${url}/INC1/recurrence/add`, 'POST', { children: ['INC3'] }), platform.llamadas.length], [{ status: 403, body: { error: 'Esa issue no es tuya.' } }, 1]);
});

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'x', { children: ['INC3'] }, { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC9', { children: ['INC3'] }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['una que no está en un grupo', 'INC3', { children: ['INC4'] }, { status: 400, body: { error: 'Esta incidencia no está en un grupo.' } }],
  ['una de otro módulo', 'INC1', { children: ['INC5'] }, { status: 400, body: { error: 'Una de las marcadas ya no se puede añadir: vuelve a buscar.' } }],
  ['sin cuerpo', 'INC1', null, { status: 400, body: { error: 'Marca al menos una incidencia para añadir al grupo.' } }],
]) {
  test(`${caso}: no añade nada`, async (t) => {
    const platform = plataforma({ platform_issue_claims: [...COGIDAS, { issue_id: 'INC3', user_id: ANA.id }] });
    const url = await servirComo(t, rutaAnadirAlGrupo({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/recurrence/add`, 'POST', cuerpo), platform.llamadas.some(([, funcion]) => funcion === 'platform_add_issue_note')], [respuesta, false]);
  });
}

test('si la base no lo deja, dice su motivo', async (t) => {
  const platform = plataforma({ platform_transfer_issue: async () => { throw Object.assign(new Error('Esa persona no tiene el conocimiento de SGA.'), { status: 403 }); } });
  const url = await servirComo(t, rutaAnadirAlGrupo({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/add`, 'POST', { children: ['INC3'] }), { status: 403, body: { error: 'Esa persona no tiene el conocimiento de SGA.' } });
});
