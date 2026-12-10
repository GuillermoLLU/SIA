import { duracion, enPorcentaje } from '../compartido/ayudantes-formato.js';
import { mediaEsperada, modulosPorLado, paresResueltos, personaFrenteAlEquipo } from './ayudantes-resolucion.js';
import { COLUMNA_DE_RESUELTAS, COLUMNAS_DE_RESOLUCION } from './constantes-columnas.js';
import { MODULOS_DE_LA_PERSONA } from './constantes.js';
import { EMPRESAS } from '../compartido/constantes-lados.js';
import { tablaDeComparar } from '../compartido/ayudantes-comparar.js';

const repartir = (m, porLado) => (filas) => {
  const de = new Set(filas);
  return paresResueltos(m, porLado.map((x) => x.filter((i) => de.has(i))));
};

export const primeroDeLaPersona = (m) => (m.S.sides[0].people || !m.S.sides[1].people ? 0 : 1);

export const moduloAModulo = (t, filas) => {
  const { m } = t, R = filas.filter(t.solved), porLado = m.bySide(R), { top, rest, all } = modulosPorLado(m, R, porLado, primeroDeLaPersona(m)), reparto = repartir(m, porLado);
  const filasDeLaTabla = top.map((x) => ({ label: m.DIMS.mo.label(x.k), x: reparto(x.rows), cls: `mt-clk ${m.isSel('mo', x.k) ? 'mt-sel' : ''}`, attrs: `data-f="mo:${x.k}"` }));
  if (rest.length) filasDeLaTabla.push({ label: `Resto (${all - MODULOS_DE_LA_PERSONA})`, x: reparto(rest), cls: 'mt-mut' });
  filasDeLaTabla.push({ label: 'Todas las resueltas', x: paresResueltos(m, porLado), cls: 'mt-tot' });
  return tablaDeComparar(t.m, 'Módulo', [COLUMNA_DE_RESUELTAS, ...COLUMNAS_DE_RESOLUCION,
    ['24 a 168 h', (s) => (s.resolved ? s.d7 : null), (v) => enPorcentaje(v), null, 'De las resueltas, las que tardaron de 24 a 168 h.'],
    ['168 a 360 h', (s) => (s.resolved ? s.d15 : null), (v) => enPorcentaje(v), 'low', 'De las resueltas, las que tardaron de 168 a 360 h.'],
    ['Escaladas', (s) => (s.resolved ? s.vend : null), (v) => enPorcentaje(v), null, 'De las resueltas, las que han estado en Pendiente de un tercero.']], filasDeLaTabla);
};

export const mediaFrenteASusModulos = (t, filas) => {
  const { m } = t, pt = personaFrenteAlEquipo(m);
  if (!pt) return '';
  const { p, t: equipo } = pt, { own, expected, n } = mediaEsperada(m, m.bySide(filas.filter(t.solved)), pt), empresa = EMPRESAS[m.S.sides[equipo].company];
  const cifras = [], nombres = [];
  cifras[p] = { n: n[0], v: own };
  cifras[equipo] = { n: n[1], v: expected };
  nombres[p] = t.name(p);
  nombres[equipo] = `${empresa}, en sus módulos`;
  return t.ch.kpiCo('Media frente a sus módulos', cifras, (s) => duracion(s.v), { val: (s) => s.v, better: 'low', names: nombres,
    note: `Lo que tardaría ${empresa} con los mismos módulos que ${t.name(p)}: la media del equipo en cada módulo, con el peso que ese módulo tiene en lo suyo.` });
};
