import '../compartido/codigo.css';
import '../compartido/ventana.css';
import './dividir-issue.css';
import { abrir, alEnviar, alEscribir, cerrar } from './ayudantes-pantalla.js';

export const crearDivisor = (raiz, { avisar }) => {
  const d = { raiz, avisar, id: null, alCerrar: null, alEscape: null };
  raiz.addEventListener('input', alEscribir);
  raiz.addEventListener('submit', (evento) => alEnviar(d, evento));
  return {
    abrir: (issue, alCerrar) => abrir(d, issue, alCerrar),
    cerrar: () => cerrar(d),
  };
};
