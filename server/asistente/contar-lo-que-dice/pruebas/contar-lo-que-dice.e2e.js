import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { CONVERSACION } from './constantes.js';

test('la persona recibe lo que escribe, lo que hace Copilot y lo que responde', E2E, async (t) => {
  const { contado, hasta, hastaPieza, decirGuion } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion(CONVERSACION);
  await hastaPieza(({ id }) => id === 'm1');
  const piezas = contado.filter(({ type }) => type === 'transcript').flatMap(({ items }) => items);
  assert.deepEqual(piezas.map(({ kind, text, summary }) => [kind, text ?? summary]), [['user', 'haz ls'], ['tool', 'Ejecutó ls'], ['result', 'a.md'], ['text', 'Hay un fichero.']]);
});
