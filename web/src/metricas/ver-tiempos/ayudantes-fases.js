import { graficaDeFases } from './ayudantes-grafica.js';
import { selectorDeTiempos } from './ayudantes-selector.js';

const lados = (m, filas, modo) => (modo.ahora ? m.bySide(m.today()).map((l) => l.filter((i) => m.OPEN[i])) : m.bySide(filas));

export const tarjetaDeFases = (t, filas, modo) => {
  const { m } = t, porLado = lados(m, filas, modo);
  const filasDeLaGrafica = m.CMP() ? porLado.slice(0, 2).map((l, k) => ({ who: t.name(k), p: modo.fases(m, l) })) : [{ who: t.name(m.CO()[0]), p: modo.fases(m, porLado[m.CO()[0]]) }];
  return t.ch.card('En qué se va el tiempo', `<div class="mt-evo-picks">${selectorDeTiempos(m, modo)}</div>${graficaDeFases(filasDeLaGrafica, m.data.meta.jira?.at, modo)}`, { span: 's12', sub: modo.nota });
};
