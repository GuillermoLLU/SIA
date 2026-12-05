import http from 'node:http';
import { QUIEN } from './constantes.js';

export const servir = async (t, ruta) => {
  const servidor = http.createServer(ruta);
  await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
  t.after(() => new Promise((cerrado) => servidor.close(cerrado)));
  return `http://127.0.0.1:${servidor.address().port}`;
};

export const pedir = async (url, metodo, cuerpo, cabeceras = {}) => {
  const respuesta = await fetch(url, { method: metodo, headers: cabeceras, ...(cuerpo === undefined ? {} : { body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) }) });
  return { status: respuesta.status, body: await respuesta.json() };
};

export const servirConSesion = (t, ruta) => servir(t, (req, res) => ruta(req, res, new URL(req.url, 'http://localhost').pathname.split('/').filter(Boolean), QUIEN));
