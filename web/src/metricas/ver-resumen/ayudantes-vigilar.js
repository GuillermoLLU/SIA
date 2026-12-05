import { esc } from '../../ui/html.js';
import { numero } from '../compartido/ayudantes-formato.js';
import { REABIERTA } from '../compartido/constantes-marcas.js';
import { DIAS_PARA_VIEJA } from '../compartido/constantes-reglas.js';
import { AYUDA_DE_A_VIGILAR, AYUDA_DE_REABIERTAS } from './constantes.js';
import { antigua, fueraDePlazo } from './ayudantes-plazos.js';

const lista = (t) => [
  ['Fuera de plazo', fueraDePlazo(t.m), 'Nunca han pasado a En curso y ya superan el plazo de su prioridad.', 'sl:4'],
  ['Sin tocar', (i) => t.m.DIMS.sit.get(i) === 1, 'En Asignada y sin ningún movimiento desde que se abrieron: nadie las ha mirado.', 'sit:1'],
  [`Con más de ${DIAS_PARA_VIEJA} días`, antigua(t.m), `Llevan más de ${DIAS_PARA_VIEJA} días abiertas: si sube, el backlog envejece.`, 'age:3|age:4'],
  ['Reabiertas', (i) => (t.m.C.fl[i] & REABIERTA) !== 0, AYUDA_DE_REABIERTAS, 'q:0'],
  ['Críticas', (i) => t.m.C.pr[i] === t.m.CRIT, 'De prioridad crítica.', `pr:${t.m.CRIT}`],
  ['PRIO', (i) => t.m.DIMS.tj.get(i).includes(2), 'Priorizadas por negocio.', 'tj:2'],
];

const caja = (t, abiertas) => `<section class="mt-st mt-st-watch" data-marca="a-vigilar"><h4>A vigilar<small>dentro de las pendientes; se solapan</small></h4>
      ${lista(t).map(([l, cumple, ayuda, f]) => `<div class="mt-st-item mt-clk" data-f${f.includes('|') ? '2' : ''}="${f}" data-tip="${esc(ayuda)}"><span>${l}</span><b>${numero(abiertas.filter(cumple).length)}</b></div>`).join('')}</section>`;

export const aVigilar = (t, P) => {
  const ks = t.m.CO();
  if (!t.m.CMP()) return t.ch.card('A vigilar', caja(t, P[ks[0]]), { span: 's3', tip: AYUDA_DE_A_VIGILAR });
  return t.ch.card('A vigilar', `<div class="mt-res-watch">${ks.map((k) => `<div><p class="mt-who-co"><i class="mt-sw mt-c${k}"></i>${esc(t.name(k))}</p>${caja(t, P[k])}</div>`).join('')}</div>`, { span: 's6', tip: AYUDA_DE_A_VIGILAR });
};
