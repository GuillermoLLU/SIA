import { createApi } from '../../ui/api.js';
import { sesionGuardada } from '../compartido/sesion-guardada.js';
import { sinRepetir } from '../compartido/sin-repetir.js';
import { cerrarSesion } from './ayudantes.js';

export const montarCerrarSesion = ({ apiBase, boton }) => {
  const api = createApi(apiBase, sesionGuardada.cabeceras);
  boton.addEventListener('click', sinRepetir(() => cerrarSesion(api)));
};
