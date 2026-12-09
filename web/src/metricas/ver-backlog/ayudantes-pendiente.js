import { esc } from '../../ui/html.js';
import { decimal, duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { REABIERTA } from '../compartido/constantes-marcas.js';
import { DIAS_PARA_VIEJA } from '../compartido/constantes-reglas.js';
import { celdasPendientes, cifrasDelBacklog, enBloques, situaciones } from './ayudantes-calculos.js';
import { AYUDA_DE_MAL_ESCALADAS, AYUDA_DE_REABIERTAS, FILTRO_DE_MAL_ESCALADAS, FILTRO_DE_REABIERTAS, FILTRO_DE_VIEJAS, MAL_ESCALADA } from './constantes.js';
import { tarjeta } from './ayudantes-tarjeta.js';
import { antigua, fueraDePlazo } from './ayudantes-plazos.js';
import { nombresDeLosLados, notaPorPersona } from '../compartido/ayudantes-lados.js';
import { tablaDeLados } from '../compartido/ayudantes-mezcla.js';
import { diasDelPeriodo } from './ayudantes-filas.js';
import { porCabeza } from '../compartido/ayudantes-lados.js';

const celdas = (t, contexto) => (r) => {
  const { v, main, old } = celdasPendientes(t.m, contexto.T, contexto.H, contexto.porPersona, r), verde = (si) => (si ? 'mt-better' : '');
  return [0, 1].map((k) => `<td class="mt-num ${k ? 'mt-msep' : 'mt-gsep'} ${verde(contexto.porPersona && main === k)}">${contexto.H[k] > 1 ? decimal(v[k].c) : numero(v[k].c)}</td>
        <td class="mt-num mt-mix-p ${verde(!contexto.porPersona && main === k)}">${v[k].sh == null ? '—' : enPorcentaje(v[k].sh)}</td><td class="mt-num ${verde(old === k)}">${duracion(v[k].age)}</td>`).join('');
};

const atributos = (r) => `data-f${r.f.includes('|') ? '2' : ''}="${r.f}" ${r.tip ? `data-tip="${esc(r.tip)}"` : ''}`;

const tablaPendiente = (t, filas, abiertas) => {
  const contexto = { T: t.m.bySide(abiertas), porPersona: t.m.perHead(), H: porCabeza(t.m) }, celdasDe = celdas(t, contexto);
  return tablaDeLados(t, { cls: 'mt-pend2', cols: '<th class="mt-num">Incidencias</th><th class="mt-num">%</th><th class="mt-num" data-tip="Lo que llevan abiertas, de media.">Antigüedad</th>',
    blocks: enBloques(filas), cells: celdasDe, lead: { label: 'Pendientes', cells: celdasDe({}) }, leadAtEnd: true, rowAttrs: atributos });
};

const filasPendientes = (t, abiertas) => {
  const { m } = t;
  return [
    { head: 'Situación', note: 'Suman las pendientes.' },
    ...situaciones(m).map((x, k) => ({ ...x, better: k === 1 || k === 2 ? 'low' : null })).filter((x) => abiertas.some(x.test)),
    { head: 'A vigilar', note: 'Dentro de las pendientes; se solapan.' },
    { label: 'Fuera de plazo', test: fueraDePlazo(m), f: 'sl:4', better: 'low', tip: 'Nunca han pasado a En curso y ya superan el plazo de su prioridad.' },
    { label: `Con más de ${DIAS_PARA_VIEJA} días`, test: antigua(m), f: FILTRO_DE_VIEJAS, better: 'low', tip: `Llevan más de ${DIAS_PARA_VIEJA} días abiertas.` },
    { label: 'Escaladas', test: t.escd, f: 'es:1', tip: 'Han estado en Pendiente de un tercero, estén ahora en el estado que estén.' },
    { label: 'Mal escaladas', test: (i) => (m.C.fl[i] & MAL_ESCALADA) !== 0, f: FILTRO_DE_MAL_ESCALADAS, better: 'low', tip: AYUDA_DE_MAL_ESCALADAS },
    { label: 'Reabiertas', test: (i) => (m.C.fl[i] & REABIERTA) !== 0, f: FILTRO_DE_REABIERTAS, better: 'low', tip: AYUDA_DE_REABIERTAS },
    { label: 'Críticas', test: (i) => m.C.pr[i] === m.CRIT, f: `pr:${m.CRIT}` },
  ];
};

const parteDe = (t, part) => (etiqueta, cumple, mejor, nota) => {
  const porPersona = t.m.perHead();
  return t.ch.kpiCo(porPersona ? `${etiqueta} por persona` : `% ${etiqueta.toLowerCase()}`, part(cumple), porPersona ? (s) => decimal(s.v) : (s) => enPorcentaje(s.v), { val: (s) => s.v, better: mejor, note: `${nota}${notaPorPersona(t.m)}`, names: nombresDeLosLados(t.m) });
};

export const comparandoLoPendiente = (t, hoy, filas) => {
  const { m } = t, abiertas = hoy.filter((i) => m.OPEN[i]), porPersona = m.perHead();
  const { part, stock } = cifrasDelBacklog(m, m.bySide(filas), m.bySide(abiertas), porCabeza(t.m), porPersona, diasDelPeriodo(m) || 1), cifra = parteDe(t, part);
  return {
    kpis: [t.ch.kpiCo('Días de entrada acumulados', stock, (s) => decimal(s.v), { val: (s) => s.v, better: 'low', note: 'Lo abierto ahora entre lo que entra al día en el periodo: cuántos días de trabajo tiene acumulados cada uno. Así se compara quien recibe mucho con quien recibe poco.' }),
      cifra('Sin tocar', (i) => m.DIMS.sit.get(i) === 1, 'low', 'En Asignada y sin ningún movimiento desde que se abrieron'),
      cifra('Fuera de plazo', fueraDePlazo(m), 'low', 'Nunca han pasado a En curso y ya superan el plazo de su prioridad'),
      cifra(`Con más de ${DIAS_PARA_VIEJA} días`, antigua(m), 'low', `Llevan más de ${DIAS_PARA_VIEJA} días abiertas`),
      cifra('Escaladas', t.escd, null, 'Han estado en Pendiente de un tercero: dependen de otros')],
    table: tarjeta(t, 'Cómo está lo pendiente', tablaPendiente(t, filasPendientes(t, abiertas), abiertas), { span: 's12', sub: `${porPersona ? 'Incidencias de cada uno; las de la empresa, la media por persona de su equipo.' : 'Qué parte de sus pendientes está en cada situación.'} En verde, quien va mejor en lo que depende de él; lo que espera a otros, sin color. Clic en una fila para filtrar.` }),
  };
};
