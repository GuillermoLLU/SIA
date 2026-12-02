import fs from 'node:fs';
import path from 'node:path';
import { ADELANTE, LANZADO, RECIBIDO, SONDEO_MS } from './constantes-copilot.js';

const enCasa = (nombre) => path.join(process.env.HOME, nombre);

const mandar = (mensaje) => {
  const cuerpo = JSON.stringify({ jsonrpc: '2.0', ...mensaje });
  process.stdout.write(`Content-Length: ${Buffer.byteLength(cuerpo)}\r\n\r\n${cuerpo}`);
};

const responder = (id, result) => mandar({ id, result });

const crearSesion = (id) => {
  if (fs.existsSync(enCasa(ADELANTE))) responder(id, {});
  else setTimeout(crearSesion, SONDEO_MS, id);
};

const recibir = (id, { sessionId, prompt, displayPrompt = prompt }) => {
  fs.appendFileSync(enCasa(RECIBIDO), `${JSON.stringify(displayPrompt)}\n`);
  responder(id, {});
  mandar({ method: 'session.event', params: { sessionId, event: { id: `${Math.random()}`, type: 'user.message', data: { content: displayPrompt } } } });
};

const atender = ({ id, method, params }) => {
  if (method === 'session.create') crearSesion(id);
  else if (method === 'session.send') recibir(id, params);
  else if (method) responder(id, method === 'auth.getStatus' ? { isAuthenticated: true } : {});
};

export const apuntarLanzado = () => fs.writeFileSync(enCasa(LANZADO), '');

export const leer = (trozo) => {
  for (const [, cuerpo] of trozo.toString().matchAll(/\r\n\r\n(\{.*?\})(?=Content-Length|$)/g)) atender(JSON.parse(cuerpo));
};
