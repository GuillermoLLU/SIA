import { servir } from '../../../shared/pruebas/ayudantes.js';
import { conSesion } from '../../compartido/pruebas/ayudantes.js';
import { rutaBloquear } from '../rutas.js';

export const montar = (t, candado, quienLlama = conSesion) => servir(t, rutaBloquear(candado, quienLlama));
