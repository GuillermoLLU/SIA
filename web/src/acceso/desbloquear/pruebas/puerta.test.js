import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pulsar, tecla, vaciarColas } from '../../compartido/pruebas/ayudantes-dom.js';
import { abrirPuerta, apiQueResponde, teclearPin } from './ayudantes.js';
import { CORP, LOGO } from './constantes.js';

test('tapa la app y enseña solo la S, las casillas y la firma, con el foco en el PIN', (t) => {
  const { gate, campo } = abrirPuerta(t, apiQueResponde().api);
  assert.equal(document.body.classList.contains('locked'), true);
  assert.equal(document.querySelector('.app').inert, true);
  assert.equal(gate().className, 'lock-gate');
  assert.equal(gate().innerHTML, `<div class="lock-card">${LOGO}<div class="lock-pin" id="lock-pin">${campo().outerHTML}${'<span class="cell active"></span>'}${'<span class="cell"></span>'.repeat(3)}</div><div class="lock-wait" id="lock-wait"></div></div>${CORP}`);
  assert.equal(document.activeElement, campo());
});

test('el largo de las casillas lo dice quien la abre; sin decirlo, 4', (t) => {
  const { gate } = abrirPuerta(t, apiQueResponde().api, { largo: 6 });
  assert.equal(gate().querySelectorAll('.cell').length, 6);
});

test('con el largo de serie, 4 casillas', (t) => {
  const { gate } = abrirPuerta(t, apiQueResponde().api);
  assert.equal(gate().querySelectorAll('.cell').length, 4);
});

test('abrirla otra vez mientras está abierta da la misma puerta', (t) => {
  const { puerta, promesa } = abrirPuerta(t, apiQueResponde().api);
  assert.equal(puerta.abrir(), puerta.abrir());
  assert.equal(document.querySelectorAll('#lock-gate').length, 1);
});

test('con el PIN correcto: pide quitar el candado, se pone en verde y se va', async (t) => {
  const { api, llamadas } = apiQueResponde();
  const { promesa, abierta, gate, campo } = abrirPuerta(t, api);
  await teclearPin(campo(), '1234');
  assert.deepEqual(llamadas, [['/lock/off', { method: 'POST', body: { key: '1234' } }]]);
  assert.equal(gate().querySelector('.lock-pin').classList.contains('ok'), true);
  t.mock.timers.tick(219);
  assert.equal(gate().classList.contains('leaving'), false);
  t.mock.timers.tick(1);
  assert.equal(gate().classList.contains('leaving'), true);
  t.mock.timers.tick(219);
  assert.notEqual(gate(), null);
  assert.equal(abierta(), false);
  t.mock.timers.tick(1);
  await promesa;
  assert.equal(gate(), null);
  assert.equal(document.body.classList.contains('locked'), false);
  assert.equal(document.querySelector('.app').inert, false);
  assert.equal(abierta(), true);
});

test('una vez fuera, se puede volver a abrir', async (t) => {
  const { puerta, promesa, campo } = abrirPuerta(t, apiQueResponde().api);
  await teclearPin(campo(), '1234');
  t.mock.timers.tick(440);
  await promesa;
  const otra = puerta.abrir();
  assert.notEqual(otra, promesa);
  assert.notEqual(document.getElementById('lock-gate'), null);
});

test('con un PIN incorrecto: sacudida, vacía y sigue tapando', async (t) => {
  const { gate, campo, abierta } = abrirPuerta(t, apiQueResponde({ status: 403, data: { error: 'PIN incorrecto.' } }).api);
  await teclearPin(campo(), '0000');
  assert.equal(gate().querySelector('.lock-pin').classList.contains('bad'), true);
  assert.equal(campo().value, '');
  assert.equal(campo().disabled, false);
  t.mock.timers.tick(1000);
  assert.notEqual(gate(), null);
  assert.equal(abierta(), false);
});

