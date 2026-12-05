import { FORMULARIO } from './constantes.js';

export const formulario = (r) => r.raiz.querySelector(FORMULARIO);

export const mostrarError = (f, texto) => {
  const error = f.querySelector('.iss-act-err');
  error.textContent = texto ?? '';
  error.hidden = !texto;
};

export const marcarElBorrador = (f, texto) => {
  f.querySelector('[data-autosave]').textContent = texto;
};
