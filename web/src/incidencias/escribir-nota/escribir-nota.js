import './escribir-nota.css';
import { alClicarEnLaBarra, alClicarFuera, alEnviar, alEscribir, alPulsarEscape, alPulsarIntro } from './ayudantes-barra.js';
import { barraHtml } from './ayudantes-vista.js';

export const crearEscritura = (raiz, { api, avisar, alAnotar }) => {
  const e = { raiz, api, avisar, alAnotar };
  const escuchas = [
    ['click', (evento) => alClicarFuera(e, evento)],
    ['click', alClicarEnLaBarra],
    ['keydown', alPulsarEscape],
    ['keydown', (evento) => alPulsarIntro(e, evento)],
    ['input', alEscribir],
    ['submit', (evento) => alEnviar(e, evento)],
  ];
  for (const [tipo, escucha] of escuchas) raiz.addEventListener(tipo, escucha);
  return {
    barraHtml,
    soltar: () => { for (const [tipo, escucha] of escuchas) raiz.removeEventListener(tipo, escucha); },
  };
};
