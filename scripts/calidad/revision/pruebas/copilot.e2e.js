import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MARCA_DE_SESION } from '../constantes.js';
import { casaTemporal, enTramaPara, hastaQueDiga, lanzarElFalso, terminado } from './ayudantes.js';
import { ESPERA_DEL_FALSO_MS } from './constantes.js';

test('el Copilot de la revisión: entrar da el código de prueba y, a los 3 s, deja la sesión iniciada; con ella, la cuenta es la de la revisión', async (t) => {
  const casa = casaTemporal(t);
  const entrada = lanzarElFalso(t, 'login', casa);
  const codigo = await hastaQueDiga(entrada, /REVI-SION/, ESPERA_DEL_FALSO_MS);
  const antes = fs.existsSync(path.join(casa, MARCA_DE_SESION));
  const salida = await terminado(entrada);
  const chat = lanzarElFalso(t, '--headless', casa);
  chat.stdin.write(enTramaPara({ jsonrpc: '2.0', id: 1, method: 'auth.getStatus' }));
  const cuenta = await hastaQueDiga(chat, /"result"/, ESPERA_DEL_FALSO_MS);
  assert.deepEqual([codigo, antes, salida, cuenta], ['Entrada de prueba de la revisión, sin GitHub: https://revision.invalid/copilot y REVI-SION\n', false, 0, 'Content-Length: 77\r\n\r\n{"jsonrpc":"2.0","id":1,"result":{"isAuthenticated":true,"login":"revision"}}']);
});

test('el Copilot de la revisión: a un mensaje le contesta con su guion hasta la pregunta y, contestada, acaba', async (t) => {
  const chat = lanzarElFalso(t, '--headless', casaTemporal(t));
  chat.stdin.write(enTramaPara({ jsonrpc: '2.0', id: 2, method: 'session.send', params: { sessionId: 's1', prompt: 'hola' } }));
  await hastaQueDiga(chat, /userInput\.request/, ESPERA_DEL_FALSO_MS);
  chat.stdin.write(enTramaPara({ jsonrpc: '2.0', id: 70, result: { answer: 'No' } }));
  const todo = await hastaQueDiga(chat, /session\.idle/, ESPERA_DEL_FALSO_MS);
  assert.deepEqual(['"type":"tool.execution_start"', '"type":"user_input.requested"', 'User selected: No', '"type":"session.idle"'].map((trozo) => todo.includes(trozo)), [true, true, true, true]);
});

test('el Copilot de la revisión: salir, por --acp, quita la sesión y lo contesta', async (t) => {
  const casa = casaTemporal(t);
  fs.writeFileSync(path.join(casa, MARCA_DE_SESION), '');
  const salir = lanzarElFalso(t, '--acp', casa);
  salir.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'logout' })}\n`);
  const respuesta = await hastaQueDiga(salir, /"id":3/, ESPERA_DEL_FALSO_MS);
  assert.deepEqual([respuesta, fs.existsSync(path.join(casa, MARCA_DE_SESION))], ['{"jsonrpc":"2.0","id":3,"result":{}}\n', false]);
});
