import { CANCELAR, PASO_MS, SIN_CANCELAR, SIN_NOVEDADES, SONDEO_MS } from './constantes.js';
import { avanceDelBridge, cancelarEnElBridge } from './ayudantes-bridge.js';
import { crearTarjeta } from './ayudantes-tarjeta.js';

const sondear = async (api, tarjeta) => {
  const avance = await avanceDelBridge(api).catch(() => SIN_NOVEDADES);
  if (avance !== SIN_NOVEDADES) tarjeta.set(avance);
};

const cancelar = async (api, alCancelar, boton) => {
  const { cancelled } = await cancelarEnElBridge(api).catch(() => SIN_CANCELAR);
  boton.disabled = false;
  boton.textContent = CANCELAR;
  if (cancelled) alCancelar();
};

export const ponerLaCapa = ({ raiz, api, ahora }, alCancelar) => {
  const tarjeta = crearTarjeta(ahora(), (boton) => cancelar(api, alCancelar, boton), ahora);
  const tapadas = [...raiz.children];
  raiz.scrollTop = 0;
  raiz.classList.add('mt-updating');
  for (const hijo of tapadas) hijo.inert = true;
  raiz.append(tarjeta.el);
  tarjeta.tick();
  const sondeo = setInterval(() => sondear(api, tarjeta), SONDEO_MS);
  const paso = setInterval(tarjeta.tick, PASO_MS);
  const parar = () => {
    clearInterval(sondeo);
    clearInterval(paso);
  };
  return {
    acabar: () => {
      parar();
      tarjeta.finish();
      raiz.classList.remove('mt-updating');
    },
    quitar: () => {
      parar();
      tarjeta.el.remove();
      for (const hijo of tapadas) hijo.inert = false;
      raiz.classList.remove('mt-updating');
    },
  };
};
