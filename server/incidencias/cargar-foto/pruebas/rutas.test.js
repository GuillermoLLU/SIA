import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal, remedyFalso, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaCargarFoto } from '../rutas.js';
import { cargar, csvDe, cuerpoLento } from './ayudantes.js';

const SIN_REMEDY = remedyFalso({}, { clave: null });

test('con Remedy conectado, un CSV se rechaza con un 409 y no guarda nada', async (t) => {
  const fichero = path.join(carpetaTemporal(t), 'foto.json');
  const url = await servirComo(t, rutaCargarFoto(fichero, remedyFalso({})));
  assert.deepEqual([await cargar(url, 'a.csv', csvDe({})), fs.existsSync(fichero)], [{ status: 409, body: { error: 'Las issues salen de Remedy (⚙️ Configuración → Conexiones): para usar un CSV, deja Remedy sin configurar y el Sandbox apagado.' } }, false]);
});

test('carga el CSV, guarda la foto en su fichero y dice de cuándo es y cuántas tiene', async (t) => {
  const fichero = path.join(carpetaTemporal(t), 'issues', 'foto.json');
  const url = await servirComo(t, rutaCargarFoto(fichero, SIN_REMEDY));
  const taken = new Date('2026-10-21T13:10:00').toISOString();
  assert.deepEqual(await cargar(url, 'consulta ñ.csv', csvDe({ INCIDENTNUMBER: 'INC1' }, { INCIDENTNUMBER: 'INC2', ASSIGNEDGROUP: 'OTRO' })), { status: 200, body: { meta: { file: 'consulta ñ.csv', taken, issues: 1 } } });
  const guardada = JSON.parse(fs.readFileSync(fichero, 'utf8'));
  assert.deepEqual([guardada.taken, guardada.issues.map(({ id }) => id), fs.existsSync(`${fichero}.tmp`)], [taken, ['INC1'], false]);
});

for (const [caso, nombre, cuerpo, respuesta] of [
  ['un fichero que no es .csv', 'issues.txt', csvDe({}), { status: 400, body: { error: 'Elige un fichero .csv.' } }],
  ['un CSV que no es el de la consulta', 'issues.csv', 'A,B\n1,2\n', { status: 400, body: { error: 'Ese CSV no es el de la consulta de incidencias: le falta INCIDENTNUMBER, SUMMARY, TAGS, PRIORITY, STATUS, STATUSREASON, ASSIGNEE, ASSIGNEDGROUP, REPORTEDDATE, LASTMODIFIEDDATE, LASTRESOLUTIONDATE, NOTES, CATEGORIZATIONTIER1, CATEGORIZATIONTIER2, CATEGORIZATIONTIER3, RESOLUTION, VENDORTICKETNUMBER, CHILDREQUEST, LINKREMEDY, AUDIT_DETAIL, WORKLOG_DETAIL.' } }],
  ['un CSV sin incidencias del grupo', 'issues.csv', csvDe({ ASSIGNEDGROUP: 'OTRO' }), { status: 400, body: { error: 'Ese CSV no tiene incidencias del grupo AYS SOPORTE.' } }],
]) {
  test(`${caso} se rechaza y no guarda nada`, async (t) => {
    const fichero = path.join(carpetaTemporal(t), 'foto.json');
    const url = await servirComo(t, rutaCargarFoto(fichero, SIN_REMEDY));
    assert.deepEqual(await cargar(url, nombre, cuerpo), respuesta);
    assert.equal(fs.existsSync(fichero), false);
  });
}

test('sin nombre, se rechaza', async (t) => {
  const url = await servirComo(t, rutaCargarFoto(path.join(carpetaTemporal(t), 'foto.json'), SIN_REMEDY));
  const respuesta = await fetch(url, { method: 'POST', body: csvDe({}) });
  assert.deepEqual([respuesta.status, await respuesta.json()], [400, { error: 'Elige un fichero .csv.' }]);
});

test('mientras se carga uno, otro espera su turno con un 409; al acabar, se puede cargar otro', async (t) => {
  const url = await servirComo(t, rutaCargarFoto(path.join(carpetaTemporal(t), 'foto.json'), SIN_REMEDY));
  const lento = cuerpoLento(csvDe({ INCIDENTNUMBER: 'INC1' }));
  const primero = cargar(url, 'a.csv', lento.cuerpo);
  await t.waitFor(async () => assert.equal((await cargar(url, 'b.csv', csvDe({}))).status, 409));
  lento.seguir();
  assert.equal((await primero).status, 200);
  assert.equal((await cargar(url, 'c.csv', csvDe({ INCIDENTNUMBER: 'INC2' }))).body.meta.issues, 1);
});

test('si no puede guardar la foto, falla sin detalles y deja cargar otra', async (t) => {
  const carpeta = carpetaTemporal(t);
  fs.writeFileSync(path.join(carpeta, 'issues'), 'no es una carpeta');
  const url = await servirComo(t, rutaCargarFoto(path.join(carpeta, 'issues', 'foto.json'), SIN_REMEDY));
  const registro = t.mock.method(console, 'error', () => {});
  assert.deepEqual(await cargar(url, 'a.csv', csvDe({})), { status: 500, body: { error: 'Error interno.' } });
  assert.deepEqual([await cargar(url, 'a.csv', csvDe({})), registro.mock.callCount()], [{ status: 500, body: { error: 'Error interno.' } }, 2]);
});
