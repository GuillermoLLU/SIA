import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loQueDice } from '../ayudantes-reglas.js';
import { COMPROBAR, ENTRAR, ENTRAR_DE_NUEVO, ESCRIBE, FALTA, NO_HA_LLEGADO, NO_VALE, REENVIAR, SIGUE } from '../constantes.js';

for (const [estado, reenviable, dice] of [
  ['needed', 'hola', { texto: `${FALTA}${NO_HA_LLEGADO}`, acciones: [ENTRAR, COMPROBAR], detalle: '' }],
  ['needed', null, { texto: FALTA, acciones: [ENTRAR, COMPROBAR], detalle: '' }],
  ['aún no se sabe', 'hola', { texto: `${FALTA}${NO_HA_LLEGADO}`, acciones: [ENTRAR, COMPROBAR], detalle: '' }],
  ['zeta', null, { texto: FALTA, acciones: [ENTRAR, COMPROBAR], detalle: '' }],
  ['logged', 'hola', { texto: NO_VALE, acciones: [ENTRAR_DE_NUEVO], detalle: 'caducada' }],
  ['ready', 'hola', { texto: SIGUE, acciones: [REENVIAR], detalle: '' }],
  ['ready', null, { texto: ESCRIBE, acciones: [], detalle: '' }],
]) {
  test(`${estado}, ${reenviable ? 'con' : 'sin'} mensaje que reenviar, ofrece ${dice.acciones.length}`, () => assert.deepEqual(loQueDice({ estado, dicho: 'caducada', reenviable }), dice));
}
