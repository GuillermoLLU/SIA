import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nuevaSesion, sesionDe, sesionesVivas } from '../sesiones.js';
import { DOCE_HORAS, TREINTA_DIAS } from './constantes.js';

test('una sesión sin «Mantener» dura 12 h y con él, 30 días; solo se guarda la huella del token', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const corta = nuevaSesion({ userId: 'u1', refreshToken: 'r1', remember: false });
  const larga = nuevaSesion({ userId: 'u1', refreshToken: 'r2', remember: true });
  assert.equal(corta.session.expires, 1_000_000 + DOCE_HORAS);
  assert.equal(larga.session.expires, 1_000_000 + TREINTA_DIAS);
  assert.match(larga.token, /^[\w-]{43}$/);
  assert.match(larga.session.hash, /^[0-9a-f]{64}$/);
  assert.equal(JSON.stringify(larga.session).includes(larga.token), false);
  assert.notEqual(corta.token, larga.token);
});

test('una sesión se encuentra por su token mientras no caduca', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const corta = nuevaSesion({ userId: 'u1', refreshToken: 'r1', remember: false });
  const larga = nuevaSesion({ userId: 'u1', refreshToken: 'r2', remember: true });
  const todas = [corta.session, larga.session];
  assert.equal(sesionDe(todas, larga.token).refreshToken, 'r2');
  t.mock.timers.tick(DOCE_HORAS);
  assert.equal(sesionDe(todas, corta.token), null);
  assert.equal(sesionDe(todas, larga.token).userId, 'u1');
});

for (const token of ['otro', '', undefined, null, 42]) {
  test(`un token que no es de ninguna sesión no da nada: ${JSON.stringify(token)}`, () => {
    const { session } = nuevaSesion({ userId: 'u1', refreshToken: 'r1', remember: false });
    assert.equal(sesionDe([session], token), null);
  });
}

test('solo valen las sesiones bien formadas, con refresh token y sin caducar', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const buena = { hash: 'h', userId: 'x', refreshToken: 'r', expires: 1_000_001 };
  assert.deepEqual(sesionesVivas([buena, null, { ...buena, hash: 1 }, { ...buena, refreshToken: '' }, { ...buena, refreshToken: 2 }, { hash: 'h', userId: 'x', expires: 1_000_001 }, { ...buena, expires: 1_000_000 }]), [buena]);
});

test('lo que no es una lista no tiene sesiones', () => {
  assert.deepEqual(sesionesVivas(undefined), []);
  assert.deepEqual(sesionesVivas({}), []);
});
