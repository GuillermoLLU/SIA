import { ESPERA_MS, PARES_DE_PUERTOS } from './constantes.js';

const preguntarA = async ([w, a]) => {
  try {
    const p = await (await fetch(`http://localhost:${a}/api/ping`, { signal: AbortSignal.timeout(ESPERA_MS) })).json();
    return p.sia ? { w, a, dev: p.dev === true } : null;
  } catch {
    return null;
  }
};

export const losQueResponden = async () => (await Promise.all(PARES_DE_PUERTOS.map(preguntarA))).filter(Boolean);
