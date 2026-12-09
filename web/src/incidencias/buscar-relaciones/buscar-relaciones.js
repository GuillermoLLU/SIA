import '../compartido/codigo.css';
import '../compartido/ventana.css';
import './buscar-relaciones.css';
import { alCambiarUnFiltro, alElegir, alEnviar, alPulsar, cerrar } from './ayudantes-ventana.js';

export const crearBuscadorDeRelaciones = (raiz, { api, avisar, avisarDelFallo, issueAbierta, alRelacionar }) => {
  const b = { raiz, api, avisar, avisarDelFallo, issueAbierta, alRelacionar, estado: null, pedida: 0, pausa: null, escrito: null, quitarEscape: null };
  raiz.addEventListener('input', (e) => alCambiarUnFiltro(b, e));
  raiz.addEventListener('change', (e) => alElegir(b, e));
  raiz.addEventListener('submit', (e) => alEnviar(b, e));
  raiz.addEventListener('click', (e) => alPulsar(b, e));
  return { cerrar: () => cerrar(b) };
};
