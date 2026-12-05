import { test } from 'node:test';
import assert from 'node:assert/strict';
import { admiteOrdenes, alCaerQueda, estadoDe, estaEchado, seQuedaSinChat } from '../ayudantes-reglas.js';

for (const [lanzado, remoto, abriendo, si] of [[true, null, false, true], [true, 's1', true, true], [true, 's1', false, false], [false, null, false, false], [false, 's1', true, false], [true, '', false, true]]) {
  test(`${lanzado ? 'lanzado' : 'sin lanzar'}, con ${JSON.stringify(remoto)} y ${abriendo ? 'abriendo' : 'abierto'} ${si ? 'se queda sin chat' : 'sigue con su chat'}`, () => assert.equal(seQuedaSinChat({ lanzado, remoto, abriendo }), si));
}

for (const [hayConversacion, muerto, abierta, si] of [[true, false, true, true], [false, false, true, false], [true, true, true, false], [true, false, false, false]]) {
  test(`${hayConversacion ? 'con' : 'sin'} conversación, ${muerto ? 'muerto' : 'vivo'} y ${abierta ? 'conectado' : 'sin conexión'} ${si ? 'admite' : 'no admite'} órdenes`, () => assert.equal(admiteOrdenes({ hayConversacion, muerto, abierta }), si));
}

for (const [panel, codigo, queda] of [
  [{ lanzado: false, remoto: null, muerto: false }, 1006, 'caido'],
  [{ lanzado: false, remoto: null, muerto: false }, 4423, 'caido'],
  [{ lanzado: false, remoto: 's1', muerto: false }, 1006, 'perdido'],
  [{ lanzado: true, remoto: null, muerto: false }, 1006, 'sin-arrancar'],
  [{ lanzado: true, remoto: 's1', muerto: false }, 1006, 'perdido'],
  [{ lanzado: true, remoto: 's1', muerto: false }, 4408, 'perdido'],
  [{ lanzado: true, remoto: 's1', muerto: false }, 4410, 'perdido'],
  [{ lanzado: true, remoto: 's1', muerto: true }, 1006, 'muerto'],
  [{ lanzado: true, remoto: 's1', muerto: false }, 4409, 'tomado'],
  [{ lanzado: true, remoto: null, muerto: false }, 4409, 'tomado'],
]) {
  test(`${JSON.stringify(panel)}, al caer con ${codigo}, queda ${queda}`, () => assert.equal(alCaerQueda(panel, codigo), queda));
}

for (const [codigo, si] of [[4423, true], [4422, false], [4424, false], [4409, false], [1006, false], [0, false]]) {
  test(`con ${codigo} ${si ? 'está echado' : 'no está echado'} el candado`, () => assert.equal(estaEchado(codigo), si));
}

test('su estado lleva lo que se mira para seguirlo y nada más', () => {
  assert.deepEqual(estadoDe({ remoto: 's1', lanzado: true, pasivo: false, perdido: true, abriendo: false, caido: true, muerto: false, borrador: 'x' }), { remoto: 's1', lanzado: true, pasivo: false, perdido: true, abriendo: false, caido: true, muerto: false });
});
