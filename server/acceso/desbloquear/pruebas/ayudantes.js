import { servir } from '../../../shared/pruebas/ayudantes.js';
import { rutaDesbloquear } from '../rutas.js';

export const montar = (t, candado) => servir(t, rutaDesbloquear(candado));
