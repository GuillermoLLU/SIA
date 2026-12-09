import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barrasDeTiempo, escalaDeTiempo, sumaDeTramos, susMedianas, todas as todasLasCifras, totalDeLaMediana, tramosQueHay } from '../ayudantes-barras-de-tiempo.js';
import { barrasDeLasQueMas, barrasPorAntiguedad, barrasPorPrioridad, cuantasEnEstado } from '../ayudantes-barras.js';
import { cifrasDe } from '../ayudantes-cifras.js';
import { cifrasDeLosTiempos, cifrasPorLado } from '../ayudantes-cifras-por-lado.js';
import { diasDeCadaTipo, diasDelPeriodo, entradasDeCadaTipo } from '../ayudantes-dias.js';
import { media, mediana, suma } from '../ayudantes-estadistica.js';
import { conUnDecimal, porcentajeConUnDecimal } from '../ayudantes-formato.js';
import { minutosDeTrabajo } from '../ayudantes-horario.js';
import { ladosQueSeVen } from '../ayudantes-lados.js';
import { abiertaAhora, deHoy, enLaCorona, estaElegido, periodoDeEntrada, porLado, recibidas } from '../ayudantes-listas.js';
import { relojDe } from '../ayudantes-reloj.js';
import { segmentos } from '../ayudantes-segmentos.js';
import { mediasDeLaSemana } from '../ayudantes-semana.js';
import { quienVaMejor } from '../ayudantes-tono.js';
import { tramosDe } from '../ayudantes-tramos.js';
import { herramientas, modelo, todas } from './ayudantes-calculos.js';
import { ANTIGUAS, BARRAS, CIFRAS, COLUMNAS_ANTIGUAS, CORONA, DE_SISU, DIA, ESTADOS_DE_PRUEBA, HORA, SEMANA, TRAMOS_AL_LIMITE, TRECE_TIPOS } from './constantes-calculos.js';

test('los minutos de trabajo de SISU: de lunes a viernes, de 7 a 22 h; nada si el final no va después del principio', () => {
  assert.deepEqual([minutosDeTrabajo(0, DIA, 1), minutosDeTrabajo(5 * DIA, 7 * DIA, 1), minutosDeTrabajo(6 * HORA, 8 * HORA, 1), minutosDeTrabajo(10, 10, 1), minutosDeTrabajo(10 * HORA, 9 * HORA, 1),
    minutosDeTrabajo(4 * DIA + 20 * HORA, 7 * DIA + 8 * HORA, 1), minutosDeTrabajo(0, 7 * DIA, 1), minutosDeTrabajo(0, DIA, 6), minutosDeTrabajo(-DIA, 0, 1), minutosDeTrabajo(22 * HORA, DIA + 7 * HORA, 1)],
  [15 * HORA, 0, HORA, 0, 0, 3 * HORA, 75 * HORA, 0, 0, 0]);
});

test('el reloj de cada incidencia: las de SISU, en su horario de atención; las de SGA, en tiempo natural y nunca negativo', () => {
  const reloj = relojDe(modelo([{ ss: 0 }, { ss: 1 }]));
  assert.deepEqual([reloj(0, 6 * HORA, 8 * HORA), reloj(1, 6 * HORA, 8 * HORA), reloj(0, 5 * DIA, 6 * DIA), reloj(1, 5 * DIA, 6 * DIA), reloj(1, 10, 5), reloj(0, 10, 5), reloj(1, 0, 0)],
    [HORA, 2 * HORA, 0, DIA, 0, 0, 0]);
});

