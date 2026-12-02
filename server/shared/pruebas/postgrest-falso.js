import { claveDeConflicto, conIncrustadas, cumple, idNoValido, ordenadas, ordenValido, pagina, partes, representacion } from './ayudantes-postgrest.js';
import { NO_ES_ENTERO } from './constantes.js';

export const deTabla = (ruta) => ruta.startsWith('/rest/v1/') && !ruta.startsWith('/rest/v1/rpc/');

export const postgrestFalso = (tablas) => {
  let ultimoId = 1000;
  const tabla = (nombre) => (tablas[nombre] ??= []);
  const nueva = (nombre, fila, clave) => {
    const repetida = clave && tabla(nombre).find((otra) => clave.every((columna) => otra[columna] === fila[columna]));
    if (repetida) return Object.assign(repetida, fila);
    ultimoId += 1;
    const guardada = { id: ultimoId, ...fila };
    tabla(nombre).push(guardada);
    return guardada;
  };
  return {
    tablas,
    leer: (opciones) => {
      const [nombre, consulta] = partes(opciones.path);
      if (idNoValido(nombre, consulta)) return NO_ES_ENTERO;
      const filas = tabla(nombre).filter((fila) => cumple(fila, consulta));
      if (!ordenValido(filas, consulta.get('order'))) return { statusCode: 400, data: { message: 'failed to parse order' } };
      return { statusCode: 200, data: conIncrustadas(tablas, pagina(ordenadas(filas, consulta.get('order')), consulta), consulta) };
    },
    insertar: (opciones) => {
      const [nombre, consulta] = partes(opciones.path);
      const clave = claveDeConflicto(opciones, consulta);
      const filas = [JSON.parse(opciones.body)].flat().map((fila) => nueva(nombre, fila, clave));
      if (opciones.headers.prefer !== 'return=representation') return { statusCode: 201, data: '' };
      return { statusCode: 201, data: representacion(opciones, filas) };
    },
    cambiar: (opciones) => {
      const [nombre, consulta] = partes(opciones.path);
      if (idNoValido(nombre, consulta)) return NO_ES_ENTERO;
      const cambio = JSON.parse(opciones.body);
      const filas = tabla(nombre).filter((fila) => cumple(fila, consulta));
      filas.forEach((fila) => Object.assign(fila, cambio));
      return { statusCode: 200, data: representacion(opciones, filas) };
    },
    borrar: (opciones) => {
      const [nombre, consulta] = partes(opciones.path);
      if (idNoValido(nombre, consulta)) return NO_ES_ENTERO;
      tablas[nombre] = tabla(nombre).filter((fila) => !cumple(fila, consulta));
      return { statusCode: 204, data: '' };
    },
  };
};
