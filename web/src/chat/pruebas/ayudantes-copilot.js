import fs from 'node:fs';
import path from 'node:path';
import { frame } from '../../../../server/chats/copilot.js';
import { ADELANTE, ADIOS, RECIBIDO, SONDEO_MS } from './constantes-copilot.js';

const enCasa = (nombre) => path.join(process.env.HOME, nombre);

const responder = (id, resultado) => process.stdout.write(frame({ id, result: resultado }));

const crearSesion = (id) => {
  if (fs.existsSync(enCasa(ADELANTE))) responder(id, {});
  else setTimeout(() => crearSesion(id), SONDEO_MS);
};

const recibir = (id, texto) => {
  fs.appendFileSync(enCasa(RECIBIDO), `${JSON.stringify(texto)}\n`);
  responder(id, {});
  if (texto === ADIOS) process.exit();
};

export const atender = ({ id, method, params }) => {
  if (method === 'session.create') crearSesion(id);
  else if (method === 'session.send') recibir(id, params.prompt);
  else responder(id, method === 'auth.getStatus' ? { isAuthenticated: true } : {});
};
