import { json } from '../../shared/http.js';

export const rutaCancelarEntradaEnCopilot = (entrada) => (req, res) => json(res, 200, entrada.cancelar());