test('los cuatro tiempos de una incidencia, al límite: atendida o no, abierta con lo de desde su último cambio, cancelada y con más espera que tiempo', () => {
  const tramos = tramosDe(modelo(TRAMOS_AL_LIMITE));
  assert.deepEqual(TRAMOS_AL_LIMITE.map((_, i) => tramos(i)), [
    { tatt: 100, tan: 400, tesc: 300, tpc: 200, ttr: 1000 }, { tatt: 500, tan: 0, tesc: 0, tpc: 0, ttr: 500 }, { tatt: 50, tan: 6950, tesc: 0, tpc: 3000, ttr: 10000 },
    { tatt: 50, tan: 8950, tesc: 1000, tpc: 0, ttr: 10000 }, null, { tatt: 100, tan: 0, tesc: 0, tpc: 0, ttr: 100 }, { tatt: 0, tan: 100, tesc: 0, tpc: 0, ttr: 100 },
    { tatt: 0, tan: 0, tesc: 0, tpc: 0, ttr: 0 }, { tatt: 10, tan: 9990, tesc: 0, tpc: 0, ttr: 10000 }, { tatt: 10, tan: 0, tesc: 0, tpc: 9990, ttr: 10000 },
    { tatt: 10, tan: 9990, tesc: 0, tpc: 0, ttr: 10000 }, { tatt: 50, tan: 0, tesc: 50, tpc: 0, ttr: 100 }, { tatt: 50, tan: 0, tesc: 20, tpc: 30, ttr: 100 },
    { tatt: 10, tan: 990, tesc: 0, tpc: 0, ttr: 1000 }, { tatt: 100, tan: 0, tesc: 0, tpc: 0, ttr: 100 }, { tatt: 50, tan: 9950, tesc: 0, tpc: 0, ttr: 10000 },
    { tatt: 10, tan: 0, tesc: 0, tpc: 9990, ttr: 10000 }, { tatt: 0, tan: 0, tesc: 0, tpc: 0, ttr: 0 },
  ]);
});

test('los tiempos con unos datos de antes: la primera atención, el paso a En curso; las esperas, las de toda la vida; sin ellas, 0', () => {
  const tramos = tramosDe(modelo(ANTIGUAS, { columnas: COLUMNAS_ANTIGUAS })), sinEsperas = tramosDe(modelo(ANTIGUAS, { columnas: { fa: undefined, aPv: undefined, aPc: undefined } }));
  assert.deepEqual([tramos(0), tramos(1), tramos(2), sinEsperas(0)], [{ tatt: 100, tan: 400, tesc: 300, tpc: 200, ttr: 1000 }, { tatt: 100, tan: 900, tesc: 0, tpc: 0, ttr: 1000 },
    { tatt: 1000, tan: 0, tesc: 0, tpc: 0, ttr: 1000 }, { tatt: 100, tan: 900, tesc: 0, tpc: 0, ttr: 1000 }]);
});

test('en SISU solo el Tatt va en su horario; desde la primera atención, todo en tiempo natural; en SGA, todo natural', () => {
  const tramos = tramosDe(modelo(DE_SISU));
  assert.deepEqual([tramos(0), tramos(1), tramos(2)], [{ tatt: HORA, tan: 4 * HORA - 120, tesc: 60, tpc: 60, ttr: 5 * HORA }, { tatt: HORA, tan: 4 * HORA, tesc: 0, tpc: 0, ttr: 5 * HORA },
    { tatt: 13 * HORA, tan: 4 * HORA, tesc: 0, tpc: 0, ttr: 17 * HORA }]);
});

test('suma, media y mediana: vacías, de una, impar y par, sin tocar la lista', () => {
  const lista = [4, 1, 3, 2];
  assert.deepEqual([suma([]), suma([2.5, -1]), media([]), media([1, 2]), mediana([]), mediana([5]), mediana([3, 1, 2]), mediana(lista), mediana([-1, 0]), lista],
    [0, 1.5, null, 1.5, null, 5, 2, 2.5, -0.5, [4, 1, 3, 2]]);
});

test('los días del periodo: enteros, sin mirar la hora; sin periodo o al revés, ninguno', () => {
  assert.deepEqual([diasDelPeriodo(0, 7 * DIA), diasDelPeriodo(10 * HORA, 7 * DIA), diasDelPeriodo(0, 6 * DIA + 9 * HORA), diasDelPeriodo(3 * DIA + 22 * HORA, 4 * DIA + 2 * HORA), diasDelPeriodo(5 * DIA, 5 * DIA), diasDelPeriodo(DIA, 0), diasDelPeriodo(0, 1), diasDelPeriodo(5 * DIA + HORA, 5 * DIA + HORA)],
    [7, 7, 7, 2, 0, 0, 1, 0]);
});

