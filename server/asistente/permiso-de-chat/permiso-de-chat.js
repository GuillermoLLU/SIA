import { tieneLaVista, tokenDe } from './ayudantes.js';

export const crearPermisoDeChat = (auth) => async (req, vista) => tieneLaVista(await auth.context(tokenDe(req.url)).catch(() => null), vista);
