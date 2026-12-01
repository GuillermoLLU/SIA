import { servir } from '../../../shared/pruebas/ayudantes.js';
import { conSesion } from '../../compartido/pruebas/ayudantes.js';
import { rutaCambiarPin } from '../rutas.js';

export const montar = (t, candado, quienLlama = conSesion) => servir(t, rutaCambiarPin(candado, quienLlama));
