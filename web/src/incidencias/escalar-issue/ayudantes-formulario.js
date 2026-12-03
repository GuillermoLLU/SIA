import { FORMULARIO } from './constantes.js';

export const formulario = (e) => e.raiz.querySelector(FORMULARIO);

export const valoresDe = (f) => Object.fromEntries(new FormData(f));

export const contextoDe = (e) => ({ destinos: e.destinos, issue: e.issue, encontrados: e.encontrados });

export const mostrarError = (f, texto) => {
  const error = f.querySelector('.iss-act-err');
  error.textContent = texto ?? '';
  error.hidden = !texto;
};

export const marcarElBorrador = (f, texto) => {
  f.querySelector('[data-autosave]').textContent = texto;
};

export const editorDe = (f) => f.querySelector('[data-ed="reason"]');
