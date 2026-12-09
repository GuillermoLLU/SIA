import { puedeVer, vistasDe } from '../compartido/ayudantes-vistas.js';
import { EMPIEZA_PX, VISTAS_DE_LA_MESA } from './constantes.js';

export const desplazado = (dx, recorrido) => Math.min(Math.max(dx, 0), recorrido);

export const arrastrando = (dx) => dx > EMPIEZA_PX;

export const veloDe = (dx, recorrido) => Math.min(dx / recorrido * 2, 1);

export const bloqueaYa = (dx, recorrido) => dx >= recorrido;

export const bloqueaAlSoltar = (dx, recorrido) => dx >= recorrido / 2;

export const flotaSobreLaVista = (persona) => puedeVer(persona, 'issues') && vistasDe(persona).every((v) => VISTAS_DE_LA_MESA.includes(v));

export const esUnClicDeMas = (e) => e.detail > 1;
