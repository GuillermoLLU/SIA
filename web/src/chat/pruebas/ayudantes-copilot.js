import fs from 'node:fs';
import path from 'node:path';
import { trama } from './ayudantes-tramas.js';
import { ADELANTE, ADIOS, CONTESTA, LANZADOS, RECIBIDO, SONDEO_MS } from './constantes-copilot.js';

const enCasa = (nombre) => path.join(process.env.HOME, nombre);

const mandar = (mensaje) => process.stdout.write(trama(mensaje));

const responder = (id, resultado) => mandar({ id, result: resultado });

const avisar = (sessionId, type, data) => mandar({ method: 'session.event', params: { sessionId, event: { id: `${Math.random()}`, type, timestamp: new Date().toISOString(), data } } });

export const apuntarLanzado = () => fs.appendFileSync(enCasa(LANZADOS), `${process.pid}\n`);

const crearSesion = (id) => {
  if (fs.existsSync(enCasa(ADELANTE))) responder(id, {});
  else setTimeout(() => crearSesion(id), SONDEO_MS);
};

const recibir = (id, { sessionId, prompt }) => {
  fs.appendFileSync(enCasa(RECIBIDO), `${JSON.stringify(prompt)}\n`);
  responder(id, {});
  avisar(sessionId, 'user.message', { content: prompt });
  if (prompt === ADIOS) process.exit();
};

export const atender = ({ id, method, params }) => {
  if (method === 'session.create') crearSesion(id);
  else if (method === 'session.send') recibir(id, params);
  else if (method) responder(id, CONTESTA[method] ?? {});
};
