import { alEnviar, alEscribir } from './ayudantes-relacion.js';

export const crearRelacion = (raiz, { api, avisar, alRelacionar }) => {
  const r = { api, avisar, alRelacionar };
  raiz.addEventListener('submit', (evento) => alEnviar(r, evento));
  raiz.addEventListener('input', alEscribir);
};
