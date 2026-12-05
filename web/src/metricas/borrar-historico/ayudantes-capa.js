import { PASO_MS, SIN_NOVEDADES, SONDEO_MS } from './constantes.js';
import { avanceDelBridge } from './ayudantes-bridge.js';
import { crearTarjeta } from './ayudantes-tarjeta.js';

const sondear = async (api, tarjeta) => {
  const avance = await avanceDelBridge(api).catch(() => SIN_NOVEDADES);
  if (avance !== SIN_NOVEDADES) tarjeta.set(avance);
};

export const ponerLaCapa = ({ raiz, api, ahora }) => {
  const tarjeta = crearTarjeta(ahora(), ahora);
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
    quitar: () => {
      parar();
      tarjeta.el.remove();
      for (const hijo of tapadas) hijo.inert = false;
      raiz.classList.remove('mt-updating');
    },
  };
};
