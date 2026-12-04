import '../compartido/menu.css';
import './escribir-nota.css';
import { alClicarEnLaBarra, alClicarFuera, alEnviar, alEscribir, alPulsarEscape, alPulsarIntro } from './ayudantes-barra.js';
import { barraHtml } from './ayudantes-vista.js';

export const crearEscritura = (raiz, { api, avisar, alAnotar }) => {
  const e = { raiz, api, avisar, alAnotar };
  raiz.addEventListener('click', (evento) => alClicarFuera(e, evento));
  raiz.addEventListener('click', alClicarEnLaBarra);
  raiz.addEventListener('keydown', alPulsarEscape);
  raiz.addEventListener('keydown', (evento) => alPulsarIntro(e, evento));
  raiz.addEventListener('input', alEscribir);
  raiz.addEventListener('submit', (evento) => alEnviar(e, evento));
  return { barraHtml };
};
