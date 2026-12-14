import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearReclamacionEnLaLlamada } from '../reclamar-en-la-llamada.js';
import { HTML, ISSUE } from './constantes.js';

export const montar = (t) => {
  conDom(t, HTML);
  const avisos = [];
  const reclamacion = crearReclamacionEnLaLlamada(document.querySelector(conMarca('mesa')), { avisar: (texto) => avisos.push(texto) });
  reclamacion.abrir(ISSUE);
  return { avisos, ventana: () => document.querySelector(conMarca('ventana-de-reclamar-en-la-llamada')) };
};

export const escribir = (ventana, texto) => {
  const campo = ventana.querySelector(conMarca('lo-que-se-reclama-en-la-llamada'));
  campo.value = texto;
  campo.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const clicar = (elemento, detail = 1) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, detail }));

export const apretar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true }));

export const estado = (ventana) => [ventana.querySelector(conMarca('enviar-la-reclamacion')).disabled, ventana.querySelector(conMarca('falta-para-reclamar')).textContent];
