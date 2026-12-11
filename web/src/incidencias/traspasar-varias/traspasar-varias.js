import '../compartido/codigo.css';
import '../compartido/linea.css';
import '../compartido/ventana.css';
import './traspasar-varias.css';
import { abrir, alCambiar, alEnviar, alEscribir, alPulsar, alPulsarElBoton, cerrar } from './ayudantes-pantalla.js';
import { botonHtml } from './ayudantes-vista.js';

export const crearTraspasoDeVarias = (raiz, { api, avisar, avisarDelFallo, alAbrir, alTraspasar }) => {
  const t = { raiz, api, avisar, avisarDelFallo, alAbrir, alTraspasar, alCerrar: null, alEscape: null, companeros: [], issues: [] };
  raiz.addEventListener('click', (evento) => { alPulsarElBoton(t, evento); alPulsar(t, evento); });
  raiz.addEventListener('change', alCambiar);
  raiz.addEventListener('input', (evento) => alEscribir(t, evento));
  raiz.addEventListener('submit', (evento) => alEnviar(t, evento));
  return {
    botonHtml,
    abrir: (mesa, alCerrar) => abrir(t, mesa, alCerrar),
    cerrar: () => cerrar(t),
  };
};
