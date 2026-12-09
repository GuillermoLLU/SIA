import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearVistas } from '../cambiar-de-vista.js';
import { BOTONES, HTML, VISTAS } from './constantes.js';

export const pieza = (marca) => document.querySelector(conMarca(marca));

const conObservador = (t) => {
  const antes = globalThis.MutationObserver;
  globalThis.MutationObserver = window.MutationObserver;
  t.after(() => { globalThis.MutationObserver = antes; });
};

export const montar = (t, movimiento = 'reduce') => {
  conDom(t, HTML, { movimiento });
  conObservador(t);
  const barra = [], pasos = [];
  const vistas = crearVistas({
    vistas: Object.fromEntries(VISTAS.map((v) => [v, pieza(`vista-${v}`)])),
    dock: Object.fromEntries(BOTONES.map((v) => [v, pieza(`boton-${v}`)])),
    barra: { ensenar: (vista, titulo, desde) => barra.push([vista, titulo, desde && { icono: !!desde.icono, titulo: desde.titulo }, desde]) },
    paneles: { backlog: { show: () => pasos.push('pintar el backlog') } },
    alEnsenar: { chat: () => pasos.push('enfocar el chat') },
  });
  return { vistas, barra, pasos, desde: () => barra.at(-1)[2] };
};

export const visibles = () => [...document.querySelectorAll('section')].filter((s) => !s.hidden).map((s) => s.dataset.marca);

export const activos = () => [...document.querySelectorAll('button')].filter((b) => b.classList.contains('active')).map((b) => b.dataset.marca);
