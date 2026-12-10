import { crearPestanaRendimiento } from '../ver-rendimiento.js';
import { herramientas, modelo } from './ayudantes-calculos.js';
import { EMPRESAS, FILAS, PERIODO, SNAP, UN_LADO } from './constantes.js';

const herramientasDePrueba = (m, ui) => ({
  ...herramientas(m, ui),
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} «${o.tip}»>${cuerpo}</card>`,
    kpi: (nombre, valor, d, cls, attrs) => `<kpi «${nombre}» ${valor} «${d}» ${cls} ${attrs}>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    donut: (partes, centro, tam) => `<corona ${partes.map((p) => `${p.cls}=${p.v}`).join(' ')} ${centro.join(' ')} ${tam}>`,
  },
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  focusCls: (f) => (f === 'es:1' || f === 'pr:2' || f === 'sit:6' ? 'mt-sel' : ''),
});

export const pintar = ({ filas = FILAS, lados = UN_LADO, filtros = {}, vista = 'servicio' } = {}, ui = {}) => {
  const m = modelo(filas, { snap: SNAP, periodo: PERIODO, filtros, lados, comparando: lados === EMPRESAS });
  return { html: crearPestanaRendimiento(herramientasDePrueba(m, ui))(m.today(), { face: vista }), pedidas: m.pedidas };
};

export const pintadas = (...casos) => casos.map(([opciones, ui]) => {
  const v = pintar(opciones, ui);
  return [v.html, v.pedidas];
});
