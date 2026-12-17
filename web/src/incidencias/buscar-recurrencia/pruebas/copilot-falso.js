import fs from 'node:fs';
import path from 'node:path';
import { ENTRE_MARCAS, PEDIDAS, TRAMA } from './constantes-copilot.js';

const escribir = (mensaje) => {
  const cuerpo = JSON.stringify({ jsonrpc: '2.0', ...mensaje });
  process.stdout.write(`Content-Length: ${Buffer.byteLength(cuerpo)}\r\n\r\n${cuerpo}`);
};

const evento = (sessionId, type, data) => escribir({ method: 'session.event', params: { sessionId, event: { id: type, type, data } } });

const atender = ({ id, method, params }) => {
  escribir({ id, result: method === 'auth.getStatus' ? { isAuthenticated: true } : {} });
  if (method !== 'session.send') return;
  const texto = params.prompt.match(ENTRE_MARCAS)[1];
  fs.appendFileSync(path.join(process.env.HOME, PEDIDAS), `${texto}\n`);
  evento(params.sessionId, 'assistant.message', { content: `Traducido: ${texto}` });
  evento(params.sessionId, 'session.idle', {});
};

process.stdin.on('data', (trozo) => {
  for (const [, cuerpo] of trozo.toString().matchAll(TRAMA)) atender(JSON.parse(cuerpo));
});
process.stdin.on('end', () => process.exit());
