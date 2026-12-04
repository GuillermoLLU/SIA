import './editar-nota.css';
import { alClicarCancelar, alClicarEditar, alEscribir, alGuardar, alPulsarEscape, alPulsarIntro } from './ayudantes-editor.js';

export const crearEdicion = (raiz, { api, avisar, issueAbierta, notaDe, alAbrir, alCancelar, alEditar }) => {
  const e = { raiz, api, avisar, issueAbierta, notaDe, alAbrir, alCancelar, alEditar };
  raiz.addEventListener('click', (evento) => alClicarEditar(e, evento));
  raiz.addEventListener('click', (evento) => alClicarCancelar(e, evento));
  raiz.addEventListener('keydown', (evento) => alPulsarEscape(e, evento));
  raiz.addEventListener('keydown', (evento) => alPulsarIntro(e, evento));
  raiz.addEventListener('submit', (evento) => alGuardar(e, evento));
  raiz.addEventListener('input', alEscribir);
};
