import { CERRADO } from '../compartido/constantes.js';
import { SIN_MOTIVO } from './constantes.js';
import { crearLector, linea } from './lineas.js';

export const crearPeticiones = (proceso) => {
  const pendientes = new Map();
  let fin = null;
  let ultima = 0;
  const acabar = (error) => {
    fin ??= error;
    for (const { reject } of pendientes.values()) reject(fin);
  };
  const llegar = ({ id, method, error, result }) => {
    if (method) return;
    const pendiente = pendientes.get(id);
    pendientes.delete(id);
    if (error) pendiente?.reject(new Error(error.message || SIN_MOTIVO));
    else pendiente?.resolve(result);
  };
  proceso.stdin.on('error', () => {});
  proceso.on('error', acabar);
  proceso.on('exit', () => acabar(new Error(CERRADO)));
  proceso.stdout.on('data', crearLector(llegar));
  return (method, params) => {
    const peticion = Promise.withResolvers();
    ultima += 1;
    pendientes.set(ultima, peticion);
    if (fin) peticion.reject(fin);
    else proceso.stdin.write(linea({ id: ultima, method, params }));
    return peticion.promise;
  };
};
