import { ponerLaCapa } from '../compartido/capa.js';
import { CANCELAR, SIN_CANCELAR } from './constantes.js';
import { cancelarEnElBridge } from './ayudantes-bridge.js';
import { crearLaTarjeta } from './ayudantes-tarjeta.js';

const cancelar = async (api, alCancelar, boton) => {
  const { cancelled } = await cancelarEnElBridge(api).catch(() => SIN_CANCELAR);
  boton.disabled = false;
  boton.textContent = CANCELAR;
  if (cancelled) alCancelar();
};

export const ponerLaCapaDeLaCarga = (dependencias, alCancelar) => {
  const tarjeta = crearLaTarjeta((boton) => cancelar(dependencias.api, alCancelar, boton));
  const capa = ponerLaCapa(dependencias, tarjeta);
  return {
    acabar: () => {
      capa.parar();
      tarjeta.finish();
      dependencias.raiz.classList.remove('mt-updating');
    },
    quitar: capa.quitar,
  };
};
