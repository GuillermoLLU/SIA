import { randomBytes } from 'node:crypto';
import { BYTES_SAL } from './constantes.js';
import { coincide, esPin, pinGuardable, tienePin } from './pin.js';
import { crearFreno } from './freno.js';

export const crearCandado = (config) => {
  const guardado = () => config.read().lock || {};
  const guardar = (cambios) => config.patch({ lock: { ...guardado(), ...cambios } });
  const freno = crearFreno();
  let echado = tienePin(guardado()) && guardado().locked === true;
  return {
    tienePin: () => tienePin(guardado()),
    echado: () => echado,
    probar: (pin) => (esPin(pin) ? freno.intentar(coincide(guardado(), pin)) : { ok: false }),
    ponerPin: (pin) => {
      if (!esPin(pin)) return false;
      guardar({ ...pinGuardable(pin, randomBytes(BYTES_SAL).toString('hex')), locked: false });
      return true;
    },
    echar: (si) => {
      echado = si;
      guardar({ locked: si });
    },
  };
};
