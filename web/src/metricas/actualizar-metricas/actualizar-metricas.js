import '../compartido/ventana.css';
import '../compartido/capa.css';
import './actualizar-metricas.css';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { actualizar } from './ayudantes-actualizacion.js';

export const prepararActualizarMetricas = (dependencias) => {
  const unaVez = sinRepetir((rango) => actualizar(dependencias, rango, unaVez));
  return unaVez;
};
