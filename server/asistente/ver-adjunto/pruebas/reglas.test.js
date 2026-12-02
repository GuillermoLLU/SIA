import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tipoDe } from '../ayudantes.js';

for (const [nombre, tipo] of [['1-a.png', 'image/png'], ['1-a.csv', 'text/csv; charset=utf-8'], ['1-a.pdf', 'application/pdf'], ['1-a.html', 'text/html; charset=utf-8'], ['1-a.exe', 'application/octet-stream'], ['1-a.', 'application/octet-stream'], ['1-a', 'application/octet-stream'], ['', 'application/octet-stream']]) {
  test(`${JSON.stringify(nombre)} es ${tipo}`, () => assert.equal(tipoDe(nombre), tipo));
}
