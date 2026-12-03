import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal, fotoCon, issue } from '../../compartido/pruebas/ayudantes.js';
import { conocidos, estadosDePrueba } from '../ayudantes-fichero.js';
import { vigilarLosJira } from '../vigilar-los-jira.js';
import { jiraDePrueba } from './ayudantes.js';

test('lo que dice el Jira de prueba; sin fichero o roto, nada', (t) => {
  const carpeta = carpetaTemporal(t);
  fs.writeFileSync(path.join(carpeta, 'roto.json'), '{');
  assert.deepEqual([conocidos(jiraDePrueba(t, { 'A-1': { state: 'resolved' } })), conocidos(path.join(carpeta, 'no.json')), conocidos(path.join(carpeta, 'roto.json'))], [{ 'A-1': { state: 'resolved' } }, {}, {}]);
});

test('el estado de cada Jira: el del fichero o, si no está, abierto', (t) => assert.deepEqual([...estadosDePrueba(jiraDePrueba(t, { 'A-1': { state: 'resolved', at: '2026-11-17 08:00' } }), ['A-1', 'A-2'])], [['A-1', { state: 'resolved', at: '2026-11-17 08:00' }], ['A-2', { state: 'open' }]]));

test('al empezar mira los Jira y, después, cada media hora; también cuando se le pide', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: new Date('2026-11-17T10:30:00Z') });
  const fichero = jiraDePrueba(t, { 'SISUPAC-1': { state: 'resolved' } });
  const vigia = vigilarLosJira({ foto: fotoCon(t, [issue('INC1', { status: 'PENDING', vendorTicket: 'SISUPAC-1' })]), fichero });
  assert.deepEqual([[...vigia.visto.estados], vigia.visto.mirado], [[['SISUPAC-1', { state: 'resolved' }]], '2026-11-17T10:30:00.000Z']);
  fs.writeFileSync(fichero, JSON.stringify({ 'SISUPAC-1': { state: 'discarded' } }));
  t.mock.timers.tick(30 * 60_000 - 1);
  assert.equal(vigia.visto.mirado, '2026-11-17T10:30:00.000Z');
  t.mock.timers.tick(1);
  assert.deepEqual([vigia.visto.estados.get('SISUPAC-1').state, vigia.visto.mirado], ['discarded', '2026-11-17T11:00:00.000Z']);
  t.mock.timers.tick(60_000);
  assert.equal(vigia.mirar(), vigia.visto);
  assert.equal(vigia.visto.mirado, '2026-11-17T11:01:00.000Z');
});

test('el reloj de la media hora no retiene el bridge al cerrarlo', (t) => {
  const soltar = t.mock.fn();
  const reloj = t.mock.method(globalThis, 'setInterval', () => ({ unref: soltar }));
  vigilarLosJira({ foto: fotoCon(t, []), fichero: jiraDePrueba(t, {}) });
  assert.deepEqual([reloj.mock.calls.map(({ arguments: [, cada] }) => cada), soltar.mock.callCount()], [[30 * 60_000], 1]);
});
