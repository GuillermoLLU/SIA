import { ponerLaCapa } from '../compartido/capa.js';
import { CANCELAR, SIN_CANCELAR } from './constantes.js';
import { cancelarEnElBridge } from './ayudantes-bridge.js';
import { crearLaTarjeta } from './ayudantes-tarjeta.js';

const cancelar = async (api, boton) => {
  const { cancelled } = await cancelarEnElBridge(api).catch(() => SIN_CANCELAR);
  if (cancelled) return;
  boton.disabled = false;
  boton.textContent = CANCELAR;
};

export const ponerLaCapaDeLaActualizacion = (dependencias) => {
  const tarjeta = crearLaTarjeta((boton) => cancelar(dependencias.api, boton));
  const capa = ponerLaCapa(dependencias, tarjeta);
  return {
    acabar: () => {
      capa.parar();
      tarjeta.finish();
    },
    quitar: capa.quitar,
  };
};