test('fin de semana: sábado y domingo, también antes del minuto 0; los días de cada tipo y lo que entra en cada uno', () => {
  const m = modelo(SEMANA);
  assert.deepEqual([[-3, -2, -1, 0, 4, 5, 6, 7].map((d) => diasDeCadaTipo(1, d, 1)[1] === 1), diasDeCadaTipo(0, 0, 1), diasDeCadaTipo(1, 0, 7), diasDeCadaTipo(1, 0, 0), diasDeCadaTipo(1, 5, 2), diasDeCadaTipo(1, -1, 1),
    entradasDeCadaTipo(m, todas(SEMANA), 1, 0, 7), entradasDeCadaTipo(m, [], 1, 0, 7), entradasDeCadaTipo(m, todas(SEMANA), 1, 1, 1), entradasDeCadaTipo(m, todas(SEMANA), 1, -1, 1)],
  [[false, true, true, false, false, true, true, false], [0, 1], [5, 2], [0, 0], [0, 2], [0, 1], [15, 3], [0, 0], [5, 0], [0, 1]]);
});

test('las entrantes entre semana y en finde: la media de cada tipo de día, con los días sin ninguna; sin días de un tipo, null', () => {
  const m = modelo(SEMANA), l = todas(SEMANA);
  assert.deepEqual([mediasDeLaSemana(m, l, 0, 7 * DIA), mediasDeLaSemana(m, l, 0, 3 * DIA), mediasDeLaSemana(m, l, 5 * DIA, 7 * DIA), mediasDeLaSemana(m, [], 0, 7 * DIA), mediasDeLaSemana(m, l, DIA, DIA), mediasDeLaSemana(m, l, 10 * HORA, 2 * DIA)],
    [{ weekday: 3, weekend: 1.5 }, { weekday: 5, weekend: null }, { weekday: null, weekend: 1.5 }, { weekday: 0, weekend: 0 }, { weekday: null, weekend: null }, { weekday: 7.5, weekend: null }]);
});

test('las cifras de unas filas: recibidas, entre semana y en finde, % resuelto, los cuatro tiempos de media y de mediana, de cuántas, el MTTR y el IDMTTR', () => {
  const m = modelo(CIFRAS, { snap: 6 * DIA }), resuelta = (i) => m.C.res[i] >= 0;
  assert.deepEqual(cifrasDe(m, todas(CIFRAS), [0, 7 * DIA], resuelta), {
    n: 6, perWeekday: 0.8, perWeekend: 0.5, resolved: 0.5, tatt: 147.5, tan: 142.5, tesc: 345, tpc: 75,
    med: { tatt: 40, tan: 200, tesc: 1380, tpc: 300, mttr: 650 }, medN: { tatt: 4, tan: 3, tesc: 1, tpc: 1, ttr: 4 }, mttr: 710, idmttr: 182.5,
  });
  assert.deepEqual(cifrasDe(m, [], [0, 7 * DIA], resuelta), { n: 0, perWeekday: 0, perWeekend: 0, resolved: null, tatt: null, tan: null, tesc: null, tpc: null,
    med: { tatt: null, tan: null, tesc: null, tpc: null, mttr: null }, medN: { tatt: 0, tan: 0, tesc: 0, tpc: 0, ttr: 0 }, mttr: null, idmttr: null });
  assert.deepEqual(cifrasDe(m, [0, 4], [0, 0], resuelta), { n: 2, perWeekday: null, perWeekend: null, resolved: 0.5, tatt: 10, tan: 90, tesc: 0, tpc: 0,
    med: { tatt: 10, tan: 90, tesc: null, tpc: null, mttr: 100 }, medN: { tatt: 1, tan: 1, tesc: 0, tpc: 0, ttr: 1 }, mttr: 100, idmttr: null });
  const deUnMinuto = modelo([{ rep: 0, res: 2, fa: 1 }]);
  assert.deepEqual([cifrasDe(deUnMinuto, [0], [0, DIA], resuelta).med, cifrasDe(deUnMinuto, [0], [0, DIA], resuelta).medN], [{ tatt: 1, tan: 1, tesc: null, tpc: null, mttr: 2 }, { tatt: 1, tan: 1, tesc: 0, tpc: 0, ttr: 1 }]);
});

test('quién va mejor: en verde el mejor y en rojo el peor; sin sentido, sin una de las dos o empate, sin color', () => {
  assert.deepEqual([quienVaMejor(10, 20, 'low'), quienVaMejor(10, 20, 'high'), quienVaMejor(20, 10, 'low'), quienVaMejor(0, -1, 'high'), quienVaMejor(10, 10, 'low'), quienVaMejor(10, 20, null), quienVaMejor(null, 20, 'low'), quienVaMejor(10, null, 'high'), quienVaMejor(null, null, 'low')],
    [['good', 'bad'], ['bad', 'good'], ['bad', 'good'], ['good', 'bad'], ['', ''], ['', ''], ['', ''], ['', ''], ['', '']]);
});

