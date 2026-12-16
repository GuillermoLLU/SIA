import '../compartido/codigo.css';
import '../compartido/vacio.css';
import '../compartido/ventana.css';
import './buscar-recurrencia.css';
import { abrir, alEnviar, alEscribir, alPulsar, cerrar } from './ayudantes-asistente.js';

export const crearBusquedaDeRecurrencia = (raiz, { api, logo, avisar, alVincular, alCambiar, alAbrirPadre }) => {
  const b = { raiz, api, logo, avisar, alVincular, alCambiar, alAbrirPadre, alCerrar: null, alEscape: null, candidatas: null, padre: null, visto: 1, guardado: false, envios: null };
  raiz.addEventListener('submit', (evento) => alEnviar(b, evento));
  raiz.addEventListener('click', (evento) => alPulsar(b, evento));
  raiz.addEventListener('input', alEscribir);
  return {
    abrir: (issue, alCerrar) => abrir(b, issue, alCerrar),
    cerrar: () => cerrar(b),
  };
};
