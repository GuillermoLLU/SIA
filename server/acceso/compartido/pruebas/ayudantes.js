import http from 'node:http';
import { crearCandado } from '../candado.js';

export const configFalsa = (inicial = {}) => {
  let actual = inicial;
  return {
    read: () => actual,
    patch: (cambios) => { actual = { ...actual, ...cambios }; },
    actual: () => actual,
  };
};

export const candadoConPin = (pin, { echado = false } = {}) => {
  const config = configFalsa();
  const candado = crearCandado(config);
  candado.ponerPin(pin);
  candado.echar(echado);
  return { candado, config };
};

export const servir = async (t, ruta) => {
  const servidor = http.createServer(ruta);
  await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
  t.after(() => new Promise((cerrado) => servidor.close(cerrado)));
  return `http://127.0.0.1:${servidor.address().port}`;
};

export const pedir = async (url, metodo, cuerpo) => {
  const respuesta = await fetch(url, { method: metodo, ...(cuerpo === undefined ? {} : { body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) }) });
  return { status: respuesta.status, body: await respuesta.json() };
};

export const conSesion = async () => ({ user: { id: 'u1' } });

export const sinSesion = async () => null;

export const baseCaida = async () => { throw Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 }); };
