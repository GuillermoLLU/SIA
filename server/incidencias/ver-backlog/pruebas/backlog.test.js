import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoFija, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ANA, QUIEN, TOMADA } from '../../compartido/pruebas/constantes.js';
import { verBacklog } from '../ayudantes.js';
import { AHORA } from './constantes.js';

test('la cola de sus orígenes, sin lo cogido, en el orden de la regla pedida y en breve', async () => {
  const platform = plataformaFalsa({ platform_issue_claims: [], platform_list_rules: [{ id: 'r-sisu', name: 'SISU', criteria: ['sisu'], builtin: false }] });
  const visto = await verBacklog({ foto: fotoFija(), platform }, QUIEN, 'r-sisu', AHORA);
  assert.deepEqual([visto.taken, visto.rule, visto.rules, visto.issues.map(({ id, notes }) => [id, notes])], [TOMADA, 'r-sisu', [{ id: 'basic', label: 'Regla básica' }, { id: 'r-sisu', label: 'SISU' }], [['INC2', undefined], ['INC1', undefined]]]);
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_claims', undefined], ['jwt-de-ana', 'platform_list_rules', undefined]]);
});

test('solo de sus orígenes, sin lo que ya tiene alguien y, sin regla, la básica', async () => {
  const visto = await verBacklog({ foto: fotoFija(), platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: 'otra' }], platform_list_rules: [] }) }, QUIEN, null, AHORA);
  const soloSga = await verBacklog({ foto: fotoFija(), platform: plataformaFalsa({ platform_issue_claims: [], platform_list_rules: [] }) }, { ...QUIEN, user: { ...ANA, groups: ['SGA'] } }, null, AHORA);
  assert.deepEqual([visto.rule, visto.issues.map(({ id }) => id), soloSga.issues.map(({ id }) => id)], ['basic', ['INC2'], ['INC1']]);
});

test('con la básica, lo priorizado del mes antes', async () => {
  const visto = await verBacklog({ foto: fotoFija(), platform: plataformaFalsa({ platform_issue_claims: [], platform_list_rules: [] }) }, QUIEN, 'basic', AHORA);
  assert.deepEqual(visto.issues.map(({ id }) => id), ['INC1', 'INC2']);
});
