import { tokenDe } from './ayudantes.js';

export const crearAceptarConexion = ({ auth, deEsteEquipo }) => async (req) => {
  if (!deEsteEquipo(req)) return false;
  const contexto = await auth.context(tokenDe(req.url)).catch(() => null);
  return Boolean(contexto);
};
