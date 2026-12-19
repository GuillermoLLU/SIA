import { alResolver } from './ayudantes-seguir.js';

export const crearSeguirPorLasHijas = ({ api, dialogos, avisar, cerrarVentana, abrirIssue, abrirResolver, alAcabar }) => {
  const s = { api, dialogos, avisar, cerrarVentana, abrirIssue, abrirResolver, alAcabar, cola: null, actual: null };
  return { alResolver: (id) => alResolver(s, id) };
};
