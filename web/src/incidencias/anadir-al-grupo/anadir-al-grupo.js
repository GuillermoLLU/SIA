import '../compartido/codigo.css';
import '../compartido/vacio.css';
import '../compartido/ventana.css';
import './anadir-al-grupo.css';
import { abrir, alDesplegar, alElegir, alEnviar, alEscribir, alPulsar, cerrar } from './ayudantes-asistente.js';

export const crearAnadirAlGrupo = (raiz, { api, logo, avisar, hueco, alSalir, alCambiar }) => {
  const a = { raiz, api, logo, avisar, hueco, alSalir, alCambiar, alCerrar: null, alEscape: null, abierta: null, candidatas: null, visto: 2, guardado: false };
  raiz.addEventListener('submit', alEnviar);
  raiz.addEventListener('click', (evento) => alPulsar(a, evento));
  raiz.addEventListener('input', alEscribir);
  raiz.addEventListener('toggle', (evento) => alDesplegar(a, evento), true);
  raiz.addEventListener('change', alElegir);
  return {
    abrir: (issue, alCerrar, primerPaso) => abrir(a, issue, alCerrar, primerPaso),
    cerrar: () => cerrar(a),
  };
};
