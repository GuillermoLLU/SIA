import { digitos } from '../compartido/digitos.js';
import { crearMarco, pintarCasillas } from './ayudantes-casillas.js';

export const crearCasillas = (largo, alLlenar) => {
  const el = crearMarco(largo);
  const casillas = { el, campo: el.firstElementChild, ocupada: false };
  const enfocar = () => casillas.campo.focus();
  casillas.campo.addEventListener('input', () => {
    casillas.campo.value = digitos(casillas.campo.value, largo);
    el.classList.remove('bad');
    pintarCasillas(casillas);
    if (casillas.campo.value.length !== largo || casillas.ocupada) return;
    casillas.ocupada = true;
    casillas.campo.disabled = true;
    pintarCasillas(casillas);
    alLlenar(casillas.campo.value);
  });
  pintarCasillas(casillas);
  return {
    el,
    campo: casillas.campo,
    enfocar,
    acertar: () => {
      el.classList.add('ok');
      pintarCasillas(casillas);
    },
    fallar: () => {
      el.classList.remove('bad');
      void el.offsetWidth;
      el.classList.add('bad');
      casillas.campo.value = '';
      casillas.ocupada = false;
      casillas.campo.disabled = false;
      pintarCasillas(casillas);
      enfocar();
    },
    retener: () => {
      casillas.campo.value = '';
      casillas.ocupada = true;
      casillas.campo.disabled = true;
      pintarCasillas(casillas);
    },
    soltar: () => {
      casillas.ocupada = false;
      casillas.campo.disabled = false;
      pintarCasillas(casillas);
      enfocar();
    },
  };
};
