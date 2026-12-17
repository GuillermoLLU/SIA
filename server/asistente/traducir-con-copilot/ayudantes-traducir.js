import { randomUUID } from 'node:crypto';
import os from 'node:os';
import timers from 'node:timers/promises';
import { crearConexion } from './conexion.js';
import { A_DESTIEMPO, CERRADO, PLAZO_MS, SIN_SESION } from './constantes.js';
import { crearEscucha } from './escucha.js';
import { datosDeLaSesion, encargoDe, traduccionDe } from './reglas.js';

const aDestiempo = async () => {
  await timers.setTimeout(PLAZO_MS, undefined, { ref: false });
  throw new Error(A_DESTIEMPO);
};

const conversar = async (proceso, texto) => {
  const sessionId = randomUUID();
  const escucha = crearEscucha();
  const { pedir, cerrado } = crearConexion(proceso, escucha.alAvisar);
  cerrado.then(() => escucha.cortar(new Error(CERRADO)));
  await pedir('connect').catch(() => pedir('ping'));
  const cuenta = await pedir('auth.getStatus');
  if (!cuenta?.isAuthenticated) throw new Error(SIN_SESION);
  await pedir('session.create', datosDeLaSesion(sessionId, os.tmpdir()));
  await pedir('session.send', { sessionId, prompt: encargoDe(texto), mode: 'enqueue' });
  return traduccionDe(await escucha.dicho);
};

export const traducirCon = async (proceso, texto) => {
  try {
    return await Promise.race([conversar(proceso, texto), aDestiempo()]);
  } finally {
    proceso.kill();
  }
};
