import '../compartido/pie-de-tarjeta.css';
import './coger-siguiente.css';
import { alClicar } from './ayudantes-coger.js';
import { botonHtml } from './ayudantes-vista.js';

export const crearCogida = (raiz, { api, avisar, avisarDelFallo, alCoger, abrirIssue }) => {
  const c = { api, avisar, avisarDelFallo, alCoger, abrirIssue };
  const parada = new AbortController();
  raiz.addEventListener('click', (evento) => alClicar(c, evento), { signal: parada.signal });
  return { botonHtml, soltar: () => parada.abort() };
};
