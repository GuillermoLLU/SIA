import { esc } from '../../ui/html.js';
import { numero } from '../compartido/ayudantes-formato.js';
import { DIAS_PARA_VIEJA } from '../compartido/constantes-reglas.js';
import { DIA } from '../compartido/constantes-tiempo.js';
import { DIAS_SIN_CAMBIOS } from './constantes.js';
import { antigua, fueraDePlazo } from './ayudantes-plazos.js';

const espera = (m) => (i) => {
  const k = m.DIMS.sit.get(i);
  return k === 3 ? 'v' : k === 4 ? 'c' : '';
};

const columnas = (t) => {
  const { m } = t, { C } = m, estado = (i) => m.DI.status[C.st[i]], esperando = espera(m);
  return [['Abiertas', () => true], ['Asignada', (i) => estado(i) === 'ASSIGNED'], ['En curso', (i) => estado(i) === 'IN_PROGRESS'],
    ['Pendiente', (i) => estado(i) === 'PENDING'], ['Críticas', (i) => C.pr[i] === m.CRIT], ['PRIO', (i) => m.DIMS.tj.get(i).includes(2)],
    ['Sin iniciar, fuera de plazo', fueraDePlazo(m)], ['Esperando a un tercero', (i) => esperando(i) === 'v'], ['Esperando al cliente', (i) => esperando(i) === 'c'],
    [`Más de ${DIAS_PARA_VIEJA} días`, antigua(m)], ...(C.lm ? [[`Sin cambios en ${DIAS_SIN_CAMBIOS} días`, (i) => m.SNAP - C.lm[i] > DIAS_SIN_CAMBIOS * DIA]] : [])];
};

const filaDeLaPersona = (t, abiertas, cols) => (r) => `<tr class="mt-clk ${t.m.isSel('as', r.k) ? 'mt-sel' : ''}" data-f="as:${r.k}"><td>${t.m.CMP() ? `<i class="mt-sw mt-c${t.m.SIDE[abiertas.find((i) => t.m.C.as[i] === r.k)]}"></i>` : ''}${esc(t.m.DIMS.as.label(r.k))}</td>${cols.map(([, cumple]) => r.rows.filter(cumple).length).map((v) => `<td class="mt-num">${v || ''}</td>`).join('')}</tr>`;

export const quienTieneQue = (t) => {
  const { m } = t, abiertas = m.today().filter((i) => m.OPEN[i]), cols = columnas(t);
  const personas = m.group('as', abiertas, true).filter((x) => x.k);
  return `<div class="mt-tablewrap"><table data-marca="quien-tiene-que"><thead><tr><th>Persona</th>${cols.map(([l]) => `<th class="mt-num">${l}</th>`).join('')}</tr></thead><tbody>${personas.map(filaDeLaPersona(t, abiertas, cols)).join('')}
      <tr class="mt-grp"><td>Total</td>${cols.map(([, cumple]) => `<td class="mt-num">${numero(abiertas.filter(cumple).length)}</td>`).join('')}</tr></tbody></table></div>`;
};
