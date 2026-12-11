import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { crearFoto } from '../foto.js';
import { carpetaTemporal, fotoCon, issue, remedyFalso } from './ayudantes.js';
import { TOMADA } from './constantes.js';

test('sin foto, vacía', (t) => assert.deepEqual(crearFoto(path.join(carpetaTemporal(t), 'foto.json')).leer(), { taken: null, issues: [] }));

test('una foto rota, vacía', (t) => {
  const fichero = path.join(carpetaTemporal(t), 'foto.json');
  fs.writeFileSync(fichero, '{');
  assert.deepEqual(crearFoto(fichero).leer(), { taken: null, issues: [] });
});

test('lee la foto una vez mientras no cambia', (t) => {
  const foto = fotoCon(t, [issue('INC1')]);
  assert.equal(foto.leer(), foto.leer());
  assert.deepEqual(foto.leer().issues.map(({ id }) => id), ['INC1']);
});

test('la vuelve a leer si el fichero cambia por otro, aunque sea de la misma hora y el mismo tamaño', (t) => {
  const fichero = path.join(carpetaTemporal(t), 'foto.json');
  fs.writeFileSync(fichero, JSON.stringify({ taken: null, issues: [issue('INC1')] }));
  const foto = crearFoto(fichero);
  foto.leer();
  const { mtime } = fs.statSync(fichero);
  fs.writeFileSync(`${fichero}.otro`, JSON.stringify({ taken: null, issues: [issue('INC2')] }));
  fs.utimesSync(`${fichero}.otro`, mtime, mtime);
  fs.renameSync(`${fichero}.otro`, fichero);
  assert.deepEqual(foto.leer().issues.map(({ id }) => id), ['INC2']);
});

test('la vuelve a leer si cambia de hora aunque no de tamaño', (t) => {
  const fichero = path.join(carpetaTemporal(t), 'foto.json');
  fs.writeFileSync(fichero, JSON.stringify({ taken: null, issues: [issue('INC1')] }));
  const foto = crearFoto(fichero);
  foto.leer();
  fs.writeFileSync(fichero, JSON.stringify({ taken: null, issues: [issue('INC2')] }));
  fs.utimesSync(fichero, new Date('2030-01-01T00:00:00Z'), new Date('2030-01-01T00:00:00Z'));
  assert.deepEqual(foto.leer().issues.map(({ id }) => id), ['INC2']);
});

test('la vuelve a leer si cambia de tamaño aunque no de hora', (t) => {
  const fichero = path.join(carpetaTemporal(t), 'foto.json');
  fs.writeFileSync(fichero, JSON.stringify({ taken: null, issues: [issue('INC1')] }));
  const foto = crearFoto(fichero);
  foto.leer();
  const { mtime } = fs.statSync(fichero);
  fs.writeFileSync(fichero, JSON.stringify({ taken: null, issues: [issue('INC22')] }));
  fs.utimesSync(fichero, mtime, mtime);
  assert.deepEqual(foto.leer().issues.map(({ id }) => id), ['INC22']);
});

test('buscar: la issue de la foto por su id, o null', (t) => {
  const foto = fotoCon(t, [issue('INC1'), issue('INC2')]);
  assert.deepEqual([foto.buscar('INC2').id, foto.buscar('INC9')], ['INC2', null]);
});

const conRemedy = (t, formularios, conexion) => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: new Date('2026-12-05T10:30:00') });
  const remedy = remedyFalso(formularios, conexion);
  const registrar = t.mock.fn();
  const fichero = path.join(carpetaTemporal(t), 'foto.json');
  fs.writeFileSync(fichero, JSON.stringify({ taken: TOMADA, issues: [issue('DEL-CSV')] }));
  return { remedy, registrar, foto: crearFoto(fichero, { remedy, registrar }) };
};
const deRemedy = (...numeros) => ({ 'HPD:IncidentInterface': () => numeros.map((numero) => ({ 'Incident Number': numero, Status: 'Assigned' })) });
const leidas = (remedy) => remedy.consultas.filter(([formulario]) => formulario === 'HPD:IncidentInterface').length;
const ids = (foto) => foto.leer().issues.map(({ id }) => id);

test('sin conexión con Remedy, la del CSV, y ponerla al día no pide nada', async (t) => {
  const { remedy, foto } = conRemedy(t, deRemedy('INC1'), { clave: null });
  await foto.alDia();
  assert.deepEqual([ids(foto), foto.buscar('DEL-CSV').id, remedy.consultas], [['DEL-CSV'], 'DEL-CSV', []]);
});

test('con Remedy, la lee al arrancar: hasta tenerla, vacía; después, la de Remedy, de ahora', async (t) => {
  const { remedy, foto } = conRemedy(t, deRemedy('INC1', 'INC2'));
  assert.deepEqual(foto.leer(), { taken: null, issues: [] });
  await foto.alDia();
  assert.deepEqual([foto.leer().taken, ids(foto), foto.buscar('INC2').id, foto.buscar('DEL-CSV'), leidas(remedy)], [new Date('2026-12-05T10:30:00').toISOString(), ['INC1', 'INC2'], 'INC2', null, 1]);
});

