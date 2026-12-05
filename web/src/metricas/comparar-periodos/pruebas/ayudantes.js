import { rangoEnPalabras } from '../../compartido/ayudantes-periodo.js';
import { crearComparacionDePeriodos } from '../comparar-periodos.js';
import { COLUMNAS, LADO, NOMBRES } from './constantes.js';

const modeloDePrueba = () => {
  const filas = COLUMNAS.rep.map((_, i) => i);
  return {
    C: COLUMNAS, OPEN: COLUMNAS.res.map((r) => (r < 0 ? 1 : 0)), SNAP: 3000, BASE: Date.UTC(2026, 0, 1),
    CO: () => [0], today: () => filas, bySide: (l) => [0, 1].map((k) => l.filter((i) => LADO[i] === k)),
    stats: (l) => ({ sla: l.length ? l.filter((i) => COLUMNAS.pr[i] !== 2).length / l.length : null }),
  };
};

const herramientasDePrueba = (m) => ({
  m,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} «${o.sub}»>${cuerpo}</card>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    kpiCo: (nombre, cifras, formato, o) => `<kpico «${nombre}» ${cifras.map((c) => `${formato(c)}·${o.val(c)}·${c.n}`).join(' ')} mejor=${o.better} par=${o.pair} ${o.names.join('/')} «${o.note}»>`,
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  solved: (i) => m.C.res[i] >= 0,
});

export const comparar = (periodos) => crearComparacionDePeriodos(herramientasDePrueba(modeloDePrueba()))(periodos);

export const conSuRango = (p) => ({ label: rangoEnPalabras(modeloDePrueba(), p.range), range: p.range });
