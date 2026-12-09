import { cifrasDe } from './ayudantes-cifras.js';
import { periodoDeEntrada, porLado, recibidas } from './ayudantes-listas.js';

export const cifrasPorLado = (t, sd, A) => porLado(t.m, sd, A).map((l) => cifrasDe(t.m, l, periodoDeEntrada(t.m), t.solved));

export const cifrasDeLosTiempos = (t, sd, A) => recibidas(t.m, sd, A, ['es']).map((l, j) => [j,
  cifrasDe(t.m, l.filter((i) => !t.escd(i)), periodoDeEntrada(t.m), t.solved), cifrasDe(t.m, l.filter(t.escd), periodoDeEntrada(t.m), t.solved)]);
