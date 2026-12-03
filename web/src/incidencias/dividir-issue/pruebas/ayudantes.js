import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearDivisor } from '../dividir-issue.js';
import { HTML, ISSUE } from './constantes.js';

export const montar = (t) => {
  const ventana = conDom(t, HTML);
  const antes = globalThis.FormData;
  globalThis.FormData = ventana.FormData;
  t.after(() => { globalThis.FormData = antes; });
  const raiz = document.querySelector(conMarca('mesa'));
  const avisos = [];
  const cierres = [];
  const divisor = crearDivisor(raiz, { avisar: (texto) => avisos.push(texto) });
  const alCerrar = () => {
    cierres.push(true);
    divisor.cerrar();
    raiz.querySelector(conMarca('ventana-de-dividir')).remove();
  };
  divisor.abrir(ISSUE, alCerrar);
  return { raiz, divisor, avisos, cierres, f: () => raiz.querySelector('[data-act-form="split"]') };
};

export const escribir = (f, nombre, valor) => {
  f.elements[nombre].value = valor;
  f.elements[nombre].dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const enviar = (formulario) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  formulario.dispatchEvent(evento);
  return evento;
};

export const boton = (f) => f.querySelector(conMarca('generar-division'));

export const error = (f) => {
  const caja = f.querySelector(conMarca('error-de-dividir'));
  return caja.hidden ? null : caja.textContent;
};
