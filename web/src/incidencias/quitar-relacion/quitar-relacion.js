import { alPulsar } from './ayudantes-quitar.js';

export const crearQuitar = (raiz, { api, avisar, avisarDelFallo, alQuitar }) => {
  const q = { api, avisar, avisarDelFallo, alQuitar };
  raiz.addEventListener('click', (evento) => alPulsar(q, evento));
};
