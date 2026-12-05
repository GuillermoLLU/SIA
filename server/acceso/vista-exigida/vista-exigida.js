import { vistaExigida } from './ayudantes.js';

export const rutaPermitida = (usuario, partes, metodo) => {
  const vista = vistaExigida(partes, metodo);
  return !vista || (Array.isArray(usuario?.views) && usuario.views.includes(vista));
};
