import { failed, json } from '../../shared/http.js';
import { verMesa } from './ayudantes-mesa.js';

export const rutaVerMesa = (piezas) => async (req, res, partes, quien) => {
  try {
    await piezas.foto.alDia();
    return json(res, 200, await verMesa(piezas, quien, new Date()));
  } catch (error) {
    return failed(json, res, error);
  }
};
