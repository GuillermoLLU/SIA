import fs from 'node:fs';
import path from 'node:path';
import { AUTORIZADO, CABECERA, DICHO, FICHERO_CUENTA, SONDEO_MS } from './constantes.js';

const enCasa = (nombre) => path.join(process.env.HOME, nombre);

const cuenta = () => (fs.existsSync(enCasa(FICHERO_CUENTA)) ? { isAuthenticated: true, authType: 'user', login: 'ana' } : { isAuthenticated: false });

const RESPUESTAS = { 'auth.getStatus': cuenta, logout: () => fs.rmSync(enCasa(FICHERO_CUENTA), { force: true }) };

const respuestaA = ({ id, method }) => JSON.stringify({ jsonrpc: '2.0', id, result: RESPUESTAS[method]?.() ?? {} });

export const atenderTramas = (trozo) => {
  for (const [, cuerpo] of trozo.toString().matchAll(CABECERA)) {
    const respuesta = respuestaA(JSON.parse(cuerpo));
    process.stdout.write(`Content-Length: ${Buffer.byteLength(respuesta)}\r\n\r\n${respuesta}`);
  }
};

export const atenderLineas = (trozo) => {
  for (const linea of trozo.toString().trim().split('\n')) process.stdout.write(`${respuestaA(JSON.parse(linea))}\n`);
};

export const decirCodigo = () => process.stdout.write(DICHO);

export const alAutorizar = (accion) => setInterval(() => {
  if (!fs.existsSync(enCasa(AUTORIZADO))) return;
  fs.writeFileSync(enCasa(FICHERO_CUENTA), '');
  accion();
}, SONDEO_MS);
