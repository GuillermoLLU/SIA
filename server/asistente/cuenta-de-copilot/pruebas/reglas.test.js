import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estadoDe } from '../reglas.js';
import { usoDe } from './ayudantes.js';
import { AHORA, ANA, CHAT, CUPOS, SIN_SESION, USO } from './constantes.js';

test('con sesión: quién, y lo gastado del cupo que tenga tope', () => {
  assert.deepEqual(estadoDe(ANA, CUPOS, AHORA), { ok: true, loggedIn: true, login: 'ana', via: null, usage: USO });
});

for (const cuenta of [{ isAuthenticated: false, login: 'ana' }, {}, null, undefined]) {
  test(`con ${JSON.stringify(cuenta)} no hay sesión`, () => assert.deepEqual(estadoDe(cuenta, CUPOS, AHORA), SIN_SESION));
}

for (const [authType, via] of [['gh-cli', 'la sesión de gh'], ['env', 'una variable de entorno'], ['token', 'un token'], ['api-key', 'una clave de API'], ['user', null], ['', null], [undefined, null]]) {
  test(`la vía ${authType} se dice «${via}»`, () => assert.equal(estadoDe({ ...ANA, authType }, null, AHORA).via, via));
}

for (const login of ['', null, undefined]) {
  test(`sin nombre (${JSON.stringify(login)}) no se dice quién`, () => assert.equal(estadoDe({ ...ANA, login }, null, AHORA).login, null));
}

for (const cupos of [null, undefined, {}, { quotaSnapshots: null }, { quotaSnapshots: {} }]) {
  test(`con los cupos ${JSON.stringify(cupos)} no se dice lo gastado`, () => assert.equal(estadoDe(ANA, cupos, AHORA).usage, null));
}

test('en los planes de pago cuentan las peticiones premium', () => {
  assert.equal(usoDe(CHAT, { ...CHAT, entitlementRequests: 300 }).total, 300);
});

for (const cupo of [null, { ...CHAT, isUnlimitedEntitlement: true }, { ...CHAT, entitlementRequests: 0 }, { ...CHAT, entitlementRequests: undefined }]) {
  test(`un cupo sin tope (${JSON.stringify(cupo)}) no se enseña`, () => assert.equal(usoDe(cupo), null));
}

test('un tope que llega como texto es un número', () => assert.equal(usoDe({ ...CHAT, entitlementRequests: '200' }).total, 200));

test('un tope que no es un número no se enseña', () => assert.equal(usoDe({ ...CHAT, entitlementRequests: 'x' }), null));

test('un tope de una petición se enseña', () => assert.equal(usoDe({ ...CHAT, entitlementRequests: 1 }).total, 1));

for (const [queda, gastado] of [[100, 0], [0, 100], [85.4, 15], [85.6, 14], [84.5, 16], ['x', 100], [-10, 100], [150, 0], [undefined, 100], ['50', 50]]) {
  test(`si queda el ${queda} % se ha gastado el ${gastado} %`, () => assert.equal(usoDe({ ...CHAT, remainingPercentage: queda }).usedPercent, gastado));
}

for (const [usadas, dichas] of [[0, 0], [undefined, 0], ['7', 7], ['x', 0]]) {
  test(`${JSON.stringify(usadas)} peticiones usadas son ${dichas}`, () => assert.equal(usoDe({ ...CHAT, usedRequests: usadas }).used, dichas));
}

for (const [fecha, renueva] of [[new Date(AHORA).toISOString(), null], [new Date(AHORA + 1).toISOString(), AHORA + 1], [new Date(AHORA - 1).toISOString(), null], ['', null], [undefined, null], ['mañana', null]]) {
  test(`con la fecha ${JSON.stringify(fecha)} se renueva ${renueva}`, () => assert.equal(usoDe({ ...CHAT, resetDate: fecha }).resetsAt, renueva));
}
