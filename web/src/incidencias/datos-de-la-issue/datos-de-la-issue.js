import '../compartido/tarjeta.css';
import '../compartido/aparecer.css';
import '../compartido/codigo.css';
import './datos-de-la-issue.css';
import { alPulsar, plegarEn } from './ayudantes-plegar.js';
import { tarjetaHtml } from './ayudantes-vista.js';

export const crearDatos = (raiz) => {
  raiz.addEventListener('click', alPulsar);
  return { tarjetaHtml, plegar: () => plegarEn(raiz) };
};
