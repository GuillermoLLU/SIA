import '../compartido/aparecer.css';
import './datos-de-la-issue.css';
import { alPulsar, plegarEn } from './ayudantes-plegar.js';
import { tarjetaHtml } from './ayudantes-vista.js';

export const crearDatos = (raiz) => {
  const parada = new AbortController();
  raiz.addEventListener('click', alPulsar, { signal: parada.signal });
  return { tarjetaHtml, plegar: () => plegarEn(raiz), soltar: () => parada.abort() };
};
