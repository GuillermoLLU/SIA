import { json } from '../../shared/http.js';

export const rutaVerCuentaDeCopilot = (cuenta) => async (req, res) => json(res, 200, await cuenta());
