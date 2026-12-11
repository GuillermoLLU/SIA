import { test } from 'node:test';
import assert from 'node:assert/strict';
import { camposDeRemedy, datosDeRemedy } from '../ayudantes.js';
import { conectado } from '../constantes.js';

test('lo que se guarda: la URL sin espacios ni barras finales, el usuario sin espacios, la contraseña tal cual', () => {
  assert.deepEqual([datosDeRemedy(' https://r.x.com// ', ' ana ', ' p '), datosDeRemedy('', '', '')], [{ baseUrl: 'https://r.x.com', user: 'ana', password: ' p ' }, { baseUrl: '', user: '', password: '' }]);
});

test('los campos de lo guardado; sin Remedy, vacíos', () => {
  assert.deepEqual([camposDeRemedy({ remedy: { baseUrl: 'u', user: 'a', password: 'p' } }), camposDeRemedy({}), camposDeRemedy({ remedy: {} })], [{ url: 'u', usuario: 'a', contrasena: 'p' }, { url: '', usuario: '', contrasena: '' }, { url: '', usuario: '', contrasena: '' }]);
});

test('conectado: quién lee incidencias y dónde', () => {
  assert.equal(conectado({ user: 'ana', url: 'https://r' }), 'conectado ✓ — ana lee incidencias en https://r');
});
