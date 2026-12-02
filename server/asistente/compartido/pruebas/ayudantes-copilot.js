import fs from 'node:fs';
import path from 'node:path';
import { hacerGuion } from './ayudantes-guion.js';
import { AUTORIZADO, CUENTA, CUPOS, DE_LA_ENTRADA, DICHO, MODELOS, RECIBIDO, SONDEO_MS, SUELTA } from './constantes.js';

const enCasa = (nombre) => path.join(process.env.HOME, nombre);

const cuenta = () => {
  const guardada = fs.existsSync(enCasa(CUENTA));
  return guardada ? { isAuthenticated: true, authType: 'user', ...JSON.parse(fs.readFileSync(enCasa(CUENTA), 'utf8')) } : { isAuthenticated: false };
};

const salir = () => fs.rmSync(enCasa(CUENTA), { force: true });

const RESPUESTAS = { connect: () => ({}), 'auth.getStatus': cuenta, 'account.getQuota': () => CUPOS, initialize: () => ({}), logout: salir, 'session.model.list': () => MODELOS };

const respuestaA = ({ id, method }) => JSON.stringify({ jsonrpc: '2.0', id, result: RESPUESTAS[method]?.() ?? {} });

const escribir = (mensaje) => process.stdout.write(`Content-Length: ${Buffer.byteLength(mensaje)}\r\n\r\n${mensaje}`);

const proceso = { conChat: false };

const apuntar = (cuerpo, { method }) => {
  proceso.conChat ||= method === 'session.create';
  if (proceso.conChat) fs.appendFileSync(enCasa(RECIBIDO), `${cuerpo}\n`);
};

const atender = (mensaje) => {
  if (!mensaje.method) return;
  escribir(respuestaA(mensaje));
  hacerGuion(mensaje, escribir);
};

export const atenderTramas = (trozo) => {
  for (const [, cuerpo] of trozo.toString().matchAll(/\r\n\r\n(\{.*?\})(?=Content-Length|$)/g)) {
    const mensaje = JSON.parse(cuerpo);
    apuntar(cuerpo, mensaje);
    atender(mensaje);
  }
};

export const atenderLineas = (trozo) => {
  for (const linea of trozo.toString().trim().split('\n')) process.stdout.write(`${respuestaA(JSON.parse(linea))}\n`);
};

export const apuntarEntrada = () => fs.writeFileSync(enCasa(DE_LA_ENTRADA), `${process.pid}`);

export const apuntarSuelta = () => fs.writeFileSync(enCasa(SUELTA), '');

export const decirCodigo = () => process.stdout.write(DICHO);

export const alQuedarListo = (accion) => setInterval(() => {
  if (fs.existsSync(enCasa(AUTORIZADO))) accion();
}, SONDEO_MS);
