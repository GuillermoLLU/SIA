import { ENTRE_REPASOS_MS } from './constantes.js';

const leer = (texto) => {
  try {
    return Object(JSON.parse(texto));
  } catch {
    return {};
  }
};

export const listaDe = (texto) => {
  const { type, sessions } = leer(texto);
  return type === 'sessions' || type === 'hello' ? sessions : null;
};

export const tocaRepasar = (antes, ahora) => ahora - antes >= ENTRE_REPASOS_MS;
