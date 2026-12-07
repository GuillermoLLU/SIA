import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessions, checkUsers } from './sessions.js';

const USERS = { ana: { password: 'clave', access: 'write' }, luis: { password: 'otra', access: 'none' } };
const auth = (e) => e.status === 401 && e.messages[0].messageNumber === 623;

const setup = () => {
  let t = 0, n = 0;
  const clock = { now: () => t, advance: (ms) => { t += ms; } };
  return { clock, sessions: createSessions({ users: USERS, ttlMs: 1000, now: clock.now, newToken: () => `tok${++n}` }) };
};

test('usuario y contraseña dan un token que identifica a la persona y su permiso', () => {
  const { sessions } = setup();
  assert.equal(sessions.login('ana', 'clave'), 'tok1');
  assert.deepEqual(sessions.who('AR-JWT tok1'), { login: 'ana', access: 'write' });
  assert.deepEqual(sessions.who('AR-JWT ' + sessions.login('luis', 'otra')), { login: 'luis', access: 'none' });
});

test('una contraseña mala o una persona que no existe se rechazan como en Remedy (401, ARERR 623)', () => {
  const { sessions } = setup();
  assert.throws(() => sessions.login('ana', 'mala'), auth);
  assert.throws(() => sessions.login('nadie', 'clave'), auth);
  assert.throws(() => sessions.login('toString', undefined), auth);
});

test('sin token, con otro esquema, caducado o tras cerrar la sesión: 401', () => {
  const { sessions, clock } = setup();
  const token = sessions.login('ana', 'clave');
  for (const h of [undefined, '', `Bearer ${token}`, 'AR-JWT otro']) assert.throws(() => sessions.who(h), auth, String(h));
  clock.advance(999);
  assert.equal(sessions.who(`AR-JWT ${token}`).login, 'ana');
  clock.advance(1);
  assert.throws(() => sessions.who(`AR-JWT ${token}`), auth);
  const other = sessions.login('ana', 'clave');
  sessions.logout(`AR-JWT ${other}`);
  assert.throws(() => sessions.who(`AR-JWT ${other}`), auth);
});

test('usuarios.json: cada persona con contraseña y un permiso válido', () => {
  assert.equal(checkUsers(USERS), USERS);
  assert.throws(() => checkUsers({ ana: { password: 'x', access: 'admin' } }), /«ana» necesita password y access/);
  assert.throws(() => checkUsers({ ana: { access: 'read' } }), /«ana»/);
});
