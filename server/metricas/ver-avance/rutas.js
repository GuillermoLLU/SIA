import { json } from '../../shared/http.js';

export const rutaVerAvance = (carga) => (req, res) => json(res, 200, { progress: carga.avance() });
