import '../compartido/barra.css';
import '../compartido/sin-incidencias.css';
import './ver-rendimiento.css';
import { arriba } from './ayudantes-arriba.js';
import { cifrasDeArriba } from './ayudantes-cifras-de-arriba.js';
import { cifrasDeLosTiempos, cifrasPorLado } from './ayudantes-cifras-por-lado.js';
import { tarjetaDeLaCorona } from './ayudantes-corona.js';
import { abiertaAhora, deHoy, enLaCorona, recibidas } from './ayudantes-listas.js';
import { ladosQueSeVen } from './ayudantes-lados.js';
import { tarjetaDeAntiguedad, tarjetaDeLasQueMas, tarjetaDePrioridad } from './ayudantes-tarjetas.js';
import { tarjetaDeTiempos } from './ayudantes-tiempos.js';
import { POR_CATEGORIZACION, POR_PRODUCTO, VISTA_CON_MEDIANA } from './constantes.js';
import { CON_LA_MEDIA, CON_LA_MEDIANA } from './constantes-modos.js';

export const crearPestanaRendimiento = (t) => (A, opciones) => {
  const { m } = t, sd = ladosQueSeVen(t), span = sd.ks.length > 1 ? 's6' : 's4', cada = (f) => sd.ks.map((_, j) => f(j)).join('');
  return t.grid(arriba(t), t.ch.kpis(...cifrasDeArriba(t, sd, cifrasPorLado(t, sd, A))), tarjetaDeTiempos(t, sd, cifrasDeLosTiempos(t, sd, A), opciones.face === VISTA_CON_MEDIANA ? CON_LA_MEDIANA : CON_LA_MEDIA),
    cada(tarjetaDeLaCorona(t, sd, deHoy(m, sd, ['sit'], enLaCorona(t)), span)), cada(tarjetaDeAntiguedad(t, sd, deHoy(m, sd, ['age'], abiertaAhora(m)), span)),
    cada(tarjetaDePrioridad(t, sd, recibidas(m, sd, A, ['pr']), span)), cada(tarjetaDeLasQueMas(t, sd, 'k3', recibidas(m, sd, A, ['k3']), POR_CATEGORIZACION)),
    cada(tarjetaDeLasQueMas(t, sd, 'mo', recibidas(m, sd, A, ['mo']), POR_PRODUCTO)));
};
