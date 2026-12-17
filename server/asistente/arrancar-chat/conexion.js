import { CERRADO, NEGADO, SIN_MOTIVO } from './constantes.js';
import { crearLector, trama } from '../compartido/tramas.js';

export const crearConexion = (proceso, alLlegar) => {
  const pendientes = new Map();
  const cierre = Promise.withResolvers();
  let ultima = 0;
  let fin;
  const escribir = (mensaje) => proceso.stdin.write(trama(mensaje));
  const acabar = () => {
    fin = new Error(CERRADO);
    for (const { reject } of pendientes.values()) reject(fin);
    cierre.resolve();
  };
  const contestado = ({ id, error, result }) => {
    const pendiente = pendientes.get(id);
    pendientes.delete(id);
    if (error) pendiente?.reject(new Error(error.message || SIN_MOTIVO));
    else pendiente?.resolve(result);
  };
  proceso.on('exit', acabar);
  proceso.on('error', acabar);
  proceso.stdout.on('data', crearLector(({ method, params, ...resto }) => (method ? alLlegar({ ...resto, method, params: Object(params) }) : contestado(resto))));
  return {
    pedir: (method, params = {}) => {
      const peticion = Promise.withResolvers();
      ultima += 1;
      pendientes.set(ultima, peticion);
      if (fin) peticion.reject(fin);
      else escribir({ id: ultima, method, params });
      return peticion.promise;
    },
    responder: (id, result) => escribir({ id, result }),
    negar: (id, message, code = NEGADO) => escribir({ id, error: { code, message } }),
    cerrado: cierre.promise,
  };
};
