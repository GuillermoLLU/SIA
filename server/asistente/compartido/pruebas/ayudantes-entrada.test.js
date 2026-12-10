import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codigoDe, motivoDeSalida } from '../ayudantes-entrada.js';
import { DICHO } from './constantes.js';

for (const [dicho, url, code] of [
  [DICHO, 'https://github.com/login/device', 'AB12-CD34'],
  ['', null, null],
  ['Starting…', null, null],
  ['visita "https://github.com/login/device".', 'https://github.com/login/device', null],
  ["visita 'https://github.com/a'", 'https://github.com/a', null],
  ['(https://github.com/a)', 'https://github.com/a', null],
  ['http://github.com/a', null, null],
  ['https://una.test y https://otra.test', 'https://una.test', null],
  ['0A9Z-0A9Z y BBBB-BBBB', null, '0A9Z-0A9Z'],
  ['ab12-cd34', null, null],
  ['AB12CD34', null, null],
  ['XAB12-CD34', null, null],
  ['AB12-CD34X', null, null],
  ['AB1-CD34 AB12-CD3', null, null],
  ['A@12-CD34 A[12-CD34 A/12-CD34 A:12-CD34 a.12-CD34', null, null],
  ['AB12-C@34 AB12-C[34 AB12-C/34 AB12-C:34 AB12-C.34', null, null],
  ['https:/una.test https:// ', null, null],
]) {
  test(`de ${JSON.stringify(dicho.slice(0, 40))} salen ${url} y ${code}`, () => assert.deepEqual(codigoDe(dicho), { url, code }));
}

for (const [dicho, codigo, motivo] of [
  ['Error: the device code has expired\n', 1, 'Error: the device code has expired'],
  ['login failed\n', 1, 'login failed'],
  ['access denied', 1, 'access denied'],
  ['code expired', 1, 'code expired'],
  ['INVALID code', 1, 'INVALID code'],
  ['error uno\n  error dos  \notra cosa', 1, 'error dos'],
  ['', 1, 'El login terminó con código 1.'],
  ['erro fai denie expire invali', 1, 'El login terminó con código 1.'],
  ['rror ail enied xpired nvalid', 1, 'El login terminó con código 1.'],
  ['sin más', null, 'El login terminó con código null.'],
  [`error ${'x'.repeat(294)}`, 1, `error ${'x'.repeat(294)}`],
  [`error ${'x'.repeat(295)}`, 1, `error ${'x'.repeat(294)}`],
]) {
  test(`al salir diciendo ${JSON.stringify(dicho.slice(0, 40))} (${dicho.length}) el motivo es «${motivo.slice(0, 40)}»`, () => assert.equal(motivoDeSalida(dicho, codigo), motivo));
}
