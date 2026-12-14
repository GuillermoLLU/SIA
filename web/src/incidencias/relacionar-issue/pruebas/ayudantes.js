import { createApi } from '../../../ui/api.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearRelacion } from '../relacionar-issue.js';
import { API_BASE, HTML, RUTAS } from './constantes.js';

export const montar = (t, { rutas = {} } = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, { ...RUTAS, ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  crearRelacion(raiz, {
    api: createApi(API_BASE, () => ({})),
    avisar: (texto) => sucesos.push(['aviso', texto]),
    alRelacionar: (issue, familia) => sucesos.push(['relacionada', issue, familia]),
  });
  return {
    raiz,
    llamadas,
    sucesos,
    formulario: () => raiz.querySelector('[data-relacionar]'),
    codigo: (valor) => {
      const caja = raiz.querySelector(conMarca('codigo-a-relacionar'));
      caja.value = valor;
      caja.dispatchEvent(new window.Event('input', { bubbles: true }));
    },
    boton: () => raiz.querySelector(conMarca('relacionar')),
    error: () => {
      const caja = raiz.querySelector(conMarca('error-de-relacionar'));
      return caja.hidden ? null : caja.textContent;
    },
  };
};

export const mandar = (formulario) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  formulario.dispatchEvent(evento);
  return evento;
};
