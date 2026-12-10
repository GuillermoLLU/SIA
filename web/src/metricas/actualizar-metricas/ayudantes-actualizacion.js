import { isNetWarning } from '../../ui/net-warning.js';
import { FIN_MS } from './constantes.js';
import { actualizarEnElBridge, comprobarElBridge, leerLasMetricas } from './ayudantes-bridge.js';
import { ponerLaCapaDeLaActualizacion } from './ayudantes-capa.js';
import { avisarDeLaRed, quitarElAvisoDeRed } from './ayudantes-red.js';
import { avisoDeLaActualizacion } from './ayudantes-aviso.js';

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

const avisarDelFallo = ({ raiz, avisar }, error, reintentar) => {
  if (isNetWarning(error.data?.code)) return avisarDeLaRed(raiz, error.data, reintentar);
  quitarElAvisoDeRed(raiz);
  avisar(error.message);
};

const traerYAbrir = async (dependencias, rango, capa) => {
  const { counts } = await actualizarEnElBridge(dependencias.api, rango);
  capa.acabar();
  const datos = await leerLasMetricas(dependencias.api);
  await esperar(FIN_MS);
  dependencias.alAcabar(datos);
  capa.quitar();
  dependencias.avisar(avisoDeLaActualizacion(counts, datos));
};

const conLaCapa = async (dependencias, rango, reintentar) => {
  dependencias.alEmpezar();
  const capa = ponerLaCapaDeLaActualizacion(dependencias);
  try {
    await traerYAbrir(dependencias, rango, capa);
  } catch (error) {
    capa.quitar();
    dependencias.alFallar();
    avisarDelFallo(dependencias, error, reintentar);
  }
};

export const actualizar = async (dependencias, rango, otraVez) => {
  const reintentar = () => otraVez(rango);
  const bloqueo = await comprobarElBridge(dependencias.api).then(() => null, (error) => error);
  if (bloqueo) return avisarDelFallo(dependencias, bloqueo, reintentar);
  quitarElAvisoDeRed(dependencias.raiz);
  return conLaCapa(dependencias, rango, reintentar);
};
