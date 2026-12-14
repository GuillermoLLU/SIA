import { pickClick } from '../../ui/picker.js';
import { abridores, reasignarEl, traspasarVariasEn } from './ayudantes-abridores.js';
import { cerrar } from './ayudantes-cierre.js';
import { deLaMesa } from './ayudantes-reglas.js';
import { CANCELAR, DENTRO, FONDO } from './constantes.js';

const abrir = (v, abridor, cual) => {
  cerrar(v);
  return abridor(v, cual);
};

export const elegir = (v, clave) => abrir(v, abridores[clave], v.laIssue());

export const traspasar = (v, id) => abrir(v, abridores.transfer, deLaMesa(id, v.laMesa()));

export const reasignar = (v, id) => abrir(v, reasignarEl, id);

export const traspasarVarias = (v) => abrir(v, traspasarVariasEn);

export const alApretar = (v, e) => {
  v.apretoDentro = Boolean(e.target.closest(DENTRO));
};

export const alPulsar = (v, e) => {
  if (pickClick(v.raiz, e.target)) return;
  if (e.target.closest(CANCELAR) || (e.target.classList.contains(FONDO) && e.detail < 2 && !v.apretoDentro)) cerrar(v);
};
