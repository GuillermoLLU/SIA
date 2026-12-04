import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ejecutar, explicar, sinConector, vaciosANada } from '../ayudantes-snowflake.js';
import { SESION } from '../constantes-consulta.js';
import { crear, sdkFalso, todas } from './ayudantes-snowflake.js';
import { AVISOS, CONFIG } from './constantes.js';

test('conecta por SSO con el usuario de la persona, fija el formato de fechas y trae las filas como texto', async () => {
  const { sdk, log } = sdkFalso({ rows: [{ INCIDENTNUMBER: 'INC1', NOTES: null }, { INCIDENTNUMBER: 'INC2', NOTES: 'x' }] });
  let total = null, conectada = 0;
  const filas = crear({ cargarConector: async () => sdk }).filas('SELECT 1', ['2026-01-01 00:00:00.000'], { alConectar: () => conectada++, alSaberCuantas: (n) => { total = n; } });
  assert.deepEqual(await todas(filas), [{ INCIDENTNUMBER: 'INC1', NOTES: '' }, { INCIDENTNUMBER: 'INC2', NOTES: 'x' }]);
  assert.deepEqual([total, conectada], [2, 1]);
  assert.deepEqual(log.opts, { account: 'INDITEX-INDITEX', username: CONFIG.user, role: CONFIG.role, warehouse: CONFIG.warehouse,
    authenticator: 'EXTERNALBROWSER', clientStoreTemporaryCredential: true, representNullAsStringNull: false });
  assert.deepEqual(log.sql, [...SESION, 'SELECT 1']);
  assert.deepEqual([log.binds, log.fetchAsString, log.destroyed], [['2026-01-01 00:00:00.000'], ['Date', 'Number'], 1]);
});

test('sin usuario configurado: 400 y no se carga el conector', async () => {
  let cargado = false;
  const sf = crear({ cargarConector: async () => { cargado = true; }, configuracion: () => ({ ...CONFIG, user: '' }) });
  await assert.rejects(todas(sf.filas('SELECT 1', [], AVISOS)), (e) => e.status === 400 && e.message === 'Configura tu usuario de Snowflake en Configuración → Snowflake.');
  assert.equal(cargado, false);
});

test('fuera de la VPN: lo dice antes, sin cargar el conector ni abrir el navegador', async () => {
  let cargado = false;
  const sf = crear({ cargarConector: async () => { cargado = true; }, enLaVpn: async () => false });
  await assert.rejects(todas(sf.filas('SELECT 1', [], AVISOS)), (e) => e.status === 503 && e.code === 'vpn' && e.message === explicar({ code: 'ENOTFOUND' }).message);
  assert.equal(cargado, false);
});

test('un fallo al conectar o a mitad de la consulta: su explicación, y la conexión se cierra', async () => {
  const a = sdkFalso({ connectError: Object.assign(new Error('Authentication attempt rejected'), { code: '390202' }) });
  await assert.rejects(todas(crear({ cargarConector: async () => a.sdk }).filas('SELECT 1', [], AVISOS)), /actualiza SIA/);
  assert.equal(a.log.destroyed, 1);
  const b = sdkFalso({ queryError: Object.assign(new Error('Object does not exist or not authorized'), { code: '002003' }) });
  await assert.rejects(todas(crear({ cargarConector: async () => b.sdk }).filas('SELECT 1', [], AVISOS)), (e) => e.status === 503 && /rol/.test(e.message));
  assert.equal(b.log.destroyed, 1);
});

test('un fallo que ya trae su estado sale tal cual', async () => {
  const propio = Object.assign(new Error('ya explicado'), { status: 409 });
  const a = sdkFalso({ connectError: propio });
  await assert.rejects(todas(crear({ cargarConector: async () => a.sdk }).filas('SELECT 1', [], AVISOS)), (e) => e === propio);
});

