import { conRaya, decimal, enEspanol, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { nombresDeLosLados, notaPorPersona, volumenPorLado } from '../compartido/ayudantes-lados.js';
import { DIA } from '../compartido/constantes-tiempo.js';
import { diasDelPeriodo } from './ayudantes-filas.js';
import { cerradoEnElPeriodo } from './ayudantes-libro.js';
import { PLURALES } from './constantes.js';
import { parteDeCadaLado } from './ayudantes-partes.js';

const elDiaQueEntra = (C, i) => Math.floor(C.rep[i] / DIA);

const resueltaElDia = (C) => (i) => (C.eR?.[i] || []).includes(elDiaQueEntra(C, i));

const gestionadaElDia = (C) => (i) => resueltaElDia(C)(i) || (C.eV?.[i] || []).includes(elDiaQueEntra(C, i));

const parte = (s) => conRaya(enPorcentaje)(s.v);

const dentroDelSla = (t, porLado) => (p) => t.ch.kpiCo(`% ${PLURALES[t.m.DI.prio[p]] || enEspanol(t.m.DI.prio[p])} en SLA`, porLado.map((l) => {
  const st = t.m.stats(l.filter((i) => t.m.C.pr[i] === p));
  return { n: st.n, v: st.sla };
}), parte, { val: (s) => s.v, better: 'high', pctSign: true, note: `empezadas en ${t.m.slaLabel(p).split(' · ')[1]}` });

export const cifrasDeEntrantes = (t, filas) => {
  const { m } = t, { C } = m, { kpis, kpiCo } = t.ch, T = m.bySide(filas), d = diasDelPeriodo(m) || 1;
  const cada = m.perHead() ? ' por persona' : '', nombres = nombresDeLosLados(m), nota = notaPorPersona(m);
  return kpis(kpiCo(`Recibidas${cada}`, volumenPorLado(m, T), (s) => numero(Math.round(s.v)), { val: (s) => Math.round(s.v), note: `abiertas en el periodo${nota}`, names: nombres }),
    kpiCo(`Entran al día${cada}`, volumenPorLado(m, T, d), (s) => decimal(s.v), { val: (s) => s.v, note: `de media, en días naturales${nota}`, names: nombres }),
    kpiCo(`Resolvemos al día${cada}`, volumenPorLado(m, cerradoEnElPeriodo(m), d), (s) => decimal(s.v), { val: (s) => s.v, note: `de media, todo lo resuelto o cerrado en el periodo${nota}`, names: nombres }),
    kpiCo('% resuelto el día que entra', parteDeCadaLado(T, resueltaElDia(C)), parte, { val: (s) => s.v, better: 'high', pctSign: true, note: 'de lo que entró, resuelto el mismo día' }),
    kpiCo('% gestionado el día que entra', parteDeCadaLado(T, gestionadaElDia(C)), parte, { val: (s) => s.v, better: 'high', pctSign: true, note: 'de lo que entró, resuelto o escalado el mismo día' }),
    ...m.PRIOS.map(dentroDelSla(t, T)));
};
