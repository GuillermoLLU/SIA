import '../compartido/codigo.css';
import '../compartido/vacio.css';
import '../compartido/ventana.css';
import './buscar-recurrencia.css';
import { abrir, alDesplegar, alElegir, alEnviar, alEscribir, alPulsar, alSoltarLaPadre, cerrar } from './ayudantes-asistente.js';

export const crearBusquedaDeRecurrencia = (raiz, { api, logo, avisar, hueco, alSalir, alVincular, alCambiar, alAbrirPadre }) => {
  const b = { raiz, api, logo, avisar, hueco, alSalir, alVincular, alCambiar, alAbrirPadre, alCerrar: null, alEscape: null, abierta: null, candidatas: null, padre: null, visto: 1, guardado: false };
  raiz.addEventListener('submit', (evento) => alEnviar(b, evento));
  raiz.addEventListener('click', (evento) => alPulsar(b, evento));
  raiz.addEventListener('click', alSoltarLaPadre);
  raiz.addEventListener('input', alEscribir);
  raiz.addEventListener('toggle', (evento) => alDesplegar(b, evento), true);
  raiz.addEventListener('change', alElegir);
  return {
    abrir: (issue, alCerrar) => abrir(b, issue, alCerrar),
    cerrar: () => cerrar(b),
  };
};
