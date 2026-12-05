import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoFija, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ANA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { candidatasDe } from '../ayudantes.js';
import { cogerSiguiente } from '../ayudantes-coger.js';
import { aLaBase } from './ayudantes.js';
import { AHORA } from './constantes.js';

test('manda a la base las libres de sus orígenes, sin lo cogido, en el orden de su regla', async () => {
  const platform = plataformaFalsa(aLaBase({ platform_list_rules: [{ id: 'r-sisu', name: 'SISU', criteria: ['sisu'], builtin: false }] }));
  assert.equal(await cogerSiguiente({ foto: fotoFija(), platform }, { ...QUIEN, user: { ...ANA, rule: 'r-sisu' } }, AHORA), 'INC2');
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_claims', undefined], ['jwt-de-ana', 'platform_list_rules', undefined], ['jwt-de-ana', 'platform_claim_next_issue', { p_candidates: ['INC2', 'INC1'] }]]);
});

test('solo de sus orígenes y sin lo que ya tiene alguien', async () => {
  const platform = plataformaFalsa(aLaBase({ platform_issue_claims: [{ issue_id: 'INC2', user_id: 'otra' }] }));
  assert.equal(await cogerSiguiente({ foto: fotoFija(), platform }, QUIEN, AHORA), 'INC1');
  assert.equal(await cogerSiguiente({ foto: fotoFija(), platform: plataformaFalsa(aLaBase()) }, { ...QUIEN, user: { ...ANA, groups: ['SISU'] } }, AHORA), 'INC2');
});

test('si no queda ninguna libre, la base dice null', async () => assert.equal(await cogerSiguiente({ foto: fotoFija(), platform: plataformaFalsa(aLaBase({ platform_claim_next_issue: () => undefined })) }, QUIEN, AHORA), null));

test('con cinco en curso no coge otra', async () => {
  const platform = plataformaFalsa(aLaBase({ platform_issue_claims: ['INC1', 'INC2', 'INC17'].map((id) => ({ issue_id: id, user_id: ANA.id })) }));
  await assert.rejects(cogerSiguiente({ foto: fotoFija(), platform }, QUIEN, AHORA), { status: 409, message: 'Ya tienes 5 en curso: resuelve alguna antes de coger otra.' });
  assert.equal(platform.llamadas.length, 2);
});

test('como mucho 500 candidatas, las primeras', () => assert.deepEqual([candidatasDe(Array.from({ length: 501 }, (_, k) => k)).at(-1), candidatasDe([1, 2]).length], [499, 2]));
