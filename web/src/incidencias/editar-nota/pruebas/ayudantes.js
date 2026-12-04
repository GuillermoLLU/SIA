import { createApi } from '../../../ui/api.js';
import { conDom, tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearEdicion } from '../editar-nota.js';
import { API_BASE, HTML, ID, NOTA_CON_CAJA, NOTAS, RUTAS } from './constantes.js';

export const montar = (t, { rutas = {} } = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, { ...RUTAS, ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const edicion = crearEdicion(raiz, {
    api: createApi(API_BASE, () => ({})),
    avisar: (texto) => sucesos.push(['aviso', texto]),
    issueAbierta: () => ({ id: ID }),
    notaDe: (clave) => NOTAS[clave],
    alAbrir: (clave) => {
      sucesos.push(['abierta', clave]);
      const elemento = raiz.querySelector(`[data-note-key="${clave}"]:not([data-abierta])`);
      if (elemento) elemento.outerHTML = elemento.outerHTML.replace(`data-note-key="${clave}"`, `data-note-key="${clave}" data-abierta`);
    },
    alCancelar: () => {
      sucesos.push(['cancelada']);
      raiz.querySelector(conMarca('notas')).innerHTML = NOTA_CON_CAJA;
    },
    alEditar: async () => { sucesos.push(['editada']); },
  });
  return {
    raiz,
    edicion,
    llamadas,
    sucesos,
    editor: () => raiz.querySelector('[data-note-edit]'),
    caja: () => raiz.querySelector(conMarca('nota-editada')),
    guardar: () => raiz.querySelector(conMarca('guardar-la-edicion')),
  };
};

export const clicar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

export const editar = (m, clave) => clicar(m.raiz.querySelector(`[data-edit-note="${clave}"]`));

export const escribir = (m, texto) => {
  m.caja().value = texto;
  m.caja().dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const intro = (elemento, shiftKey = false) => {
  const evento = new window.KeyboardEvent('keydown', { key: 'Enter', shiftKey, bubbles: true, cancelable: true });
  elemento.dispatchEvent(evento);
  return evento;
};

export const escape = (elemento) => tecla(elemento, 'Escape');

export const mandar = (formulario) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  formulario.dispatchEvent(evento);
  return evento;
};

export const error = (m) => {
  const caja = m.raiz.querySelector(conMarca('error-de-la-edicion'));
  return caja.hidden ? null : caja.textContent;
};