test('los tramos de una barra: Tatt, Tan, Tesc y Tpc, sin los que no hay', () => {
  assert.deepEqual([segmentos({ tatt: 10, tan: 20, tesc: 30, tpc: 15 }).map((s) => [s.nombre, s.k, s.v, s.cls]), segmentos({ tatt: 10, tan: null, tesc: 30, tpc: 0 }).map((s) => s.nombre), segmentos({}), segmentos({ tatt: -5, tan: 0.5 }).map((s) => s.v)],
    [[['Tatt', 'tatt', 10, 'mt-part0'], ['Tan', 'tan', 20, 'mt-part1'], ['Tesc', 'tesc', 30, 'mt-part2'], ['Tpc', 'tpc', 15, 'mt-part4']], ['Tatt', 'Tesc'], [], [0.5]]);
});

test('los formatos: con un decimal como mucho y el porcentaje con uno', () => {
  assert.deepEqual([conUnDecimal(2), conUnDecimal(2.46), conUnDecimal(0), conUnDecimal(-1.25), porcentajeConUnDecimal(0.123), porcentajeConUnDecimal(0), porcentajeConUnDecimal(1)], ['2', '2,5', '0', '-1,3', '12,3 %', '0,0 %', '100,0 %']);
});

test('lo de la corona: lo abierto que se abrió antes del final del periodo y lo resuelto en el periodo; lo abierto ahora; y si un filtro está elegido', () => {
  const m = modelo(CORONA, { periodo: [10, DIA], filtros: { sit: new Set([6]), es: new Set([0, 1]) } }), t = herramientas(m), corona = enLaCorona(t), abierta = abiertaAhora(m);
  assert.deepEqual([todas(CORONA).map(corona), todas(CORONA).map(abierta), estaElegido(m, 'sit:6'), estaElegido(m, 'sit:5'), estaElegido(m, 'es:0|es:1'), estaElegido(m, 'es:1|sit:5'), estaElegido(m, 'age:1')],
    [[true, false, true, false, false, true, false, true], [true, false, 0, 0, 0, 0, 0, 0], true, false, true, false, false]);
});

test('las filas de cada lado: con lo que se pide sin el filtro de unas dimensiones, lo abierto de hoy y el periodo hasta la última carga', () => {
  const filas = [{ lado: 0 }, { lado: 1 }, { lado: 0 }], m = modelo(filas, { periodo: [DIA, 9 * DIA] }), sd = { of: (P) => [P[1], P[0]] };
  assert.deepEqual([porLado(m, sd, [0, 1, 2]), recibidas(m, sd, [2, 1], ['pr']), deHoy(m, sd, ['sit'], (i) => i !== 1), periodoDeEntrada(m), periodoDeEntrada(modelo([], { periodo: [0, DIA] })), m.pedidas],
    [[[1], [0, 2]], [[1], [2]], [[], [0, 2]], [DIA, 7 * DIA], [0, DIA], [[['pr'], false, null], [['sit'], true, true]]]);
});

