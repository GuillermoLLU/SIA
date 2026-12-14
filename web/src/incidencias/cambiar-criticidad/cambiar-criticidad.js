import '../compartido/ventana.css';
import './cambiar-criticidad.css';
import { abrir, alEnviar, alEscribir, cerrar } from './ayudantes-pantalla.js';

export const crearCambioDeCriticidad = (raiz, { avisar }) => {
  const c = { raiz, avisar, issue: null, alCerrar: null, alEscape: null };
  raiz.addEventListener('input', (evento) => alEscribir(c, evento));
  raiz.addEventListener('submit', (evento) => alEnviar(c, evento));
  return {
    abrir: (issue, alCerrar) => abrir(c, issue, alCerrar),
    cerrar: () => cerrar(c),
  };
};
