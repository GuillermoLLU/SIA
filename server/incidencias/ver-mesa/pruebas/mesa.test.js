import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoFija, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ANA, QUIEN, TOMADA } from '../../compartido/pruebas/constantes.js';
import { verMesa } from '../ayudantes-mesa.js';
import { plataformaDeLaMesa } from './ayudantes.js';
import { AHORA, VISTO } from './constantes.js';

test('la mesa con la foto: lo suyo en breve, lo libre de sus orígenes, la siguiente y lo medido', async () => {
  const platform = plataformaFalsa(plataformaDeLaMesa({ platform_my_transfers: [{ issue_id: 'INC12', from_name: 'Luis', happened_at: 'ayer', reason: 'Tuya.' }], platform_my_issue_events: [{ issue_id: 'INC12', action: 'received', happened_at: '2026-10-04T10:00:00Z' }] }));
  const mesa = await verMesa({ foto: fotoFija(), platform, visto: VISTO, leerConfig: () => ({}) }, QUIEN, AHORA);
  assert.deepEqual([mesa.taken, mesa.free, mesa.next.id, mesa.maxDoing, mesa.canTake, mesa.desk.map(({ id }) => id), mesa.desk[1].transferred, mesa.today, mesa.history.claimedToday, mesa.escalations.checkedAt], [TOMADA, 2, 'INC1', 5, true, ['INC11', 'INC12', 'INC13', 'INC14', 'INC15', 'INC16'], { from: 'Luis', at: 'ayer', reason: 'Tuya.' }, { resolved: 0, sga: 0, sisu: 0 }, 1, VISTO.mirado]);
  assert.deepEqual(platform.llamadas.map(([jwt, funcion, argumentos]) => [jwt, funcion, argumentos]), [['jwt-de-ana', 'platform_issue_claims', undefined], ['jwt-de-ana', 'platform_list_rules', undefined], ['jwt-de-ana', 'platform_my_transfers', undefined], ['jwt-de-ana', 'platform_my_issue_events', { p_since: '2026-07-12T12:00:00.000Z' }]]);
});

test('lo libre, solo de sus orígenes y sin lo cogido; la siguiente, por su regla', async () => {
  const reglas = [{ id: 'r-sisu', name: 'SISU', criteria: ['sisu'], builtin: false }];
  const conSisu = await verMesa({ foto: fotoFija(), platform: plataformaFalsa(plataformaDeLaMesa({ platform_list_rules: reglas })), visto: VISTO, leerConfig: () => ({}) }, { ...QUIEN, user: { ...ANA, rule: 'r-sisu' } }, AHORA);
  const sinLaCogida = await verMesa({ foto: fotoFija(), platform: plataformaFalsa(plataformaDeLaMesa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: 'otra' }] })), visto: VISTO, leerConfig: () => ({}) }, QUIEN, AHORA);
  const soloSga = await verMesa({ foto: fotoFija(), platform: plataformaFalsa(plataformaDeLaMesa()), visto: VISTO, leerConfig: () => ({}) }, { ...QUIEN, user: { ...ANA, groups: ['SGA'] } }, AHORA);
  assert.deepEqual([conSisu.free, conSisu.next.id, sinLaCogida.free, sinLaCogida.next.id, soloSga.free, soloSga.next.id], [2, 'INC2', 1, 'INC2', 1, 'INC1']);
});

test('con cinco en curso no puede coger otra', async () => {
  const cogidas = ['INC1', 'INC2', 'INC17'].map((id) => ({ issue_id: id, user_id: ANA.id }));
  const mesa = await verMesa({ foto: fotoFija(), platform: plataformaFalsa(plataformaDeLaMesa({ platform_issue_claims: cogidas })), visto: VISTO, leerConfig: () => ({}) }, QUIEN, AHORA);
  assert.deepEqual([mesa.canTake, mesa.free, mesa.next], [false, 0, null]);
});

test('los escalados llevan el enlace a la base de Jira de la persona', async () => {
  const visto = { estados: new Map([['SISUPAC-1', { state: 'resolved' }]]), mirado: null };
  const mesa = await verMesa({ foto: fotoFija(), platform: plataformaFalsa(plataformaDeLaMesa()), visto, leerConfig: () => ({ jira: { baseUrl: 'https://jira' } }) }, QUIEN, AHORA);
  assert.deepEqual(mesa.escalations.items.map(({ id, owner, mine, jira }) => [id, owner, mine, jira]), [['INC13', 'ANA LOPEZ', true, { key: 'SISUPAC-1', state: 'resolved', url: 'https://jira/browse/SISUPAC-1' }]]);
});

test('un escalado que tengo cogido en SIA es mío y su dueño soy yo', async () => {
  const mesa = await verMesa({ foto: fotoFija(), platform: plataformaFalsa(plataformaDeLaMesa({ platform_issue_claims: [{ issue_id: 'INC13', user_id: ANA.id, user_name: ANA.name }] })), visto: VISTO, leerConfig: () => ({}) }, QUIEN, AHORA);
  assert.deepEqual(mesa.escalations.items.map(({ owner, mine }) => [owner, mine]), [[ANA.name, true]]);
});

test('dice si las issues salen de Remedy: la web no ofrece entonces cargar un CSV', async () => {
  const deRemedy = await verMesa({ foto: { ...fotoFija(), deRemedy: () => true }, platform: plataformaFalsa(plataformaDeLaMesa()), visto: VISTO, leerConfig: () => ({}) }, QUIEN, AHORA);
  const delCsv = await verMesa({ foto: fotoFija(), platform: plataformaFalsa(plataformaDeLaMesa()), visto: VISTO, leerConfig: () => ({}) }, QUIEN, AHORA);
  assert.deepEqual([deRemedy.remedy, delCsv.remedy], [true, false]);
});
