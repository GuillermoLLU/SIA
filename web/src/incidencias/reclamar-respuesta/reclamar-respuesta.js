import '../compartido/ventana.css';
import './reclamar-respuesta.css';
import { abrir, alEnviar, alEscribir, cerrar } from './ayudantes-pantalla.js';

export const crearReclamacion = (raiz, { api, avisar, alAnotar }) => {
  const r = { raiz, api, avisar, alAnotar, issue: null, alCerrar: null, alEscape: null };
  raiz.addEventListener('input', alEscribir);
  raiz.addEventListener('submit', (evento) => alEnviar(r, evento));
  return {
    abrir: (issue, alCerrar) => abrir(r, issue, alCerrar),
    cerrar: () => cerrar(r),
  };
};
