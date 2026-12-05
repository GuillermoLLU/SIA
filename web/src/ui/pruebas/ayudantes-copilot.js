import fs from 'node:fs';
import path from 'node:path';
import { trama } from './ayudantes-tramas.js';
import { ACABADO, CON_SESION, PARADA_MS, RECIBIDO, RESPUESTAS, SALIR, SONDEO_MS } from './constantes-copilot.js';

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

const hacer = (sessionId, paso) => {
  if (paso === SALIR) process.exit();
  if (Array.isArray(paso)) avisar(sessionId, paso);
  else mandar({ ...paso, params: { sessionId, ...paso.params } });
};

const recibir = ({ sessionId, prompt, displayPrompt = prompt }) => {
  avisar(sessionId, ['user.message', { content: displayPrompt }]);
  for (const paso of guionDe(prompt)) hacer(sessionId, paso);
};

const resultadoDe = (method) => ({ [method]: {}, ...CON_SESION, ...JSON.parse(fs.readFileSync(enCasa(RESPUESTAS), 'utf8')) })[method];

const contestar = (id, method) => {
  const resultado = resultadoDe(method);
  if (resultado) mandar({ id, result: resultado });
  else setTimeout(contestar, SONDEO_MS, id, method);
};

const apuntar = (mensaje) => fs.appendFileSync(enCasa(RECIBIDO), `${JSON.stringify(mensaje)}\n`);

export const apuntarLanzado = () => apuntar({ method: 'lanzado', pid: process.pid });

export const atender = ({ id, method, params, result, error }) => {
  apuntar({ id, method, params, result, error });
  if (method) contestar(id, method);
  if (method === 'session.send') recibir(params);
  if (method === 'session.abort') setTimeout(avisar, PARADA_MS, params.sessionId, ACABADO);
};
