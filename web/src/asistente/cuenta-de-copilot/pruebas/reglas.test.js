import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tarjetaDe, textoDelUso } from '../ayudantes-reglas.js';
import { ANA, SIN_SESION, USO } from './constantes.js';

const AHORA = Date.parse('2026-11-16T10:00:00Z');

for (const [login, via, texto] of [['ana', null, 'ana'], ['ana', 'la sesión de gh', 'ana · por la sesión de gh'], [null, null, 'Sesión iniciada'], ['', '', 'Sesión iniciada'], [null, 'un token', 'Sesión iniciada · por un token']]) {
  test(`con sesión de ${login} por ${via} dice «${texto}»`, () => {
    assert.deepEqual(tarjetaDe({ ...ANA, login, via }), { texto, clase: '', insignia: 'Conectado', deInsignia: 'ok', boton: 'Cambiar de cuenta' });
  });
}

test('sin sesión lleva a iniciarla', () => {
  assert.deepEqual(tarjetaDe(SIN_SESION), { texto: 'Copilot no tiene sesión: inicia sesión para abrir chats.', clase: '', insignia: 'Sin sesión', deInsignia: 'bad', boton: 'Iniciar sesión' });
});

test('sin poder comprobarla dice el motivo', () => {
  assert.deepEqual(tarjetaDe({ ok: false, loggedIn: false, error: 'No está.' }), { texto: 'No está.', clase: 'bad', insignia: 'Sin comprobar', deInsignia: '', boton: 'Iniciar sesión' });
});

for (const [resetsAt, cuando] of [[null, ''], [AHORA, ''], [AHORA - 1, ''], [AHORA + 1, ' · se renueva el 16 de noviembre'], [Date.parse('2026-12-01T12:00:00Z'), ' · se renueva el 1 de diciembre']]) {
  test(`lo gastado, renovándose ${resetsAt}`, () => assert.equal(textoDelUso({ ...USO, resetsAt }, AHORA), `30 de 200 peticiones (15 %)${cuando}`));
}

test('sin gastar nada', () => assert.equal(textoDelUso({ used: 0, total: 1, usedPercent: 0, resetsAt: null }, AHORA), '0 de 1 peticiones (0 %)'));
