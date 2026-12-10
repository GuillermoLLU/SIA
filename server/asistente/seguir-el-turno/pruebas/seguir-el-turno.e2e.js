import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { TURNO } from './constantes.js';

test('la persona ve lo que escribe en directo, con qué modelo contesta y cuándo acaba', E2E, async (t) => {
  const { contado, hasta, decirGuion } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion(TURNO);
  await hasta(({ type }) => type === 'turn');
  assert.deepEqual(contado.filter(({ type }) => ['thinking', 'typing', 'turn'].includes(type)), [{ type: 'thinking' }, { type: 'typing', text: 'Hola' }, { type: 'turn', error: false, text: '' }]);
  assert.ok(contado.some(({ type, modelVia }) => type === 'meta' && modelVia === 'GPT Luna'));
});
