import { json } from '../../shared/http.js';

export const rutaVerPermisos = (req, res, partes, contexto) => json(res, 200, { base: { perms: contexto.perms } });
