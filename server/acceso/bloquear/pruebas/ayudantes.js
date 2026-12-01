import { conSesion, servir } from '../../compartido/pruebas/ayudantes.js';
import { rutaBloquear } from '../rutas.js';

export const montar = (t, candado, quienLlama = conSesion) => servir(t, rutaBloquear(candado, quienLlama));
