import { TARJETAS } from './constantes.js';

export const filasPorTarjeta = (m) => TARJETAS.map((tarjeta, k) => [tarjeta, (i) => m.DIMS.tj.get(i).includes(k), `tj:${k}`]);
