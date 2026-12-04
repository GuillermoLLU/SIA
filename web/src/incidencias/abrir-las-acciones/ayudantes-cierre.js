import { closePickers, openPicker } from '../../ui/picker.js';
import { VENTANA } from './constantes.js';

export const cerrar = (v) => {
  Object.values(v.asistentes).forEach((asistente) => asistente.cerrar());
  v.raiz.querySelector(VENTANA)?.remove();
};

export const alEscape = (v) => (openPicker(v.raiz) ? closePickers(v.raiz) : cerrar(v));
