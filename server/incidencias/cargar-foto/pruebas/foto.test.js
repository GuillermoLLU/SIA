import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fila } from '../../compartido/pruebas/ayudantes.js';
import { comprobarColumnas, crearFotoDelCsv, cuenta, diaAntes, fotoDelCsv, intentar, masReciente } from '../ayudantes-foto.js';
import { problemaDeLaCarga } from '../ayudantes.js';
import { COLUMNAS } from '../constantes.js';
import { apuntando, csvDe, enTrozos } from './ayudantes.js';
import { AHORA } from './constantes.js';

test('cuentan las abiertas del grupo y las resueltas o cerradas en la semana anterior a la foto', () => {
  const foto = crearFotoDelCsv(AHORA);
  [fila({ INCIDENTNUMBER: 'INC1' }),
    fila({ INCIDENTNUMBER: 'INC2', STATUS: 'PENDING', REPORTEDDATE: '2026-09-01 08:00:00' }),
    fila({ INCIDENTNUMBER: 'INC3', STATUS: 'IN_PROGRESS' }),
    fila({ INCIDENTNUMBER: 'INC4', STATUS: 'RESOLVED', LASTRESOLUTIONDATE: '2026-10-14 00:00:00' }),
    fila({ INCIDENTNUMBER: 'INC5', STATUS: 'CLOSED', LASTRESOLUTIONDATE: '2026-10-13 23:59:00' }),
    fila({ INCIDENTNUMBER: 'INC6', STATUS: 'CANCELLED', LASTRESOLUTIONDATE: '2026-10-20 08:00:00' }),
    fila({ INCIDENTNUMBER: 'INC7', ASSIGNEDGROUP: ' AYS SOPORTE ' }),
    fila({ INCIDENTNUMBER: 'INC8', ASSIGNEDGROUP: 'OTRO GRUPO', LASTMODIFIEDDATE: '2026-10-21 23:00:00' }),
  ].forEach(foto.anadir);
  const { taken, issues } = foto.cerrar();
  assert.equal(taken, new Date('2026-10-21T13:10:00').toISOString());
  assert.deepEqual(issues.map(({ id }) => id), ['INC1', 'INC2', 'INC3', 'INC4', 'INC7']);
});

test('la hora de la foto es la del dato más reciente, también si es una resolución', () => {
  const foto = crearFotoDelCsv(AHORA);
  foto.anadir(fila({ INCIDENTNUMBER: 'INC1' }));
  foto.anadir(fila({ INCIDENTNUMBER: 'INC2', STATUS: 'RESOLVED', LASTRESOLUTIONDATE: '2026-10-21 18:30:00' }));
  assert.equal(foto.cerrar().taken, new Date('2026-10-21T18:30:00').toISOString());
});

test('las resueltas de hace más de un mes no se guardan aunque la foto sea de entonces', () => {
  const foto = crearFotoDelCsv(AHORA);
  foto.anadir(fila({ INCIDENTNUMBER: 'INC1', STATUS: 'RESOLVED', REPORTEDDATE: '2026-09-01 09:00:00', LASTMODIFIEDDATE: '2026-09-21 09:00:00', LASTRESOLUTIONDATE: '2026-09-21 09:00:00' }));
  foto.anadir(fila({ INCIDENTNUMBER: 'INC2', STATUS: 'RESOLVED', REPORTEDDATE: '2026-09-01 09:00:00', LASTMODIFIEDDATE: '2026-09-22 09:00:00', LASTRESOLUTIONDATE: '2026-09-22 09:00:00' }));
  assert.deepEqual(foto.cerrar().issues.map(({ id }) => id), ['INC2']);
});

test('sin las columnas de la consulta, 400 con las que faltan', () => {
  const { WORKLOG_DETAIL, AUDIT_DETAIL, ...sinDos } = fila();
  assert.deepEqual([WORKLOG_DETAIL, AUDIT_DETAIL], ['', '']);
  assert.throws(() => crearFotoDelCsv(AHORA).anadir({ ...sinDos, ASSIGNEDGROUP: 'OTRO' }), { status: 400, message: 'Ese CSV no es el de la consulta de incidencias: le falta AUDIT_DETAIL, WORKLOG_DETAIL.' });
});

test('sin incidencias del grupo, 400', () => {
  const foto = crearFotoDelCsv(AHORA);
  foto.anadir(fila({ ASSIGNEDGROUP: 'OTRO' }));
  assert.throws(() => foto.cerrar(), { status: 400, message: 'Ese CSV no tiene incidencias del grupo AYS SOPORTE.' });
});

test('el día de antes, con el cambio de mes y de año', () => assert.deepEqual([diaAntes('2026-10-22T09:00', 7), diaAntes('2026-03-01T00:00', 1), diaAntes(new Date('2026-01-05T09:00:00'), 30)], ['2026-10-15', '2026-02-28', '2025-12-06']));

test('las columnas: todas, o el error con las que faltan', () => {
  assert.equal(comprobarColumnas(Object.fromEntries(COLUMNAS.map((columna) => [columna, '']))), undefined);
  assert.throws(() => comprobarColumnas({ INCIDENTNUMBER: '' }), { status: 400, message: `Ese CSV no es el de la consulta de incidencias: le falta ${COLUMNAS.slice(1).join(', ')}.` });
});

