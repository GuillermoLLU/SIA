import './editar-nota.css';
import { alClicarCancelar, alClicarEditar, alEscribir, alGuardar, alPulsarEscape, alPulsarIntro } from './ayudantes-editor.js';

export const crearEdicion = (raiz, { api, avisar, issueAbierta, notaDe, alAbrir, alCancelar, alEditar }) => {
  const e = { raiz, api, avisar, issueAbierta, notaDe, alAbrir, alCancelar, alEditar };
  const escuchas = [
    ['click', (evento) => alClicarEditar(e, evento)],
    ['click', (evento) => alClicarCancelar(e, evento)],
    ['keydown', (evento) => alPulsarEscape(e, evento)],
    ['keydown', (evento) => alPulsarIntro(e, evento)],
    ['submit', (evento) => alGuardar(e, evento)],
    ['input', alEscribir],
  ];
  for (const [tipo, escucha] of escuchas) raiz.addEventListener(tipo, escucha);
  return { soltar: () => { for (const [tipo, escucha] of escuchas) raiz.removeEventListener(tipo, escucha); } };
};
