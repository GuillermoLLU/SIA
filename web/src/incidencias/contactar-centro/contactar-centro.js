import '../compartido/ventana.css';
import './contactar-centro.css';
import { abrir, alEnviar, alEscribir, cerrar } from './ayudantes-pantalla.js';

export const crearContacto = (raiz, { api, avisar, alAnotar }) => {
  const c = { raiz, api, avisar, alAnotar, id: null, alCerrar: null, alEscape: null };
  raiz.addEventListener('input', alEscribir);
  raiz.addEventListener('submit', (evento) => alEnviar(c, evento));
  return {
    abrir: (id, alCerrar) => abrir(c, id, alCerrar),
    cerrar: () => cerrar(c),
  };
};