test('lo más reciente de lo visto y de una issue', () => assert.deepEqual([
  masReciente('', { reported: '2026-10-01 09:00', modified: '2026-10-02 09:00', resolved: '' }),
  masReciente('2026-10-05 00:00', { reported: '2026-10-01 09:00', modified: '2026-10-02 09:00', resolved: '2026-10-03 09:00' }),
  masReciente('2026-10-01 00:00', { reported: '2026-10-01 09:00', modified: '', resolved: '2026-10-06 09:00' }),
  masReciente('', { reported: '2026-10-09 09:00', modified: '2026-10-02 09:00', resolved: '' }),
], ['2026-10-02 09:00', '2026-10-05 00:00', '2026-10-06 09:00', '2026-10-09 09:00']));

for (const [estado, resuelta, cuentaSi] of [['ASSIGNED', '', true], ['IN_PROGRESS', '', true], ['PENDING', '', true], ['RESOLVED', '2026-10-15', true], ['CLOSED', '2026-10-15 00:00', true], ['RESOLVED', '2026-10-14 23:59', false], ['CANCELLED', '2026-10-20', false]]) {
  test(`una ${estado} resuelta el «${resuelta}» ${cuentaSi ? 'cuenta' : 'no cuenta'} desde el 2026-10-15`, () => assert.equal(cuenta({ status: estado, resolved: resuelta }, '2026-10-15'), cuentaSi));
}

test('intentar: null si va bien, el error si falla', () => {
  const error = new Error('x');
  assert.deepEqual([intentar(() => 1), intentar(() => { throw error; })], [null, error]);
});

test('el CSV por trozos, cortado por cualquier sitio', async () => {
  const texto = csvDe({ INCIDENTNUMBER: 'INC2', ASSIGNEDGROUP: 'OTRO' }, { INCIDENTNUMBER: 'INC1' });
  assert.deepEqual((await fotoDelCsv(enTrozos(texto.slice(0, 100), texto.slice(100)), AHORA)).issues.map(({ id }) => id), ['INC1']);
});

test('un CSV que no vale se lee hasta el final y da su error', async () => {
  const leidos = [];
  await assert.rejects(fotoDelCsv(apuntando(leidos, 'A,B\n', '1,2\n', '3,4\n'), AHORA), { status: 400, message: /^Ese CSV no es el de la consulta de incidencias/ });
  assert.equal(leidos.length, 3);
});

test('un CSV sin filas no tiene incidencias del grupo', async () => {
  await assert.rejects(fotoDelCsv(enTrozos(COLUMNAS.join(',')), AHORA), { status: 400, message: 'Ese CSV no tiene incidencias del grupo AYS SOPORTE.' });
});

for (const [nombre, enMarcha, problema, conRemedy = false] of [
  ['issues.csv', false, null],
  ['ISSUES.CSV', false, null],
  ['a'.repeat(196) + '.csv', false, null],
  ['a'.repeat(197) + '.csv', false, { estado: 400, error: 'Elige un fichero .csv.' }],
  ['issues.csv', true, { estado: 409, error: 'Ya se está cargando un CSV: espera a que termine.' }],
  ['issues.csv', false, { estado: 409, error: 'Las issues salen de Remedy (⚙️ Configuración → Conexiones): para usar un CSV, deja Remedy sin configurar y el Sandbox apagado.' }, true],
  ['issues.csv', true, { estado: 409, error: 'Las issues salen de Remedy (⚙️ Configuración → Conexiones): para usar un CSV, deja Remedy sin configurar y el Sandbox apagado.' }, true],
  ['issues.txt', false, { estado: 400, error: 'Elige un fichero .csv.' }, true],
  ['issues.txt', false, { estado: 400, error: 'Elige un fichero .csv.' }],
  ['issues.txt', true, { estado: 400, error: 'Elige un fichero .csv.' }],
  ['../issues.csv', false, { estado: 400, error: 'Elige un fichero .csv.' }],
  ['', false, { estado: 400, error: 'Elige un fichero .csv.' }],
]) {
  test(`cargar «${nombre.slice(0, 20)}» (${nombre.length})${enMarcha ? ' con otra en marcha' : ''}${conRemedy ? ' con Remedy' : ''}: ${problema?.estado ?? 'vale'}`, () => assert.deepEqual(problemaDeLaCarga(nombre, enMarcha, conRemedy), problema));
}

test('del CSV se guarda lo resuelto del último mes y, de ello, lo de la semana de la foto', async () => {
  const texto = csvDe({ INCIDENTNUMBER: 'INC1', STATUS: 'RESOLVED', LASTMODIFIEDDATE: '2026-09-22 09:00:00', LASTRESOLUTIONDATE: '2026-09-22 09:00:00', REPORTEDDATE: '2026-09-01 09:00:00' }, { INCIDENTNUMBER: 'INC2', STATUS: 'RESOLVED', LASTMODIFIEDDATE: '2026-09-21 09:00:00', LASTRESOLUTIONDATE: '2026-09-21 09:00:00', REPORTEDDATE: '2026-09-01 09:00:00' });
  assert.deepEqual((await fotoDelCsv(enTrozos(texto), AHORA)).issues.map(({ id }) => id), ['INC1']);
});
