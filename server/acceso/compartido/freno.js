import { ESPERA_MS, FALLOS_MAX } from './constantes.js';

export const crearFreno = () => {
  let fallos = 0;
  let hasta = 0;
  return {
    espera: () => Math.max(0, Math.ceil((hasta - Date.now()) / 1000)),
    intentar(acierto) {
      const ahora = Date.now();
      if (ahora < hasta) return { ok: false, wait: Math.ceil((hasta - ahora) / 1000) };
      if (acierto) {
        fallos = 0;
        return { ok: true };
      }
      fallos += 1;
      if (fallos < FALLOS_MAX) return { ok: false };
      fallos = 0;
      hasta = ahora + ESPERA_MS;
      return { ok: false, wait: ESPERA_MS / 1000 };
    },
  };
};
