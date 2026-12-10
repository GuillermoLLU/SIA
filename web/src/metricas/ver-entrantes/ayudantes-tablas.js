import { tablaDeComparar } from '../compartido/ayudantes-comparar.js';
import { decimal, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { libroMayor } from './ayudantes-libro.js';
import { GRUPOS_DEL_LIBRO, LIBRO, LIBRO_COMPARANDO, NOMBRES_POR_DIA } from './constantes.js';
import { porCabeza } from '../compartido/ayudantes-lados.js';
import { tabla } from '../compartido/ayudantes-tablas.js';

const porDia = (dia) => (x) => (dia ? x.replace('pasó en el mes', 'pasó en el día').replace('ese mes', 'ese día').replace('en el mes', 'el mismo día').replace('meses anteriores', 'días anteriores').replace('acabar el mes', 'acabar el día').replace('el mismo mes', 'el mismo día') : x);

const valor = (f, tipo) => (x) => {
  const v = f(x.s);
  return v != null && tipo === 'v' ? v / x.H : v;
};

const formato = (tipo) => (v, x) => {
  if (tipo === 'p') return enPorcentaje(v);
  return tipo === 'n' || x.H === 1 ? numero(Math.round(v)) : decimal(v);
};

const comparando = (t, tramos, porLado, dia) => {
  const { m } = t, H = porCabeza(t.m), grupos = LIBRO_COMPARANDO[m.perHead() ? 'pp' : 'co'], texto = porDia(dia);
  const datos = grupos.flatMap(([, d]) => d).map(([l, f, tipo, mejor, nota]) => [texto(l), valor(f, tipo), formato(tipo), mejor, texto(nota)]);
  const fila = (label, j, u = {}) => ({ label, x: [0, 1].map((k) => ({ s: porLado[k][j], H: H[k] })), cls: u.f ? 'mt-clk' : u.after ? 'mt-mut' : '', attrs: u.f ? `data-f="${u.f}"` : '' });
  return tablaDeComparar(m, dia ? 'Día' : 'Mes', datos, [...tramos.map((u, j) => fila(u.label, j, u)), { ...fila('Total', tramos.length), cls: 'mt-tot' }],
    () => Infinity, grupos.map(([l, d]) => [texto(l), d.length]));
};

const deUnLado = (t, tramos, porLado, dia) => {
  const datos = dia ? LIBRO.map((d) => (NOMBRES_POR_DIA[d[0]] ? [NOMBRES_POR_DIA[d[0]], ...d.slice(1)] : d)) : LIBRO;
  const fila = (label, j, atributos = '') => `<tr ${atributos}><td>${label}</td>${datos.map(([, f]) => `<td class="mt-num">${f(porLado[0][j])}</td>`).join('')}</tr>`;
  const grupos = GRUPOS_DEL_LIBRO.map(([l, n]) => [dia ? l.replace('mes', 'día') : l, n]);
  return tabla(dia ? 'Día' : 'Mes', datos.map(([l, , ayuda]) => [l, ayuda]),
    tramos.map((u, j) => fila(u.label, j, u.f ? `class="mt-clk" data-f="${u.f}"` : u.after ? 'class="mt-mut"' : '')).join('') + fila('Total', tramos.length, 'class="mt-tot"'), grupos);
};

export const tablaDelLibro = (t, filas) => {
  const { tramos, porLado, porDias } = libroMayor(t.m, filas);
  return t.m.CMP() ? comparando(t, tramos, porLado, porDias) : deUnLado(t, tramos, porLado, porDias);
};
