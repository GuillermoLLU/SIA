import { failed, json } from '../../shared/http.js';
import { cogerSiguiente } from './ayudantes-coger.js';

export const rutaCogerSiguiente = (piezas) => async (req, res, partes, quien) => {
  try {
    return json(res, 200, { id: await cogerSiguiente(piezas, quien, new Date()) });
  } catch (error) {
    return failed(json, res, error);
  }
};
