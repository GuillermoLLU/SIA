import { PASO_MS, SIN_NOVEDADES, SONDEO_MS } from './constantes.js';
import { avanceDelBridge } from './ayudantes-bridge.js';

const sondear = async (api, tarjeta) => {
  const avance = await avanceDelBridge(api).catch(() => SIN_NOVEDADES);
  if (avance !== SIN_NOVEDADES) tarjeta.set(avance);
};

export const seguirElAvance = (api, tarjeta) => {
  const sondeo = setInterval(() => sondear(api, tarjeta), SONDEO_MS);
  const paso = setInterval(tarjeta.tick, PASO_MS);
  return () => {
    clearInterval(sondeo);
    clearInterval(paso);
  };
};
