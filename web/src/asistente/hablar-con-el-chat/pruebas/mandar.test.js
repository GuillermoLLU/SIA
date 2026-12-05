import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abierta, mandar, mostrar, soltar } from '../ayudantes-mandar.js';
import { DEMASIADO_LARGO, NO_ENVIADO } from '../constantes.js';
import { conexionFalsa } from './ayudantes.js';
import { SIN_ABRIR } from './constantes.js';

test('por un socket abierto se manda, una vez', () => {
  const { e, mandado } = conexionFalsa();
  assert.deepEqual([mandar(e, { type: 'say', text: 'hola 😀' }), mandado], [true, ['{"type":"say","text":"hola 😀"}']]);
});

for (const estado of SIN_ABRIR) {
  test(`en el estado ${estado} no está abierta`, () => assert.equal(abierta(conexionFalsa(estado).e), false));

  test(`en el estado ${estado} no se manda`, () => {
    const { e, mandado } = conexionFalsa(estado);
    assert.deepEqual([mandar(e, { type: 'stop' }), mandado], [false, []]);
  });
}

for (const [accion, argumentos, mensaje] of [
  ['decir', ['hola'], { type: 'say', text: 'hola' }],
  ['parar', [], { type: 'stop' }],
  ['elegir', ['r1', { '¿?': 'sí' }], { type: 'answer', requestId: 'r1', answers: { '¿?': 'sí' } }],
  ['decidir', ['r2', true], { type: 'answer', requestId: 'r2', allow: true }],
  ['alComprobar', [], { type: 'auth-check' }],
]) {
  test(`${accion} manda lo suyo sin avisar`, () => {
    const { e, mandado, avisos, montadas } = conexionFalsa();
    mostrar(e, { casa: 'aquí' });
    assert.deepEqual([montadas[0].casa, montadas[0][accion](...argumentos), mandado.map(JSON.parse), avisos], ['aquí', true, [mensaje], []]);
  });

  test(`${accion} sin conexión avisa`, () => {
    const { e, avisos, montadas } = conexionFalsa(WebSocket.CLOSED);
    mostrar(e, {});
    assert.deepEqual([montadas[0][accion](...argumentos), avisos], [false, [NO_ENVIADO]]);
  });
}

test('un mensaje de más se avisa', () => {
  const { e, avisos, montadas } = conexionFalsa();
  mostrar(e, {});
  montadas[0].alPasarse();
  assert.deepEqual(avisos, [DEMASIADO_LARGO]);
});

test('la vista mostrada queda puesta', () => {
  const { e } = conexionFalsa();
  assert.equal(mostrar(e, {}), e.vista);
});

test('al soltar se quita la vista y se cierra el socket', () => {
  const { e, pasos } = conexionFalsa();
  mostrar(e, {});
  soltar(e);
  assert.deepEqual([pasos, e.vista], [['cortar', 'cerrar', 'quitar'], null]);
});

test('sin vista, al soltar solo se cierra', () => {
  const { e, pasos } = conexionFalsa();
  soltar(e);
  assert.deepEqual(pasos, ['cortar', 'cerrar']);
});
