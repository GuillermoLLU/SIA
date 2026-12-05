import { isCsvName } from '../../shared/csv.js';
import { failed, json } from '../../shared/http.js';
import { NO_ES_CSV } from './constantes.js';
import { cargarCsv } from './cargar-csv.js';

export const rutaCargarCsv = (dependencias) => async (req, res, partes, quien, consulta) => {
  const nombre = consulta.get('name') ?? '';
  if (!isCsvName(nombre)) {
    req.resume();
    return json(res, 400, { error: NO_ES_CSV });
  }
  req.setEncoding('utf8');
  try {
    return json(res, 200, await cargarCsv(dependencias, req, nombre, Number(req.headers['content-length']) || 0));
  } catch (error) {
    return failed(json, res, error);
  }
};
