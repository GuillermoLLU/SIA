import { test } from 'node:test';
import assert from 'node:assert/strict';
import { soltarTexto } from '../soltar-texto.js';
import { chatFalso } from './ayudantes-chat.js';

test('soltar el texto lo manda una vez y para su tanda', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const chat = chatFalso({ texto: 'Hola' });
  chat.tanda = setTimeout(() => chat.mandar('tarde'), 10);
  soltarTexto(chat);
  soltarTexto(chat);
  t.mock.timers.tick(10);
  assert.deepEqual([chat.mandado, chat.texto, chat.tanda], [[{ type: 'typing', text: 'Hola' }], '', null]);
});
