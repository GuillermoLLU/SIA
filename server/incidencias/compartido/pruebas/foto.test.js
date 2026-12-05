import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { crearFoto } from '../foto.js';
import { carpetaTemporal, fotoCon, issue } from './ayudantes.js';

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
