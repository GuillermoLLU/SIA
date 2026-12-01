import { conSesion, servir } from '../../compartido/pruebas/ayudantes.js';
import { rutaCambiarPin } from '../rutas.js';

export const montar = (t, candado, quienLlama = conSesion) => servir(t, rutaCambiarPin(candado, quienLlama));
