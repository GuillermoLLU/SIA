import '../compartido/codigo.css';
import '../compartido/vacio.css';
import '../compartido/ventana.css';
import './anadir-al-grupo.css';
import { abrir, alEnviar, alEscribir, alPulsar, cerrar } from './ayudantes-asistente.js';

export const crearAnadirAlGrupo = (raiz, { api, logo, avisar, alCambiar }) => {
  const a = { raiz, api, logo, avisar, alCambiar, alCerrar: null, alEscape: null, candidatas: null, visto: 2, guardado: false };
  raiz.addEventListener('submit', alEnviar);
  raiz.addEventListener('click', (evento) => alPulsar(a, evento));
  raiz.addEventListener('input', alEscribir);
  return {
    abrir: (issue, alCerrar) => abrir(a, issue, alCerrar),
    cerrar: () => cerrar(a),
  };
};
