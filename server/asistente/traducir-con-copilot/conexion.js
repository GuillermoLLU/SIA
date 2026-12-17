import { crearLector, trama } from '../compartido/tramas.js';
import { CERRADO, NO_SE_ATIENDE, SIN_MOTIVO } from './constantes.js';

export const crearConexion = (proceso, alAvisar) => {
  const pendientes = new Map();
  const cierre = Promise.withResolvers();
  let ultima = 0;
  let fin = null;
  const escribir = (mensaje) => proceso.stdin.write(trama(mensaje));
  const acabar = () => {
    fin ??= new Error(CERRADO);
    for (const { reject } of pendientes.values()) reject(fin);
    cierre.resolve();
  };
  const contestado = ({ id, error, result }) => {
    const pendiente = pendientes.get(id);
    if (error) pendiente?.reject(new Error(error.message || SIN_MOTIVO));
    else pendiente?.resolve(result);
  };
  const llegar = (mensaje) => {
    if (!mensaje.method) return contestado(mensaje);
    if (mensaje.id === undefined) return alAvisar({ ...mensaje, params: Object(mensaje.params) });
    return escribir({ id: mensaje.id, error: NO_SE_ATIENDE });
  };
  proceso.stdin.on('error', () => {});
  proceso.on('error', acabar);
  proceso.on('exit', acabar);
  proceso.stdout.on('data', crearLector(llegar));
  return {
    pedir: (method, params = {}) => {
      const peticion = Promise.withResolvers();
      ultima += 1;
      pendientes.set(ultima, peticion);
      if (fin) peticion.reject(fin);
      else escribir({ id: ultima, method, params });
      return peticion.promise;
    },
    cerrado: cierre.promise,
  };
};
