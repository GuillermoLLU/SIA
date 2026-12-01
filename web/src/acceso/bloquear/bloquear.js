import { sinRepetir } from '../compartido/sin-repetir.js';
import { bloquear } from './ayudantes.js';

export const montarBloquear = ({ api, dialogs, puerta, boton, alDesbloquear }) => {
  boton.addEventListener('click', sinRepetir(() => bloquear({ api, dialogs, puerta, alDesbloquear })));
};