test('sin los certificados del cliente: relee los del sistema para que la siguiente actualización valga sin reiniciar', async () => {
  let releidos = 0;
  const releerCertificados = async () => { releidos++; };
  const a = sdkFalso({ connectError: new Error('self-signed certificate in certificate chain') });
  await assert.rejects(todas(crear({ cargarConector: async () => a.sdk, releerCertificados }).filas('SELECT 1', [], AVISOS)), /vuelve a actualizar/);
  const b = sdkFalso({ connectError: Object.assign(new Error('getaddrinfo'), { code: 'ENOTFOUND' }) });
  await assert.rejects(todas(crear({ cargarConector: async () => b.sdk, releerCertificados }).filas('SELECT 1', [], AVISOS)), /VPN/);
  assert.equal(releidos, 1);
});

test('si releer los certificados falla, se apunta en el registro y se explica igual', async () => {
  const lineas = [];
  const a = sdkFalso({ connectError: new Error('self-signed certificate in certificate chain') });
  const sf = crear({ cargarConector: async () => a.sdk, releerCertificados: async () => { throw new Error('sin permiso'); }, registrar: (l) => lineas.push(l) });
  await assert.rejects(todas(sf.filas('SELECT 1', [], AVISOS)), (e) => e.code === 'certs');
  assert.deepEqual(lineas, ['[sia] no se han releído los certificados: sin permiso']);
});

test('explicar: cada error en lo que se puede hacer', () => {
  assert.match(explicar({ code: '000606' }).message, /warehouse/);
  assert.match(explicar({ code: '401001' }).message, /VPN/);
  assert.match(explicar({ code: 'ENOTFOUND', message: 'getaddrinfo' }).message, /red/);
  assert.match(explicar({ message: 'connect ETIMEDOUT 1.2.3.4' }).message, /VPN/);
  assert.equal(explicar({ code: 'ENOTFOUND' }).code, 'vpn');
  const certs = explicar({ message: 'self-signed certificate in certificate chain' }, 'https://guia.example');
  assert.deepEqual([certs.status, certs.code, certs.help], [503, 'certs', { url: 'https://guia.example' }]);
  assert.match(certs.message, /certificados del cliente.*inicio de sesión.*vuelve a actualizar\. No hace falta reiniciar SIA/);
  assert.doesNotMatch(certs.message, /https:/);
  assert.match(explicar({ message: 'self-signed certificate in certificate chain' }).message, /soporte/);
  assert.deepEqual([explicar({ code: '1', message: 'otro' }).message, explicar({ code: '1' }).status], ['Snowflake: otro', 503]);
  assert.equal(explicar(undefined).message, 'Snowflake: error desconocido');
});

test('si el conector no carga, 503 con lo que hay que hacer; si es otro fallo, lo dice', async () => {
  const falta = Object.assign(new Error("Cannot find package 'snowflake-sdk'"), { code: 'ERR_MODULE_NOT_FOUND' });
  await assert.rejects(todas(crear({ cargarConector: async () => { throw falta; } }).filas('SELECT 1', [], AVISOS)), (e) => e.status === 503 && /npm install/.test(e.message));
  assert.match(sinConector(new Error('snowflake-sdk roto')).message, /npm install/);
  assert.match(sinConector(Object.assign(new Error('Cannot find package x'), { code: 'ERR_MODULE_NOT_FOUND' })).message, /npm install/);
  assert.equal(sinConector(new Error('otro')).message, 'No se pudo cargar el conector de Snowflake: otro');
  assert.equal(sinConector(undefined).message, 'No se pudo cargar el conector de Snowflake: error desconocido');
});

test('ejecutar: una sentencia que falla rechaza con su error', async () => {
  const fallo = new Error('sin permiso');
  await assert.rejects(ejecutar({ execute: ({ complete }) => complete(fallo) }, 'ALTER SESSION'), (e) => e === fallo);
});

test('vaciosANada: solo lo que no tiene valor pasa a texto vacío; un cero o un falso se quedan', () => {
  assert.deepEqual(vaciosANada({ a: null, b: undefined, c: 0, d: false, e: 'x' }), { a: '', b: '', c: 0, d: false, e: 'x' });
});
