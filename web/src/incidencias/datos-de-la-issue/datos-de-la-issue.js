import '../compartido/tarjeta.css';
import '../compartido/aparecer.css';
import '../compartido/codigo.css';
import './datos-de-la-issue.css';
import { alPulsarLaCriticidad } from './ayudantes-criticidad.js';
import { alPulsar, plegarEn } from './ayudantes-plegar.js';
import { tarjetaHtml } from './ayudantes-vista.js';

export const crearDatos = (raiz, { alCambiarCriticidad }) => {
  raiz.addEventListener('click', alPulsar);
  raiz.addEventListener('click', (evento) => alPulsarLaCriticidad(alCambiarCriticidad, evento));
  return { tarjetaHtml, plegar: () => plegarEn(raiz) };
};
