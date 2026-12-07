import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { puedeCoger } from '../ayudantes.js';
import { rutaCogerSiguiente } from '../rutas.js';
import { aLaBase, piezasCon } from './ayudantes.js';

test('manda a la base la cola de sus orígenes en el orden de su regla y devuelve la que se lleva', async (t) => {
  const platform = plataformaFalsa(aLaBase({ platform_list_rules: [{ id: 'r-sev', name: 'Criticidad', criteria: ['severity'], builtin: false }] }));
  const foto = fotoCon(t, [issue('INC1'), issue('INC2', { prio: true }), issue('INC3', { priority: 'CRITICAL' }), issue('INC4', { sisu: true, priority: 'CRITICAL' })]);
  const url = await servirComo(t, rutaCogerSiguiente(piezasCon(foto, platform).piezas), { ...QUIEN, user: { ...ANA, rule: 'r-sev', groups: ['SGA'] } });
  assert.deepEqual(await pedir(url, 'POST'), { status: 200, body: { id: 'INC3' } });
  assert.deepEqual(platform.llamadas.at(-1), ['jwt-de-ana', 'platform_claim_next_issue', { p_candidates: ['INC3', 'INC1', 'INC2'] }]);
});

test('sin regla propia, la básica; la base dice null si no queda ninguna libre', async (t) => {
  const platform = plataformaFalsa(aLaBase({ platform_claim_next_issue: () => null }));
  const url = await servirComo(t, rutaCogerSiguiente(piezasCon(fotoCon(t, [issue('INC1'), issue('INC2', { prio: true })]), platform).piezas));
  assert.deepEqual(await pedir(url, 'POST'), { status: 200, body: { id: null } });
  assert.deepEqual(platform.llamadas.at(-1)[2], { p_candidates: ['INC2', 'INC1'] });
});

test('como mucho manda 500 candidatas', async (t) => {
  const platform = plataformaFalsa(aLaBase());
  const url = await servirComo(t, rutaCogerSiguiente(piezasCon(fotoCon(t, Array.from({ length: 501 }, (_, k) => issue(`INC${k}`))), platform).piezas));
  await pedir(url, 'POST');
  assert.equal(platform.llamadas.at(-1)[2].p_candidates.length, 500);
});

test('con cinco en curso no coge otra y no se lo pide a la base', async (t) => {
  const platform = plataformaFalsa(aLaBase());
  const url = await servirComo(t, rutaCogerSiguiente(piezasCon(fotoCon(t, [issue('INC9'), ...Array.from({ length: 5 }, (_, k) => issue(`INC${k}`, { assignee: 'ANA LOPEZ', status: 'IN_PROGRESS' }))]), platform).piezas));
  assert.deepEqual(await pedir(url, 'POST'), { status: 409, body: { error: 'Ya tienes 5 en curso: resuelve alguna antes de coger otra.' } });
  assert.equal(platform.llamadas.some(([, funcion]) => funcion === 'platform_claim_next_issue'), false);
});

for (const [enCurso, otras, puede] of [[4, 2, true], [5, 0, false], [6, 0, false], [0, 0, true]]) {
  test(`con ${enCurso} en curso ${puede ? 'puede' : 'no puede'} coger otra`, () => assert.equal(puedeCoger([...Array.from({ length: enCurso }, (_, k) => issue(`C${k}`, { status: k % 2 ? 'ASSIGNED' : 'IN_PROGRESS' })), ...Array.from({ length: otras }, (_, k) => issue(`P${k}`, { status: k % 2 ? 'PENDING' : 'RESOLVED' }))]), puede));
}

test('lo que ya tiene alguien en SIA no va a la base', async (t) => {
  const platform = plataformaFalsa(aLaBase({ platform_issue_claims: [{ issue_id: 'INC2', user_id: 'otra' }] }));
  const url = await servirComo(t, rutaCogerSiguiente(piezasCon(fotoCon(t, [issue('INC1'), issue('INC2', { prio: true })]), platform).piezas));
  assert.deepEqual(await pedir(url, 'POST'), { status: 200, body: { id: 'INC1' } });
  assert.deepEqual(platform.llamadas.at(-1)[2], { p_candidates: ['INC1'] });
});

test('con Remedy, la que se lleva pasa a su nombre, aún Asignada', async (t) => {
  const { remedy, piezas } = piezasCon(fotoCon(t, [issue('INC1')]), plataformaFalsa(aLaBase()), 'http://remedy · ana');
  const url = await servirComo(t, rutaCogerSiguiente(piezas));
  assert.deepEqual(await pedir(url, 'POST'), { status: 200, body: { id: 'INC1' } });
  assert.deepEqual(remedy.escritas, [['updateIncident', 'INC1', { Assignee: 'Ana López' }]]);
});

test('si Remedy no la acepta, vuelve a la cola de SIA y llega su motivo', async (t) => {
  const platform = plataformaFalsa(aLaBase({ platform_release_issue: null }));
  const { piezas } = piezasCon(fotoCon(t, [issue('INC1')]), platform, 'http://remedy · ana', { updateIncident: Object.assign(new Error('Sin permiso.'), { status: 403 }) });
  const url = await servirComo(t, rutaCogerSiguiente(piezas));
  assert.deepEqual(await pedir(url, 'POST'), { status: 403, body: { error: 'No se ha podido coger INC1: Sin permiso.' } });
  assert.deepEqual(platform.llamadas.at(-1), ['jwt-de-ana', 'platform_release_issue', { p_issue: 'INC1' }]);
});
