import { failed, json } from '../../shared/http.js';
import { problemaDeLaCarga } from './ayudantes.js';
import { cargarFoto } from './ayudantes-guardar.js';

export const rutaCargarFoto = (fichero) => {
  const carga = { enMarcha: false };
  return async (req, res, partes, quien, consulta) => {
    const nombre = consulta.get('name') ?? '';
    const problema = problemaDeLaCarga(nombre, carga.enMarcha);
    if (problema) {
      req.resume();
      return json(res, problema.estado, { error: problema.error });
    }
    carga.enMarcha = true;
    req.setEncoding('utf8');
    try {
      return json(res, 200, { meta: await cargarFoto(fichero, req, nombre).finally(() => { carga.enMarcha = false; }) });
    } catch (error) {
      return failed(json, res, error);
    }
  };
};
