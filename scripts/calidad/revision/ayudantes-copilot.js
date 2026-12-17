import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { contestadaDe, conversacionDe, cuentaDe, esTraduccion, traduccionDe } from './ayudantes-guion.js';
import { ACABADO, CUERPO_DE_TRAMA, MARCA_DE_SESION, PREGUNTA } from './constantes.js';

const marca = () => path.join(process.env.HOME, MARCA_DE_SESION);

export const entrar = () => fs.writeFileSync(marca(), '');

const cerrarSesion = () => fs.rmSync(marca(), { force: true });

export const enTrama = (mensaje) => {
  const texto = JSON.stringify({ jsonrpc: '2.0', ...mensaje });
  process.stdout.write(`Content-Length: ${Buffer.byteLength(texto)}\r\n\r\n${texto}`);
};

export const enLinea = (mensaje) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...mensaje })}\n`);

const avisar = (chat, [type, data]) => chat.mandar({ method: 'session.event', params: { sessionId: chat.sesion, event: { id: randomUUID(), type, timestamp: new Date().toISOString(), data } } });

const responder = (chat, id, method) => chat.mandar({ id, result: method === 'auth.getStatus' ? cuentaDe(fs.existsSync(marca())) : {} });

const conversar = (chat, { sessionId, prompt }) => {
  chat.sesion = sessionId;
  chat.vueltas += 1;
  avisar(chat, ['user.message', { content: prompt }]);
  const { eventos, pregunta } = conversacionDe(chat.vueltas);
  eventos.forEach((evento) => avisar(chat, evento));
  chat.mandar({ ...pregunta, params: { sessionId, ...pregunta.params } });
};

const traducir = (chat, { sessionId, prompt }) => {
  chat.sesion = sessionId;
  traduccionDe(prompt).forEach((evento) => avisar(chat, evento));
};

const seguir = (chat, { answer }) => contestadaDe(chat.vueltas, answer).forEach((evento) => avisar(chat, evento));

export const atender = (chat, { id, method, params, result }) => {
  if (method === 'logout') cerrarSesion();
  if (method) responder(chat, id, method);
  if (method === 'session.send') (esTraduccion(params.prompt) ? traducir : conversar)(chat, params);
  if (method === 'session.abort') avisar(chat, ACABADO);
  if (id === PREGUNTA && result) seguir(chat, result);
};

export const leerTramas = (chat) => (trozo) => {
  for (const [, cuerpo] of trozo.toString().matchAll(CUERPO_DE_TRAMA)) atender(chat, JSON.parse(cuerpo));
};

export const leerLineas = (chat) => (trozo) => {
  for (const linea of trozo.toString().trim().split('\n')) atender(chat, JSON.parse(linea));
};
