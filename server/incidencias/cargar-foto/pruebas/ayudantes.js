import { COLUMNAS } from '../constantes.js';
import { FILA } from './constantes.js';

export const fila = (cambios = {}) => ({ ...FILA, ...cambios });

export const csvCon = (columnas, ...filas) => [columnas.join(','), ...filas.map((campos) => columnas.map((columna) => JSON.stringify(fila(campos)[columna])).join(','))].join('\n');

export const csvDe = (...filas) => csvCon(COLUMNAS, ...filas);

export const enTrozos = async function* (...trozos) {
  yield* trozos;
};

export const apuntando = async function* (leidos, ...trozos) {
  for (const trozo of trozos) {
    leidos.push(trozo);
    yield trozo;
  }
};

export const cargar = (url, nombre, cuerpo) => fetch(`${url}/?name=${encodeURIComponent(nombre)}`, { method: 'POST', body: cuerpo, duplex: 'half' }).then(async (respuesta) => ({ status: respuesta.status, body: await respuesta.json() }));

export const cuerpoLento = (texto) => {
  const salida = {};
  const cuerpo = new ReadableStream({
    start(controlador) {
      controlador.enqueue(new TextEncoder().encode(texto.slice(0, 50)));
      salida.seguir = () => {
        controlador.enqueue(new TextEncoder().encode(texto.slice(50)));
        controlador.close();
      };
    },
  });
  return { cuerpo, seguir: () => salida.seguir() };
};
