import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { pulsar, teclear } from './ayudantes.js';

export const abrirElPanel = (f) => pulsar(f.querySelector(conMarca('abrir-escalado-por-fuera')));

export const rellenarElPanel = (f, { plataforma = '', enlace = '', nota = '' }) => {
  teclear(f.querySelector(conMarca('plataforma-del-escalado-por-fuera')), plataforma);
  teclear(f.querySelector(conMarca('enlace-del-escalado-por-fuera')), enlace);
  teclear(f.querySelector(conMarca('nota-del-escalado-por-fuera')), nota);
};

export const errorDelPanel = (f) => {
  const error = f.querySelector(conMarca('error-del-escalado-por-fuera'));
  return error.hidden ? null : error.textContent;
};

export const panelAbierto = (f) => !f.querySelector('[data-esc-fuera]').hidden;
