import fs from 'node:fs';
import path from 'node:path';
import { createFrameReader, frame } from '../../../../server/chats/copilot.js';
import { ADELANTE, ADIOS, RECIBIDO, SONDEO_MS } from './constantes-copilot.js';

const responder = (id, result) => process.stdout.write(frame({ id, result }));

const enCasa = (nombre) => path.join(process.env.HOME, nombre);

const crear = (id) => {
  if (fs.existsSync(enCasa(ADELANTE))) responder(id, {});
  else setTimeout(() => crear(id), SONDEO_MS);
};

const acciones = {
  'auth.getStatus': (id) => responder(id, { isAuthenticated: true }),
  'session.create': crear,
  'session.send': (id, { prompt }) => {
    fs.appendFileSync(enCasa(RECIBIDO), `${JSON.stringify(prompt)}\n`);
    responder(id, {});
    if (prompt === ADIOS) process.exit();
  },
};

const leer = createFrameReader();
process.stdin.on('data', (trozo) => {
  for (const { id, method, params } of leer(trozo)) (acciones[method] ?? responder)(id, acciones[method] ? params : {});
});
process.stdin.on('end', () => process.exit());
