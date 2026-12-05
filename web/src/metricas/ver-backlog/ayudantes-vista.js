import { edades } from './ayudantes-calculos.js';
import { corona } from './ayudantes-corona.js';
import { loPendiente } from './ayudantes-detalle.js';
import { losMeses } from './ayudantes-meses.js';
import { comparandoLoPendiente } from './ayudantes-pendiente.js';
import { quienTieneQue } from './ayudantes-quien.js';
import { ponerLaSabana } from './ayudantes-sabana.js';
import { tarjeta } from './ayudantes-tarjeta.js';
import { seccion } from '../compartido/ayudantes-seccion.js';
import { filasPorPrioridad, losQueMas } from '../compartido/ayudantes-filas.js';
import { mezclaComparada } from '../compartido/ayudantes-mezcla.js';
import { comoFilas } from './ayudantes-filas.js';
import { evolucionComparando, evolucionDeUnLado } from './ayudantes-evolucion.js';

const comoSeReparte = (t, abiertas) => [
  { head: 'Antigüedad', note: 'Desde que se abrió.' }, ...edades(t.m),
  { head: 'Prioridad' }, ...comoFilas(filasPorPrioridad(t.m)),
  { head: 'Centro', note: 'Los 8 con más.' }, ...losQueMas(t.m, 'ce', abiertas, 8),
  { head: 'Módulo', note: 'Los 8 con más.' }, ...losQueMas(t.m, 'mo', abiertas, 8),
];

const comparando = (t, filas, anillo, todas, P) => {
  const lp = comparandoLoPendiente(t, t.m.today(), filas), abiertas = t.m.today().filter((i) => t.m.OPEN[i]);
  return [anillo, t.ch.kpis(...lp.kpis), losMeses(t, todas, P), evolucionComparando(t),
    tarjeta(t, 'Cómo se reparte', mezclaComparada(t, comoSeReparte(t, abiertas), abiertas, 'Pendientes'), { span: 's12', sub: 'De cada uno, cuántas y qué parte de lo suyo. Clic en una fila para filtrar.' }),
    seccion('¿En qué punto está lo pendiente?'), lp.table];
};

const deUnLado = (t, anillo, todas, P) => [`<div class="mt-s4 mt-stackcol">${anillo}${losMeses(t, todas, P)}</div>`, evolucionDeUnLado(t), ...loPendiente(t, t.m.today())];

export const pintarBacklog = (t, filas) => {
  const { m } = t;
  ponerLaSabana(t);
  const todas = m.bySide(m.today()), P = todas.map((l) => l.filter((i) => m.OPEN[i]));
  const anillo = corona(t, todas.map((l) => l.filter((i) => m.OPEN[i] && m.C.rep[i] < m.S.d1)));
  const arriba = m.CMP() ? comparando(t, filas, anillo, todas, P) : deUnLado(t, anillo, todas, P);
  return t.grid(...arriba, tarjeta(t, 'Quién tiene qué', quienTieneQue(t), { span: 's12', sub: 'Lo abierto ahora de cada persona. Clic en una persona para ver todas las métricas solo de ella.' }));
};
