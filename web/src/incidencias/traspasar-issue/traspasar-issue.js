import '../compartido/ventana.css';
import './traspasar-issue.css';
import { abrir, alEnviar, alEscribir, alPulsar, cerrar } from './ayudantes-pantalla.js';

export const crearTraspaso = (raiz, { api, avisar, alTraspasar, alAnotar }) => {
  const t = { raiz, api, avisar, alTraspasar, alAnotar, id: null, alCerrar: null, alEscape: null, companeros: [] };
  raiz.addEventListener('click', alPulsar);
  raiz.addEventListener('input', alEscribir);
  raiz.addEventListener('change', alEscribir);
  raiz.addEventListener('submit', (evento) => alEnviar(t, evento));
  return {
    abrir: (issue, alCerrar) => abrir(t, issue, alCerrar),
    cerrar: () => cerrar(t),
  };
};
