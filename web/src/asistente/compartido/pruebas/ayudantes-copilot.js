import fs from 'node:fs';
import path from 'node:path';
import { trama } from './ayudantes-tramas.js';
import { ACABADO, ADIOS, DE_LA_CUENTA, MODELOS, PARADA_MS, RECIBIDO, SIN_CUENTA } from './constantes.js';

const enCasa = (nombre) => path.join(process.env.HOME, nombre);

const mandar = (mensaje) => process.stdout.write(trama(mensaje));

const avisar = (sessionId, [type, data]) => mandar({ method: 'session.event', params: { sessionId, event: { id: `${Math.random()}`, type, timestamp: new Date().toISOString(), data } } });

const guionDe = (texto) => {
  try {
    return JSON.parse(texto);
  } catch {
    return [];
  }
};

const hacer = (sessionId, paso) => (Array.isArray(paso) ? avisar(sessionId, paso) : mandar({ ...paso, params: { sessionId, ...paso.params } }));

const recibir = ({ sessionId, prompt, displayPrompt = prompt }) => {
  avisar(sessionId, ['user.message', { content: displayPrompt }]);
  for (const paso of guionDe(prompt)) hacer(sessionId, paso);
  if (prompt === ADIOS) process.exit();
};

const resultadoDe = (method) => {
  if (method === 'auth.getStatus') return { isAuthenticated: !fs.existsSync(enCasa(SIN_CUENTA)), login: 'lola' };
  return method === 'session.model.list' ? MODELOS : {};
};

export const atender = ({ id, method, params, result, error }) => {
  if (!DE_LA_CUENTA.includes(method)) fs.appendFileSync(enCasa(RECIBIDO), `${JSON.stringify({ id, method, params, result, error })}\n`);
  if (method) mandar({ id, result: resultadoDe(method) });
  if (method === 'session.send') recibir(params);
  if (method === 'session.abort') setTimeout(avisar, PARADA_MS, params.sessionId, ACABADO);
};
