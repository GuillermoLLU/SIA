import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { csvCon, csvDe } from './ayudantes.js';
import { CON_TIPO_Y_PRODUCTO } from './constantes.js';

test('quien tiene Issues carga el CSV de la consulta y la foto queda en el workspace', E2E, async (t) => {
  const { api, token, casa } = await abrirConIncidencias(t);
  const respuesta = await fetch(`${api}/issues/csv?name=consulta.csv`, { method: 'POST', headers: { 'X-SIA-Auth': token }, body: csvDe({ INCIDENTNUMBER: 'INC7' }) });
  assert.deepEqual([respuesta.status, await respuesta.json()], [200, { meta: { file: 'consulta.csv', taken: new Date('2026-10-21T13:10:00').toISOString(), issues: 1 } }]);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(casa(), 'workspace', 'issues', 'foto.json'), 'utf8')).issues.map(({ id }) => id), ['INC7']);
});

test('con el tipo y la categorización de producto en la consulta, la foto los guarda; sin ellos, quedan vacíos', E2E, async (t) => {
  const { api, token, casa } = await abrirConIncidencias(t);
  const cargar = (cuerpo) => fetch(`${api}/issues/csv?name=consulta.csv`, { method: 'POST', headers: { 'X-SIA-Auth': token }, body: cuerpo });
  const issue = () => JSON.parse(fs.readFileSync(path.join(casa(), 'workspace', 'issues', 'foto.json'), 'utf8')).issues[0];
  assert.equal((await cargar(csvCon(CON_TIPO_Y_PRODUCTO.columnas, CON_TIPO_Y_PRODUCTO.fila))).status, 200);
  assert.deepEqual([issue().service, issue().product], [CON_TIPO_Y_PRODUCTO.fila.SERVICETYPE, CON_TIPO_Y_PRODUCTO.producto]);
  assert.equal((await cargar(csvDe({ INCIDENTNUMBER: 'INC7' }))).status, 200);
  assert.deepEqual([issue().service, issue().product], ['', { warehouse: '', sga: '', system: '', name: '' }]);
});