test('con el freno: casillas apagadas y cuenta atrás de los segundos, y luego otra vez a escribir', async (t) => {
  const { gate, campo } = abrirPuerta(t, apiQueResponde({ status: 429, data: { wait: 3 } }).api);
  const espera = () => gate().querySelector('#lock-wait').textContent;
  await teclearPin(campo(), '0000');
  assert.equal(campo().disabled, true);
  assert.equal(campo().value, '');
  assert.equal(espera(), '3');
  t.mock.timers.tick(999);
  assert.equal(espera(), '3');
  t.mock.timers.tick(1);
  assert.equal(espera(), '2');
  t.mock.timers.tick(1000);
  assert.equal(espera(), '1');
  assert.equal(campo().disabled, true);
  t.mock.timers.tick(1000);
  assert.equal(espera(), '');
  assert.equal(campo().disabled, false);
  assert.equal(document.activeElement, campo());
  t.mock.timers.tick(5000);
  assert.equal(espera(), '');
});

test('un freno nuevo sustituye a la cuenta que hubiera', async (t) => {
  const { gate, campo } = abrirPuerta(t, apiQueResponde({ status: 429, data: { wait: 2 } }, { status: 429, data: { wait: 5 } }).api);
  const espera = () => gate().querySelector('#lock-wait').textContent;
  await teclearPin(campo(), '0000');
  t.mock.timers.tick(2000);
  await teclearPin(campo(), '0000');
  assert.equal(espera(), '5');
  t.mock.timers.tick(1000);
  assert.equal(espera(), '4');
});

test('tras el freno, el PIN correcto abre', async (t) => {
  const { promesa, campo, abierta } = abrirPuerta(t, apiQueResponde({ status: 429, data: { wait: 1 } }).api);
  await teclearPin(campo(), '0000');
  t.mock.timers.tick(1000);
  await teclearPin(campo(), '1234');
  t.mock.timers.tick(440);
  await promesa;
  assert.equal(abierta(), true);
});

test('acabada la cuenta, un PIN que se está comprobando no vuelve a dejar escribir', async (t) => {
  const { campo } = abrirPuerta(t, apiQueResponde({ status: 429, data: { wait: 1 } }, 'pendiente').api);
  await teclearPin(campo(), '0000');
  t.mock.timers.tick(1000);
  await teclearPin(campo(), '1234');
  t.mock.timers.tick(3000);
  assert.equal(campo().disabled, true);
  assert.equal(campo().value, '1234');
});

test('las teclas de fuera no llegan a la app y el foco vuelve al PIN', async (t) => {
  const { campo } = abrirPuerta(t, apiQueResponde().api);
  const app = document.querySelector('.app');
  let llegaron = 0;
  app.addEventListener('keydown', () => { llegaron += 1; });
  document.body.focus();
  const evento = tecla(app, 'a');
  assert.equal(evento.defaultPrevented, true);
  assert.equal(llegaron, 0);
  assert.equal(document.activeElement, campo());
});

test('las teclas de dentro no suben a los atajos de la ventana', (t) => {
  const { campo } = abrirPuerta(t, apiQueResponde().api);
  let atajos = 0;
  window.addEventListener('keydown', () => { atajos += 1; });
  const evento = tecla(campo(), '1');
  assert.equal(evento.defaultPrevented, false);
  assert.equal(atajos, 0);
});

test('al salir, las teclas vuelven a la app', async (t) => {
  const { promesa, campo } = abrirPuerta(t, apiQueResponde().api);
  await teclearPin(campo(), '1234');
  t.mock.timers.tick(440);
  await promesa;
  const evento = tecla(document.querySelector('.app'), 'a');
  assert.equal(evento.defaultPrevented, false);
});

test('pulsar en la puerta fuera del PIN no le quita el foco', (t) => {
  const { gate, campo } = abrirPuerta(t, apiQueResponde().api);
  document.body.focus();
  const evento = pulsar(gate().querySelector('.lock-card'));
  assert.equal(evento.defaultPrevented, true);
  assert.equal(document.activeElement, campo());
});

test('pulsar en el PIN se deja hacer', (t) => {
  const { campo } = abrirPuerta(t, apiQueResponde().api);
  assert.equal(pulsar(campo()).defaultPrevented, false);
});

test('mientras se comprueba, nada cambia hasta la respuesta', async (t) => {
  const { gate, campo } = abrirPuerta(t, apiQueResponde().api);
  await vaciarColas();
  assert.equal(gate().querySelector('.lock-pin').className, 'lock-pin');
  assert.equal(campo().disabled, false);
});