test('vale 5 minutos: hasta entonces no se vuelve a leer; después, al pedirla al día o sola, cada 5 minutos', async (t) => {
  const { remedy, foto } = conRemedy(t, deRemedy('INC1'));
  await foto.alDia();
  t.mock.timers.tick(5 * 60_000 - 1);
  await foto.alDia();
  assert.equal(leidas(remedy), 1);
  t.mock.timers.tick(1);
  await foto.alDia();
  assert.equal(leidas(remedy), 2);
  t.mock.timers.tick(5 * 60_000);
  await foto.alDia();
  assert.equal(leidas(remedy), 3);
});

test('dos que la piden al día a la vez esperan a la misma lectura', async (t) => {
  const { remedy, foto } = conRemedy(t, deRemedy('INC1'));
  await Promise.all([foto.alDia(), foto.alDia()]);
  assert.equal(leidas(remedy), 1);
});

test('otra conexión es otra foto: vacía hasta leerla, y se lee ya, sin esperar a que caduque', async (t) => {
  const conexion = { clave: 'http://remedy · ana' };
  const { remedy, foto } = conRemedy(t, deRemedy('INC1'), conexion);
  await foto.alDia();
  conexion.clave = 'http://remedy · luis';
  assert.deepEqual([foto.leer(), leidas(remedy)], [{ taken: null, issues: [] }, 2]);
  await foto.alDia();
  assert.deepEqual([ids(foto), leidas(remedy)], [['INC1'], 2]);
});

test('si Remedy falla sin foto de esa conexión, el error llega a quien la pide al día y, al arrancar, al registro', async (t) => {
  const fallo = Object.assign(new Error('No se llega a Remedy.'), { status: 503 });
  const { foto, registrar } = conRemedy(t, { 'HPD:IncidentInterface': () => { throw fallo; } });
  await assert.rejects(foto.alDia(), fallo);
  assert.deepEqual([registrar.mock.calls.map(({ arguments: [linea] }) => linea), ids(foto)], [['[sia] no se pudo leer Remedy: No se llega a Remedy.'], []]);
});

test('si Remedy falla con una foto de esa conexión, se sigue con ella y se dice en el registro', async (t) => {
  const respuestas = { 'HPD:IncidentInterface': () => [{ 'Incident Number': 'INC1', Status: 'Assigned' }] };
  const { foto, registrar } = conRemedy(t, respuestas);
  await foto.alDia();
  respuestas['HPD:IncidentInterface'] = () => { throw new Error('No se llega a Remedy.'); };
  t.mock.timers.tick(5 * 60_000);
  await foto.alDia();
  assert.deepEqual([ids(foto), registrar.mock.calls.map(({ arguments: [linea] }) => linea)], [['INC1'], ['[sia] no se pudo leer Remedy, sigue la foto anterior: No se llega a Remedy.']]);
});

test('el reloj de los 5 minutos no retiene el bridge al cerrarlo', (t) => {
  const soltar = t.mock.fn();
  const reloj = t.mock.method(globalThis, 'setInterval', () => ({ unref: soltar }));
  crearFoto(path.join(carpetaTemporal(t), 'foto.json'), { remedy: remedyFalso({}, { clave: null }), registrar: () => {} });
  assert.deepEqual([reloj.mock.calls.map(({ arguments: [, cada] }) => cada), soltar.mock.callCount()], [[5 * 60_000], 1]);
});

test('sin Remedy, ponerla al día no cambia nada: es la del CSV', async (t) => {
  const foto = fotoCon(t, [issue('INC1')]);
  await foto.alDia();
  assert.deepEqual(ids(foto), ['INC1']);
});

test('caducar: la foto de Remedy se vuelve a leer al pedirla al día, aunque no hayan pasado 5 minutos', async (t) => {
  const { remedy, foto } = conRemedy(t, deRemedy('INC1'));
  foto.caducar();
  await foto.alDia();
  foto.caducar();
  assert.deepEqual([ids(foto), leidas(remedy)], [['INC1'], 1]);
  await foto.alDia();
  assert.deepEqual([ids(foto), leidas(remedy)], [['INC1'], 2]);
});

test('caducar sin Remedy no cambia nada: es la del CSV', (t) => {
  const foto = fotoCon(t, [issue('INC1')]);
  foto.caducar();
  assert.deepEqual(ids(foto), ['INC1']);
});

test('de Remedy: si la foto sale de Remedy, por tener conexión con él', (t) => {
  const conexion = { clave: 'http://remedy · ana' };
  const { foto } = conRemedy(t, deRemedy('INC1'), conexion);
  const deRemedyAhora = foto.deRemedy();
  conexion.clave = null;
  assert.deepEqual([deRemedyAhora, foto.deRemedy(), fotoCon(t, []).deRemedy()], [true, false, false]);
});
