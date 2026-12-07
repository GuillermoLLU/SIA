import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoFija, issue, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ANA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { candidatasDe } from '../ayudantes.js';
import { cogerSiguiente } from '../ayudantes-coger.js';
import { aLaBase, piezasCon } from './ayudantes.js';
import { AHORA } from './constantes.js';

test('manda a la base las libres de sus orígenes, sin lo cogido, en el orden de su regla', async () => {
  const platform = plataformaFalsa(aLaBase({ platform_list_rules: [{ id: 'r-sisu', name: 'SISU', criteria: ['sisu'], builtin: false }] }));
  assert.equal(await cogerSiguiente(piezasCon(fotoFija(), platform).piezas, { ...QUIEN, user: { ...ANA, rule: 'r-sisu' } }, AHORA), 'INC2');
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_claims', undefined], ['jwt-de-ana', 'platform_list_rules', undefined], ['jwt-de-ana', 'platform_claim_next_issue', { p_candidates: ['INC2', 'INC1'] }]]);
});

test('solo de sus orígenes y sin lo que ya tiene alguien', async () => {
  const platform = plataformaFalsa(aLaBase({ platform_issue_claims: [{ issue_id: 'INC2', user_id: 'otra' }] }));
  assert.equal(await cogerSiguiente(piezasCon(fotoFija(), platform).piezas, QUIEN, AHORA), 'INC1');
  assert.equal(await cogerSiguiente(piezasCon(fotoFija(), plataformaFalsa(aLaBase())).piezas, { ...QUIEN, user: { ...ANA, groups: ['SISU'] } }, AHORA), 'INC2');
});

test('si no queda ninguna libre, la base dice null', async () => assert.equal(await cogerSiguiente(piezasCon(fotoFija(), plataformaFalsa(aLaBase({ platform_claim_next_issue: () => undefined }))).piezas, QUIEN, AHORA), null));

test('con cinco en curso no coge otra', async () => {
  const platform = plataformaFalsa(aLaBase({ platform_issue_claims: ['INC1', 'INC2', 'INC17'].map((id) => ({ issue_id: id, user_id: ANA.id })) }));
  await assert.rejects(cogerSiguiente(piezasCon(fotoFija(), platform).piezas, QUIEN, AHORA), { status: 409, message: 'Ya tienes 5 en curso: resuelve alguna antes de coger otra.' });
  assert.equal(platform.llamadas.length, 2);
});

test('como mucho 500 candidatas, las primeras', () => assert.deepEqual([candidatasDe(Array.from({ length: 501 }, (_, k) => k)).at(-1), candidatasDe([1, 2]).length], [499, 2]));

// una foto con una sola issue libre
const libre = (cambios) => ({ leer: () => ({ issues: [issue('INC1', cambios)] }), caducar: () => {} });

test('la que se lleva pasa en Remedy a su nombre, aún Asignada; si ya lo lleva, no se cambia nada', async () => {
  for (const [cambios, escritas] of [[{}, [['updateIncident', 'INC1', { Assignee: 'Ana López' }]]], [{ assignee: 'ANA LOPEZ GARCIA' }, []]]) {
    const { remedy, piezas } = piezasCon(libre(cambios), plataformaFalsa(aLaBase({ platform_claim_next_issue: () => 'INC1' })), 'http://remedy · ana');
    assert.equal(await cogerSiguiente(piezas, QUIEN, AHORA), 'INC1');
    assert.deepEqual(remedy.escritas, escritas);
  }
});

test('sin Remedy, o si no queda ninguna, no se escribe nada', async () => {
  const { remedy, piezas } = piezasCon(libre({}), plataformaFalsa(aLaBase()));
  assert.equal(await cogerSiguiente(piezas, QUIEN, AHORA), 'INC1');
  const vacia = piezasCon(libre({}), plataformaFalsa(aLaBase({ platform_claim_next_issue: () => null })), 'http://remedy · ana');
  assert.equal(await cogerSiguiente(vacia.piezas, QUIEN, AHORA), null);
  assert.deepEqual([remedy.escritas, vacia.remedy.escritas], [[], []]);
});

test('si Remedy no la acepta, vuelve a la cola de SIA y llega su motivo, con su estado o 503', async () => {
  for (const [fallo, estado] of [[Object.assign(new Error('Sin permiso.'), { status: 403 }), 403], [new Error('No responde.'), 503]]) {
    const platform = plataformaFalsa(aLaBase({ platform_release_issue: null }));
    const { piezas } = piezasCon(libre({}), platform, 'http://remedy · ana', { updateIncident: fallo });
    await assert.rejects(cogerSiguiente(piezas, QUIEN, AHORA), { status: estado, message: `No se ha podido coger INC1: ${fallo.message}` });
    assert.deepEqual(platform.llamadas.at(-1), ['jwt-de-ana', 'platform_release_issue', { p_issue: 'INC1' }]);
  }
});
