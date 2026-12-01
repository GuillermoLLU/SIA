import { json } from '../../shared/http.js';
import { LARGO_PIN } from './constantes.js';

export const rutaEstado = (candado) => (req, res) => {
  if (req.method !== 'GET') return json(res, 404, { error: 'no encontrado' });
  return json(res, 200, { hasKey: candado.tienePin(), locked: candado.echado(), len: LARGO_PIN });
};
