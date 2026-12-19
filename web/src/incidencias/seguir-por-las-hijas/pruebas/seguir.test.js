import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTINUAR, HIJAS_RESUELTAS, PREGUNTA } from '../constantes.js';
import { montar, sinPregunta } from './ayudantes.js';
import { SIN_HIJAS } from './constantes.js';

test('al resolver la padre de un grupo, cierra la ventana, pide sus hijas y pregunta si seguir por ellas, con cuáles se abrirán y cuáles se saltan', async (t) => {
  const { seguir, sucesos, llamadas } = montar(t, { responde: false });
  await seguir.alResolver('INC1');
  const [, [, pregunta]] = sucesos;
  assert.deepEqual([llamadas.map(({ clave }) => clave), sucesos[0], pregunta.title, pregunta.okLabel, pregunta.centered, sinPregunta(sucesos).slice(2)], [['GET /api/issues/INC1/children'], ['cerrada'], PREGUNTA, CONTINUAR, true, [['mesa']]]);
  assert.match(pregunta.bodyHTML, /INC3, INC2[\s\S]*INC4/);
});

test('si sigue, abre la primera hija y su Resolver, sin volver a la mesa', async (t) => {
  const { seguir, sucesos } = montar(t);
  await seguir.alResolver('INC1');
  assert.deepEqual(sinPregunta(sucesos), [['cerrada'], ['pregunta'], ['abierta', 'INC3'], ['resolver']]);
});

test('al resolver cada hija pasa a la siguiente sin volver a preguntar y, tras la última, vuelve a la mesa y avisa', async (t) => {
  const { seguir, sucesos, llamadas } = montar(t);
  await seguir.alResolver('INC1');
  await seguir.alResolver('INC3');
  await seguir.alResolver('INC2');
  assert.deepEqual([sinPregunta(sucesos), llamadas.length], [[['cerrada'], ['pregunta'], ['abierta', 'INC3'], ['resolver'], ['cerrada'], ['abierta', 'INC2'], ['resolver'], ['cerrada'], ['mesa'], ['aviso', HIJAS_RESUELTAS]], 1]);
});

test('si deja la cadena y resuelve otra, esa vuelve a ser la de siempre: vuelve a la mesa', async (t) => {
  const { seguir, sucesos } = montar(t, { rutas: { 'GET /api/issues/INC9/children': () => ({ status: 200, body: SIN_HIJAS }) } });
  await seguir.alResolver('INC1');
  await seguir.alResolver('INC9');
  assert.deepEqual(sinPregunta(sucesos).slice(4), [['cerrada'], ['mesa']]);
});

test('sin hijas suyas que resolver, no pregunta y vuelve a la mesa', async (t) => {
  const { seguir, sucesos } = montar(t, { rutas: { 'GET /api/issues/INC1/children': () => ({ status: 200, body: SIN_HIJAS }) } });
  await seguir.alResolver('INC1');
  assert.deepEqual(sucesos, [['cerrada'], ['mesa']]);
});

test('si el bridge no da las hijas, avisa por qué y vuelve a la mesa', async (t) => {
  const { seguir, sucesos } = montar(t, { rutas: { 'GET /api/issues/INC1/children': () => ({ status: 503, body: { error: 'Sin conexión.' } }) } });
  await seguir.alResolver('INC1');
  assert.deepEqual(sucesos, [['cerrada'], ['aviso', 'Sin conexión.'], ['mesa']]);
});

test('si una hija no se puede abrir, avisa, deja la cadena y vuelve a la mesa', async (t) => {
  const { seguir, sucesos } = montar(t, { rutas: { 'GET /api/issues/INC3/children': () => ({ status: 200, body: SIN_HIJAS }) }, abrir: async () => { throw new Error('Esa incidencia ya no está en la foto.'); } });
  await seguir.alResolver('INC1');
  await seguir.alResolver('INC3');
  assert.deepEqual(sinPregunta(sucesos), [['cerrada'], ['pregunta'], ['abierta', 'INC3'], ['aviso', 'Esa incidencia ya no está en la foto.'], ['mesa'], ['cerrada'], ['mesa']]);
});
