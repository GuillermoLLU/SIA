import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, fotoQueSePoneAlDia, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, QUIEN, TOMADA } from '../../compartido/pruebas/constantes.js';
import { rutaVerMesa } from '../rutas.js';
import { plataformaDeLaMesa } from './ayudantes.js';

test('la mesa: libres de sus orígenes, la siguiente por su regla, lo suyo en breve y sus escalados', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-04T12:00:00Z') });
  const foto = fotoCon(t, [issue('INC1'), issue('INC2', { prio: true }), issue('INC3', { assignee: 'ANA LOPEZ GARCIA', status: 'PENDING', vendorTicket: 'SISUPAC-1' }), issue('INC4', { sisu: true, priority: 'CRITICAL' }), issue('INC5', { status: 'RESOLVED', resolved: '2026-10-04 08:00' })]);
  const platform = plataformaFalsa(plataformaDeLaMesa({
    platform_issue_claims: [{ issue_id: 'INC5', user_id: ANA.id, user_name: ANA.name }],
    platform_list_rules: [{ id: 'r-sev', name: 'Criticidad', criteria: ['severity'], builtin: false }],
    platform_my_transfers: [{ issue_id: 'INC5', from_name: 'Luis', happened_at: '2026-10-03T10:00:00Z', reason: 'Es tuya.' }],
    platform_my_issue_events: [{ issue_id: 'INC5', action: 'received', happened_at: '2026-10-04T09:00:00Z' }],
  }));
  const visto = { estados: new Map([['SISUPAC-1', { state: 'resolved' }]]), mirado: '2026-10-04T11:00:00.000Z' };
  const url = await servirComo(t, rutaVerMesa({ foto, platform, visto, leerConfig: () => ({ jira: { baseUrl: 'https://jira' } }) }), { ...QUIEN, user: { ...ANA, rule: 'r-sev' } });
  const { status, body } = await pedir(url, 'GET');
  assert.deepEqual([status, body.taken, body.free, body.next.id, body.maxDoing, body.canTake], [200, TOMADA, 3, 'INC4', 5, true]);
  assert.deepEqual(body.desk.map(({ id, claimed, transferred, notes }) => [id, claimed, transferred, notes]), [['INC3', false, undefined, undefined], ['INC5', true, { from: 'Luis', at: '2026-10-03T10:00:00Z', reason: 'Es tuya.' }, undefined]]);
  assert.deepEqual([body.today, body.history.claimedToday, body.history.weeks.length], [{ resolved: 1, sga: 1, sisu: 0 }, 1, 12]);
  assert.deepEqual(body.escalations, { checkedAt: '2026-10-04T11:00:00.000Z', items: [{ ...body.escalations.items[0], jira: { key: 'SISUPAC-1', state: 'resolved', url: 'https://jira/browse/SISUPAC-1' }, owner: 'ANA LOPEZ GARCIA', mine: true }] });
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_claims', undefined], ['jwt-de-ana', 'platform_list_rules', undefined], ['jwt-de-ana', 'platform_my_transfers', undefined], ['jwt-de-ana', 'platform_my_issue_events', { p_since: '2026-07-12T12:00:00.000Z' }]]);
});

test('la cola de cada uno, solo de sus orígenes, y en el orden de la básica si no tiene regla', async (t) => {
  const foto = fotoCon(t, [issue('INC1'), issue('INC2', { prio: true }), issue('INC4', { sisu: true })]);
  const piezas = { foto, platform: plataformaFalsa(plataformaDeLaMesa()), visto: { estados: new Map(), mirado: null }, leerConfig: () => ({}) };
  const conSisu = await servirComo(t, rutaVerMesa(piezas), { ...QUIEN, user: { ...ANA, groups: ['SISU'] } });
  const sinNada = await servirComo(t, rutaVerMesa(piezas), { ...QUIEN, user: { ...ANA, groups: [] } });
  const conTodo = await servirComo(t, rutaVerMesa(piezas));
  assert.deepEqual([(await pedir(conSisu, 'GET')).body.next.id, (await pedir(conSisu, 'GET')).body.free, (await pedir(sinNada, 'GET')).body.next, (await pedir(conTodo, 'GET')).body.next.id], ['INC4', 1, null, 'INC2']);
});

test('con cinco en curso no puede coger otra', async (t) => {
  const foto = fotoCon(t, Array.from({ length: 5 }, (_, k) => issue(`INC${k}`, { assignee: 'ANA LOPEZ', status: 'IN_PROGRESS' })));
  const url = await servirComo(t, rutaVerMesa({ foto, platform: plataformaFalsa(plataformaDeLaMesa()), visto: { estados: new Map(), mirado: null }, leerConfig: () => ({}) }));
  assert.equal((await pedir(url, 'GET')).body.canTake, false);
});

test('si la base no responde, lo dice', async (t) => {
  const platform = plataformaFalsa({ ...plataformaDeLaMesa(), platform_issue_claims: () => Promise.reject(Object.assign(new Error('La instancia no responde.'), { status: 502 })) });
  const url = await servirComo(t, rutaVerMesa({ foto: fotoCon(t, []), platform, visto: { estados: new Map(), mirado: null }, leerConfig: () => ({}) }));
  assert.deepEqual(await pedir(url, 'GET'), { status: 503, body: { error: 'La instancia no responde.' } });
});

test('la mesa sale de la foto puesta al día', async (t) => {
  const url = await servirComo(t, rutaVerMesa({ foto: fotoQueSePoneAlDia(t, [issue('INC1')]), platform: plataformaFalsa(plataformaDeLaMesa()), visto: { estados: new Map(), mirado: null }, leerConfig: () => ({}) }));
  assert.deepEqual([(await pedir(url, 'GET')).body.next.id], ['INC1']);
});

test('si la foto no se puede poner al día, lo dice', async (t) => {
  const foto = fotoQueSePoneAlDia(t, [], Object.assign(new Error('No se llega a Remedy.'), { status: 503 }));
  const url = await servirComo(t, rutaVerMesa({ foto, platform: plataformaFalsa(plataformaDeLaMesa()), visto: { estados: new Map(), mirado: null }, leerConfig: () => ({}) }));
  assert.deepEqual(await pedir(url, 'GET'), { status: 503, body: { error: 'No se llega a Remedy.' } });
});
