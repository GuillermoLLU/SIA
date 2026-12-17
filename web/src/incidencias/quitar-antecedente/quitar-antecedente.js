import { alPulsar } from './ayudantes-quitar.js';

export const crearQuitarAntecedente = (raiz, { api, dialogos, avisar, avisarDelFallo, alQuitar }) => {
  const q = { api, dialogos, avisar, avisarDelFallo, alQuitar };
  raiz.addEventListener('click', (evento) => alPulsar(q, evento));
};
