import { copiar } from '../copiar.js';
import { CONOCIMIENTO, TOPE_DE_TANDAS } from './constantes.js';

export const baseFalsa = (tablas = {}, falla = '') => {
  const pedidas = [];
  const altas = [];
  const contadas = [];
  const error = (accion) => (accion === falla ? { message: 'no deja' } : null);
  const select = (tabla) => (columnas, opciones) => {
    const orden = [];
    if (opciones) contadas.push({ tabla, columnas, ...opciones });
    const consulta = Object.assign(Promise.resolve({ count: tablas[tabla]?.length, error: error(`contar ${tabla}`) }), {
      order: (columna) => {
        orden.push(columna);
        return consulta;
      },
      range: async (desde, hasta) => {
        pedidas.push({ tabla, columnas, orden, desde, hasta });
        if (pedidas.length > TOPE_DE_TANDAS) throw new Error('no acaba');
        return { data: (tablas[tabla] ?? []).slice(desde, hasta + 1), error: error(`leer ${tabla}`) };
      },
    });
    return consulta;
  };
  const insert = (tabla) => (filas) => {
    altas.push([tabla, filas]);
    const respuesta = { data: { id: 1000 + altas.length }, error: error(`insertar ${tabla}`) };
    return Object.assign(Promise.resolve(respuesta), { select: () => ({ single: async () => respuesta }) });
  };
  return { from: (tabla) => ({ select: select(tabla), insert: insert(tabla) }), pedidas, altas, contadas };
};

export const filasDe = (cuantas) => Array.from({ length: cuantas }, (_, i) => ({ id: i }));

export const copiando = async (opciones, destino = baseFalsa({ projects: [] }), origen = baseFalsa(CONOCIMIENTO)) => {
  const dicho = [];
  for await (const linea of copiar({ origen, destino, opciones })) dicho.push(linea);
  return { origen, destino, dicho };
};
