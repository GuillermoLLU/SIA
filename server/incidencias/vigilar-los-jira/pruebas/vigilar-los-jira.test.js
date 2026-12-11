import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal, fotoCon, fotoQueSePoneAlDia, issue } from '../../compartido/pruebas/ayudantes.js';
import { conocidos, estadosDePrueba } from '../ayudantes-fichero.js';
import { vigilarLosJira } from '../vigilar-los-jira.js';
import { jiraDePrueba, jiraFalso } from './ayudantes.js';

const SIN_JIRA = () => ({ baseUrl: '', token: '' });
const CON_JIRA = () => ({ baseUrl: 'https://jira', token: 't' });
const pendiente = (id, vendorTicket) => issue(id, { status: 'PENDING', vendorTicket });
const vigia = (t, cambios) => vigilarLosJira({ foto: fotoCon(t, []), fichero: jiraDePrueba(t, {}), jira: jiraFalso(t, []), configuracion: SIN_JIRA, registrar: t.mock.fn(), ...cambios });

test('lo que dice el Jira de prueba; sin fichero o roto, nada', (t) => {
  const carpeta = carpetaTemporal(t);
  fs.writeFileSync(path.join(carpeta, 'roto.json'), '{');
  assert.deepEqual([conocidos(jiraDePrueba(t, { 'A-1': { state: 'resolved' } })), conocidos(path.join(carpeta, 'no.json')), conocidos(path.join(carpeta, 'roto.json'))], [{ 'A-1': { state: 'resolved' } }, {}, {}]);
});

test('el estado de cada Jira: el del fichero o, si no está, abierto', (t) => assert.deepEqual([...estadosDePrueba(jiraDePrueba(t, { 'A-1': { state: 'resolved', at: '2026-11-17 08:00' } }), ['A-1', 'A-2'])], [['A-1', { state: 'resolved', at: '2026-11-17 08:00' }], ['A-2', { state: 'open' }]]));

test('sin Jira configurado, mira el de prueba al empezar y, después, cada media hora; también cuando se le pide', async (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: new Date('2026-11-17T10:30:00Z') });
  const fichero = jiraDePrueba(t, { 'SISUPAC-1': { state: 'resolved' } });
  const jira = jiraFalso(t, []);
  const { mirar, visto } = vigia(t, { foto: fotoCon(t, [pendiente('INC1', 'SISUPAC-1')]), fichero, jira });
  assert.equal(await mirar(), visto);
  assert.deepEqual([[...visto.estados], visto.mirado], [[['SISUPAC-1', { state: 'resolved' }]], '2026-11-17T10:30:00.000Z']);
  fs.writeFileSync(fichero, JSON.stringify({ 'SISUPAC-1': { state: 'discarded' } }));
  t.mock.timers.tick(30 * 60_000 - 1);
  assert.equal(visto.mirado, '2026-11-17T10:30:00.000Z');
  t.mock.timers.tick(1);
  await mirar();
  assert.deepEqual([visto.estados.get('SISUPAC-1').state, visto.mirado, jira.tickets.mock.callCount()], ['discarded', '2026-11-17T11:00:00.000Z', 0]);
});

test('con Jira configurado (el real o el del Sandbox), sus estados, de golpe y sin historial', async (t) => {
  const jira = jiraFalso(t, [{ key: 'SISUPAC-1', status: 'Done', resolved: '2026-11-17 08:00:00' }]);
  const { mirar, visto } = vigia(t, { foto: fotoCon(t, [pendiente('INC1', 'SISUPAC-1'), pendiente('INC2', 'TEC: SISUPAC-2')]), jira, configuracion: CON_JIRA });
  await mirar();
  assert.deepEqual([...visto.estados], [['SISUPAC-1', { state: 'resolved', at: '2026-11-17 08:00', status: 'Done' }], ['SISUPAC-2', { state: 'open' }]]);
  const [claves, { conHistorial }] = jira.tickets.mock.calls[0].arguments;
  assert.deepEqual([jira.tickets.mock.callCount(), claves, [...conHistorial]], [1, ['SISUPAC-1', 'SISUPAC-2'], []]);
});

test('sin escalados no pregunta a Jira, y después sigue mirando', async (t) => {
  const jira = jiraFalso(t, []);
  const foto = fotoQueSePoneAlDia(t, [pendiente('INC1', 'SISUPAC-1')]);
  const { mirar, visto } = vigia(t, { foto: { ...foto, alDia: async () => {} }, jira, configuracion: CON_JIRA });
  await mirar();
  assert.deepEqual([[...visto.estados], jira.tickets.mock.callCount()], [[], 0]);
  await foto.alDia();
  await mirar();
  assert.deepEqual([[...visto.estados], jira.tickets.mock.callCount()], [[['SISUPAC-1', { state: 'open' }]], 1]);
});

test('mira los escalados de la foto puesta al día', async (t) => {
  const { mirar, visto } = vigia(t, { foto: fotoQueSePoneAlDia(t, [pendiente('INC1', 'SISUPAC-1')]), fichero: jiraDePrueba(t, { 'SISUPAC-1': { state: 'resolved' } }) });
  await mirar();
  assert.deepEqual([...visto.estados], [['SISUPAC-1', { state: 'resolved' }]]);
});

test('dos a la vez esperan a la misma consulta', async (t) => {
  const jira = jiraFalso(t, []);
  const { mirar } = vigia(t, { foto: fotoCon(t, [pendiente('INC1', 'SISUPAC-1')]), jira, configuracion: CON_JIRA });
  await Promise.all([mirar(), mirar()]);
  assert.equal(jira.tickets.mock.callCount(), 1);
});

test('si Jira o la foto fallan, sigue con lo visto y lo dice en el registro', async (t) => {
  const registrar = t.mock.fn();
  const jira = { tickets: async () => { throw new Error('No se llega a Jira.'); } };
  const { mirar, visto } = vigia(t, { foto: fotoCon(t, [pendiente('INC1', 'SISUPAC-1')]), jira, configuracion: CON_JIRA, registrar });
  await mirar();
  const remedy = vigia(t, { foto: fotoQueSePoneAlDia(t, [], new Error('No se llega a Remedy.')), registrar });
  await remedy.mirar();
  assert.deepEqual([[...visto.estados], visto.mirado, remedy.visto.mirado, registrar.mock.calls.map(({ arguments: [linea] }) => linea)], [[], null, null, ['[sia] no se pudo mirar Jira: No se llega a Jira.', '[sia] no se pudo mirar Jira: No se llega a Remedy.']]);
});

test('el reloj de la media hora no retiene el bridge al cerrarlo', (t) => {
  const soltar = t.mock.fn();
  const reloj = t.mock.method(globalThis, 'setInterval', () => ({ unref: soltar }));
  vigia(t);
  assert.deepEqual([reloj.mock.calls.map(({ arguments: [, cada] }) => cada), soltar.mock.callCount()], [[30 * 60_000], 1]);
});
