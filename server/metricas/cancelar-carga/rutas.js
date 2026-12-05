import { json } from '../../shared/http.js';

export const rutaCancelarCarga = (carga) => (req, res) => json(res, 200, carga.cancelar());
