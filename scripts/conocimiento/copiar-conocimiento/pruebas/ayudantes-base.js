import { copiar } from '../copiar.js';
import { CONOCIMIENTO, TOPE_DE_TANDAS } from './constantes.js';

const errorDe = (estado, accion) => (accion === estado.falla ? { message: 'no deja' } : null);

const tanda = (estado, pedida) => {
  estado.pedidas.push(pedida);
  if (estado.pedidas.length > TOPE_DE_TANDAS) throw new Error('no acaba');
  return { data: (estado.tablas[pedida.tabla] ?? []).slice(pedida.desde, pedida.hasta + 1), error: errorDe(estado, `leer ${pedida.tabla}`) };
};

const lectura = (estado, tabla, columnas, opciones) => {
  const orden = [];
  if (opciones) estado.contadas.push({ tabla, columnas, ...opciones });
  const consulta = Object.assign(Promise.resolve({ count: estado.tablas[tabla]?.length, error: errorDe(estado, `contar ${tabla}`) }), {
    order: (columna) => {
      orden.push(columna);
      return consulta;
    },
    range: async (desde, hasta) => tanda(estado, { tabla, columnas, orden, desde, hasta }),
  });
  return consulta;
};

const alta = (estado, tabla, filas) => {
  estado.altas.push([tabla, filas]);
  const error = errorDe(estado, `insertar ${tabla}`);
  const nueva = { id: 1000 + estado.altas.length };
  return Object.assign(Promise.resolve({ error }), { select: (columna) => ({ single: async () => ({ data: { [columna]: nueva[columna] }, error }) }) });
};

export const baseFalsa = (tablas = {}, falla = '') => {
  const estado = { tablas, falla, pedidas: [], altas: [], contadas: [] };
  const from = (tabla) => ({ select: (columnas, opciones) => lectura(estado, tabla, columnas, opciones), insert: (filas) => alta(estado, tabla, filas) });
  return { from, pedidas: estado.pedidas, altas: estado.altas, contadas: estado.contadas };
};

export const filasDe = (cuantas) => Array.from({ length: cuantas }, (_, i) => ({ id: i }));

export const copiando = async (opciones, destino = baseFalsa({ projects: [] }), origen = baseFalsa(CONOCIMIENTO)) => {
  const dicho = [];
  for await (const linea of copiar({ origen, destino, opciones })) dicho.push(linea);
  return { origen, destino, dicho };
};