test('las barras: por antigüedad, por prioridad y las que más tienen (como mucho 12, de más a menos y, con empate, por orden de aparición); y cuántas hay en cada estado', () => {
  const m = modelo([...ESTADOS_DE_PRUEBA, ...TRECE_TIPOS]), l = [0, 1, 2, 3, 4, 5], cuantas = cuantasEnEstado(m, l);
  assert.deepEqual([barrasPorAntiguedad(m, l), barrasPorPrioridad(m, l), barrasDeLasQueMas(m, 'k3', l), barrasDeLasQueMas(m, 'k3', []), barrasDeLasQueMas(m, 'k3', todas(TRECE_TIPOS).map((i) => i + 6)).map((b) => b.v), cuantas({ sits: [1, 2] }), cuantas({ sits: [5] }), cuantasEnEstado(m, [])({ sits: [4] })], [
    [{ label: 'Edad 0', v: 2, f: 'age:0' }, { label: 'Edad 1', v: 0, f: 'age:1' }, { label: 'Edad 2', v: 2, f: 'age:2' }, { label: 'Edad 3', v: 0, f: 'age:3' }, { label: 'Edad 4', v: 2, f: 'age:4' }],
    [{ label: 'P1', v: 2, f: 'pr:1' }, { label: 'P2', v: 2, f: 'pr:2' }, { label: 'P3', v: 1, f: 'pr:3' }],
    [{ label: 'Tipo 3', v: 3, f: 'k3:3' }, { label: 'Tipo 1', v: 2, f: 'k3:1' }, { label: 'Tipo 2', v: 1, f: 'k3:2' }], [], [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 2, 0, 0,
  ]);
});

test('los lados que se ven: comparando SISU y SGA, los dos sistemas del primer lado; si no, los lados, con su nombre', () => {
  const filas = [{ ss: 0, lado: 1 }, { ss: 1, lado: 1 }, { ss: 0, lado: 0 }], P = [[2], [0, 1]];
  const sistemas = ladosQueSeVen({ ...herramientas(modelo(filas, { lados: [1] }), { ssCmp: true }) }), lados = ladosQueSeVen(herramientas(modelo(filas, { lados: [1, 0], comparando: true }), { ssCmp: true }));
  const uno = ladosQueSeVen(herramientas(modelo(filas), {}));
  assert.deepEqual([sistemas.ks, sistemas.name(1), sistemas.of(P), lados.ks, lados.name(1), lados.of(P), uno.ks, uno.of(P)], [[0, 1], 'SGA', [[0], [1]], [1, 0], 'Otra', [[0, 1], [2]], [0], [[2]]]);
});

const MEDIA = { cifras: todasLasCifras, total: sumaDeTramos }, MEDIANA = { cifras: susMedianas, total: totalDeLaMediana };

test('las barras de los tiempos: sin escalar y escaladas, de cada lado; con la media, la suma de los tramos; con la mediana, la del TTR; y su escala', () => {
  const media = barrasDeTiempo(BARRAS, MEDIA), mediana = barrasDeTiempo(BARRAS, MEDIANA);
  assert.deepEqual([media.map((b) => [b.j, b.kind, b.n, b.seg.map((s) => s.nombre), b.ttr, b.total, b.cnt]), mediana.map((b) => [b.seg.map((s) => `${s.nombre} ${s.v}`), b.ttr, b.total]),
    escalaDeTiempo(media), escalaDeTiempo(mediana), escalaDeTiempo([]), escalaDeTiempo([{ seg: [{ v: 0.5 }], total: 0.2 }]), tramosQueHay(media).map(([n]) => n), tramosQueHay([]), barrasDeTiempo([], MEDIA)], [
    [[0, 'Sin escalar', 3, ['Tatt', 'Tan', 'Tpc'], 35, 35, { tatt: 3 }], [1, 'Sin escalar', 2, ['Tatt'], 40, 40, {}], [0, 'Escaladas', 1, [], null, 0, {}], [1, 'Escaladas', 2, ['Tatt', 'Tan', 'Tesc', 'Tpc'], 10, 10, {}]],
    [[['Tatt 8', 'Tpc 5'], 30, 30], [['Tatt 40'], 50, 50], [[], null, 0], [['Tesc 3'], 12, 12]], 40, 50, 1, 1, ['Tatt', 'Tan', 'Tesc', 'Tpc'], [], []]);
});

test('las cifras de cada lado y las de los tiempos, sin escalar y escaladas, del periodo hasta la última carga', () => {
  const filas = [{ rep: 0, res: 100, fa: 10, lado: 0 }, { rep: 0, res: 200, fa: 20, aPv: 50, lado: 0 }, { rep: 0, res: 20, fa: 5, lado: 1 }], m = modelo(filas, { periodo: [0, 9 * DIA] }), t = herramientas(m), sd = { of: (P) => P };
  assert.deepEqual([cifrasPorLado(t, sd, [0, 1, 2]).map((f) => [f.n, f.resolved, f.mttr, f.perWeekday, f.perWeekend]), cifrasDeLosTiempos(t, sd, [0, 1, 2]).map(([j, a, b]) => [j, a.n, a.mttr, b.n, b.tesc]), m.pedidas],
    [[[2, 1, 150, 0.4, 0], [1, 0, 20, 0.2, 0]], [[0, 1, 100, 1, 50], [1, 1, 20, 0, null]], [[['es'], false, null]]]);
});
