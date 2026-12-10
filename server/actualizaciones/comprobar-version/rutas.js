import { json } from '../../shared/http.js';
import { versionInfo } from './ayudantes.js';
import { ultimaPublicada } from './ayudantes-base.js';

export const rutaComprobarVersion = (version) => async (req, res, db) => json(res, 200, versionInfo(version, await ultimaPublicada(db)));
