import { json } from '../../shared/http.js';

export const rutaEntrarEnCopilot = (entrada) => async (req, res) => json(res, 200, await entrada.arrancar());
