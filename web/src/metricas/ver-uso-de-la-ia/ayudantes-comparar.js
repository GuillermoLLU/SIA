import { esc } from '../../ui/html.js';
import { decimal, duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { NOTA_DEL_MES } from '../compartido/constantes-notas.js';
import { MINIMO_PARA_MEJOR } from '../compartido/constantes-reglas.js';
import { filasDeIa, filasDelTrabajo, paresDeIa } from './ayudantes-pares.js';
import { COMO_SALE, PARES } from './constantes-pares.js';
import { GRUPOS_DEL_TRABAJO, MODULOS_DE_LA_PERSONA } from './constantes.js';
import { SIN_IA } from '../compartido/constantes-ia.js';
import { seccion } from '../compartido/ayudantes-seccion.js';
import { tablaDeComparar } from '../compartido/ayudantes-comparar.js';
import { mesesComoFilas } from '../compartido/ayudantes-filas.js';
import { nombresDeLosLados, notaPorPersona, volumenPorLado } from '../compartido/ayudantes-lados.js';

const cifra = (t, lados, [etiqueta, valor, formato, mejor, nota, n = (s) => s.n]) => t.ch.kpiCo(etiqueta, lados.map((s) => ({ n: n(s), v: valor(s) })), (x) => (x.v == null ? '—' : formato(x.v)),
  { val: (x) => x.v, better: lados.every((s) => n(s) >= MINIMO_PARA_MEJOR) ? mejor : null, note: nota, names: nombresDeLosLados(t.m) });

const cifrasDeArriba = (t, porLado, lados, { porPersona, equipo }) => [
  cifra(t, lados, ['Con IA, de lo recibido', (s) => (s.n ? s.share : null), (v) => enPorcentaje(v, 1), 'high', 'De lo recibido, lo que tiene alguna marca de IA.']),
  t.ch.kpiCo(`Incidencias con IA${equipo ? ' por persona' : ''}`, volumenPorLado(t.m, porLado.map((l) => l.filter((i) => t.m.DIMS.ia.get(i) !== SIN_IA))), equipo ? (x) => decimal(x.v) : (x) => numero(x.v), { val: (x) => x.v, note: `con alguna marca de IA${equipo ? notaPorPersona(t.m) : ''}`, names: nombresDeLosLados(t.m) }),
  cifra(t, lados, ['Revisadas OK', (s) => s.okShare, (v) => enPorcentaje(v), 'high', 'De las de IA, con revisión humana OK y sin fallo.', (s) => s.ia]),
  cifra(t, lados, ['Con fallo', (s) => s.failShare, (v) => enPorcentaje(v), 'low', 'De las de IA, con alguna marca de fallo o de revisión no OK.', (s) => s.ia]),
  cifra(t, lados, ['Sin revisar', (s) => s.unrevShare, (v) => enPorcentaje(v), null, 'De las de IA, sin revisión ni fallo.', (s) => s.ia]),
  porPersona ? cifra(t, lados, ['Media con IA', (s) => s.avg, duracion, 'low', 'De las resueltas con IA, de la apertura a la resolución.', (s) => s.r.resolved]) : '',
  porPersona ? '' : cifra(t, lados, ['Personas que la usan', (s) => (s.people ? s.users / s.people : null), (v) => enPorcentaje(v), 'high', 'De las personas con incidencias en el periodo, las que tienen alguna con IA.', (s) => s.people])];

const modulosDeLaPersona = (t, filas, suyas) => t.m.group('mo', filas, true).filter((x) => x.k).map((x) => ({ ...x, own: x.rows.filter((i) => suyas.has(i)).length })).filter((x) => x.own)
  .sort((a, b) => b.own - a.own).slice(0, MODULOS_DE_LA_PERSONA).map((x) => [t.m.DIMS.mo.label(x.k), (i) => t.m.C.mo[i] === x.k, `mo:${x.k}`]);

const filaSegunComoSale = (t, porLado, lados, k) => {
  const resueltas = porLado.slice(0, 2).map((l) => t.m.stats(l.filter((i) => t.m.DIMS.ia.get(i) === k).filter(t.solved)));
  return { label: t.m.DIMS.ia.label(k), x: resueltas.map((r, j) => ({ r, H: lados[j].H })), cls: 'mt-clk', attrs: `data-f="ia:${k}"` };
};

const segunComoSale = (t, porLado, lados, notas) => t.ch.card('Según cómo sale', tablaDeComparar(t.m, 'Uso de IA', COMO_SALE,
  [...[0, 1, 2, 3].map((k) => filaSegunComoSale(t, porLado, lados, k)),
    { label: 'Todas las resueltas', x: porLado.slice(0, 2).map((l, j) => ({ r: t.m.stats(l.filter(t.solved)), H: lados[j].H })), cls: 'mt-tot' }], (x) => x.r.resolved, [['Volumen', 1], ['Resolución', 2], ['Seguimiento', 2]]),
{ span: 's12', sub: `Lo resuelto de cada uno, según sus marcas de IA. ${notas}` });

const moduloAModulo = (t, filas, modulos, primero, notas) => t.ch.card('Módulo a módulo', tablaDeComparar(t.m, 'Módulo', [PARES.vol, PARES.ia, PARES.share, PARES.ok, PARES.fail, PARES.avg], filasDeIa(t, filas, modulos, 'Todo'), (x) => x.n, [['Volumen', 1], ['Uso de IA', 2], ['Cómo sale, de las de IA', 2], ['Resolución', 1]]),
  { span: 's12', sub: `Los 15 módulos con más incidencias de ${esc(t.name(primero))}; cada uno, frente al otro en el mismo módulo. ${notas} Clic en un módulo para filtrar.` });

export const comparar = (t, filas) => {
  const { m, ch } = t, porPersona = m.perHead(), porLado = m.bySide(filas), lados = paresDeIa(t, porLado), equipo = porPersona && m.S.sides.some((x) => !x.people);
  const notas = `En verde, quien va mejor (con al menos ${MINIMO_PARA_MEJOR} incidencias cada uno; en cómo sale, ${MINIMO_PARA_MEJOR} con IA).${equipo ? ' Lo de la empresa, por persona de su equipo.' : ''}`;
  const primero = m.S.sides[0].people || !m.S.sides[1].people ? 0 : 1, modulos = porPersona ? modulosDeLaPersona(t, filas, new Set(porLado[primero])) : [];
  return t.grid(t.ask('ia'),
    ch.kpis(...cifrasDeArriba(t, porLado, lados, { porPersona, equipo }).filter(Boolean)),
    seccion('¿Cuánto la usamos?'),
    ch.card('Mes a mes', tablaDeComparar(t.m, 'Mes de apertura', [PARES.vol, PARES.ia, PARES.share, PARES.ok, PARES.fail, ...(porPersona ? [PARES.avg] : [])], filasDeIa(t, filas, mesesComoFilas(t.m), 'Total'), (x) => x.n, [['Volumen', 1], ['Uso de IA', 2], ['Cómo sale, de las de IA', 2], ...(porPersona ? [['Resolución', 1]] : [])]),
      { span: 's12', sub: `${NOTA_DEL_MES} ${notas} Clic en un mes para filtrar.` }),
    seccion('¿En qué trabajo la usamos?'),
    ch.card('En qué trabajo', tablaDeComparar(t.m, 'Corte', [PARES.vol, PARES.ia, PARES.share, PARES.part, PARES.ok, PARES.fail], filasDelTrabajo(t, filas), (x) => x.n, GRUPOS_DEL_TRABAJO),
      { span: 's12', sub: `«% de su IA»: de todas las incidencias con IA de cada uno, las de esta fila (cada bloque suma el 100 %). ${notas} Clic en una fila para filtrar.` }),
    porPersona && modulos.length ? moduloAModulo(t, filas, modulos, primero, notas) : '',
    porPersona ? seccion('¿Cómo sale?') : '',
    porPersona ? segunComoSale(t, porLado, lados, `${notas} Clic en una fila para filtrar.`) : '');
};
