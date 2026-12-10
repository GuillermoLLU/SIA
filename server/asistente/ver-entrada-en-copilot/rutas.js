import { json } from '../../shared/http.js';

export const rutaVerEntradaEnCopilot = (entrada) => (req, res) => json(res, 200, entrada.comoVa());
