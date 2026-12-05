import { test } from 'node:test';
import assert from 'node:assert/strict';
import { laSabana, pintar } from './ayudantes.js';
import { AL_LIMITE, AL_LIMITE_ABIERTAS, AL_LIMITE_SITUACION, DOCE_ABIERTAS, DOCE_LADO, DOCE_MODULOS, DOCE_SITUACION, SIN_NOTAS, SIN_RESOLUCION, SIN_TIEMPOS, SOLO_NOTAS, TRECE } from './constantes.js';
import { SALIDA_COMPARANDO, SALIDA_CON_RESTO, SALIDA_DEL_LADO, SALIDA_SIN_FILAS, SALIDA_SIN_NOTAS, SALIDA_SIN_RECLAMAR } from './constantes-salidas.js';

test('Pendiente de cliente: lo abierto en Pendiente de cliente del primer lado, sus cifras, sus motivos y por módulo y por centro', () => {
  const { m, html } = pintar({ elegido: ['mo:1'] });
  assert.equal(html, SALIDA_DEL_LADO);
  assert.deepEqual(m.pasos, ['hoy - -', 'hoy - -', 'hoy false mo', 'hoy false ce']);
});

test('la sábana que exporta: de la más antigua a la más reciente, con sus tiempos, su última nota, su motivo y su IDMTTR', () => {
  const { m, ui } = pintar();
  assert.deepEqual(ui.cliSheet.list, [0, 1, 3, 2]);
  assert.deepEqual(laSabana(m, ui), [
    ['Incidencia', '', ['INC000000000001', 'INC000000000002', 'INC000000000004', 'INC000000000003'], null],
    ['Título', '', ['Etiqueta mal', 'Sin guion', 'Lento', 'No imprime'], null],
    ['Prioridad', '', ['Alta', 'Alta', 'Baja', 'Baja'], null],
    ['Responsable', '', ['Persona 7', 'Persona 8', '', 'Persona 7'], null],
    ['Centro', '', ['Centro 3', 'Centro 3', 'Centro 4', 'Centro 4'], null],
    ['Módulo', '', ['Módulo 1', 'Módulo 2', 'Módulo 1', 'Módulo 1'], null],
    ['Antigüedad', 'num', ['6 días 6 h', '5 días 13 h', '4 días 21 h', '17 h'], null],
    ['En pendiente de cliente', 'num', ['6,7 h', '5 días 13 h', '10 min', '1,8 h'], null],
    ['Última nota pública', 'num', ['hace 1 día 9 h', '—', 'hace 17 h', 'hace 1,7 h'], [2000, null, 1000, 100]],
    ['Motivo', '', ['Pide información', 'Comunicar cierre', 'Sin motivo', 'Validar solución'], null],
    ['Veces en pendiente', 'num', ['2', '1', '3', '1'], null],
    ['IDMTTR', 'num', ['+10 h', '+7,7 h', '+5,3 h', '−9 h'], null],
  ]);
});

test('comparando: las cifras de los dos lados; los motivos, los grupos y la sábana, del primero que se ve', () => {
  const { ui, html } = pintar({ comparando: true });
  assert.deepEqual([html, ui.cliSheet.list], [SALIDA_COMPARANDO, [6]]);
});

test('con unos datos de antes, sin notas públicas ni rebotes: lo dice, sin esas cifras ni filtros', () => {
  const { m, ui, html } = pintar({ columnas: SIN_NOTAS }, { cliFilter: 'quiet' });
  assert.deepEqual([html, ui.cliSheet.list], [SALIDA_SIN_NOTAS, [0, 1, 3, 2]]);
  assert.deepEqual(laSabana(m, ui).slice(8, 11), [['Última nota pública', 'num', ['—', '—', '—', '—'], [null, null, null, null]], ['Motivo', '', ['', '', '', ''], null], ['Veces en pendiente', 'num', ['—', '—', '—', '—'], null]]);
});

test('sin lo que se lleva en pendiente ni su última modificación, en pendiente cuenta cero', () => {
  const { m, ui } = pintar({ columnas: SIN_TIEMPOS });
  assert.deepEqual(laSabana(m, ui)[7], ['En pendiente de cliente', 'num', ['0 min', '0 min', '0 min', '0 min'], null]);
});

test('sin nada pendiente de cliente: las cifras a cero, y los motivos y los grupos lo dicen', () => {
  const { ui, html } = pintar({ filas: [] });
  assert.deepEqual([html, ui.cliSheet.list], [SALIDA_SIN_FILAS, []]);
});

test('con más de 10 módulos, los 10 con más pendientes y el resto en una fila', () => {
  assert.equal(pintar({ columnas: DOCE_MODULOS, situacion: DOCE_SITUACION, abiertas: DOCE_ABIERTAS, lado: DOCE_LADO, filas: TRECE }).html, SALIDA_CON_RESTO);
});

test('los filtros de la sábana: sin reclamar, con rebotes o por motivo, a la vista; uno que no existe, o ninguno, no filtra', () => {
  assert.deepEqual([pintar({}, { cliFilter: 'quiet' }).html, pintar({}, { cliFilter: 'quiet' }).ui.cliSheet.list], [SALIDA_SIN_RECLAMAR, [0, 1]]);
  const filtrados = [['reb', [0, 3], 'Filtrado: 2 de 4, con rebotes'], ['r:2', [2], 'Filtrado: 1 de 4, con motivo «Validar solución»'], ['r:9', [], 'Filtrado: 0 de 4, con motivo «undefined»']];
  for (const [filtro, lista, nota] of filtrados) {
    const { ui, html } = pintar({}, { cliFilter: filtro });
    assert.deepEqual([ui.cliSheet.list, html.includes(`<p class="mt-note" data-marca="sabana-filtrada">${nota} (lo que exporta la sábana).`)], [lista, true], filtro);
  }
  for (const filtro of ['xyz', '', null]) assert.deepEqual([pintar({}, { cliFilter: filtro }).ui.cliSheet.list, pintar({}, { cliFilter: filtro }).html], [[0, 1, 3, 2], SALIDA_DEL_LADO.replace(/ mt-sel" data-f="mo:1"/, ' " data-f="mo:1"').replace(/ mt-off" data-f="mo:2"/, ' " data-f="mo:2"')], String(filtro));
});

test('el IDMTTR: una cerrada sin fecha de resolución no cuenta; sin nada más que lo pendiente, no se puede decir cuánto lo mueve', () => {
  const { m, ui } = pintar({ columnas: SIN_RESOLUCION }), soloPendientes = pintar({}, {}, [0, 1, 2, 3]), nada = pintar({}, {}, []);
  assert.deepEqual(laSabana(m, ui).at(-1), ['IDMTTR', 'num', ['+11 h', '+8,3 h', '+5,6 h', '−11 h'], null]);
  assert.match(soloPendientes.html, /<kpi «IDMTTR» —·null 0 min·0 0 min·0 /);
  assert.deepEqual(laSabana(nada.m, nada.ui).at(-1), ['IDMTTR', 'num', ['—', '—', '—', '—'], null]);
});

test('con las notas públicas pero sin los motivos ni los rebotes, también son datos de antes', () => {
  assert.match(pintar({ columnas: SOLO_NOTAS }).html, /<p class="mt-note">Faltan las notas públicas y los rebotes/);
});

test('al límite: una nota y una modificación en el minuto 0 cuentan; justo 24 h sin reclamar, aún no; una resuelta en el minuto 0, en el MTTR', () => {
  const { m, ui, html } = pintar({ columnas: AL_LIMITE, abiertas: AL_LIMITE_ABIERTAS, situacion: AL_LIMITE_SITUACION });
  assert.deepEqual(ui.cliSheet.list, [0, 1, 3]);
  assert.deepEqual(laSabana(m, ui).slice(7, 9), [['En pendiente de cliente', 'num', ['6 días 23 h', '0 min', '0 min'], null], ['Última nota pública', 'num', ['hace 6 días 23 h', 'hace 1 día', '—'], [10000, 1440, null]]]);
  assert.match(html, /<kpi «Sin reclamar más de 24 h» 2·2 /);
  assert.match(html, /<kpi «IDMTTR» \+1 día 20 h·2660\.7142857142853 /);
});

test('con la foto antes de cumplir 24 h, una nota en el minuto 0 aún no es sin reclamar', () => {
  assert.match(pintar({ ahora: 1000, columnas: AL_LIMITE, abiertas: AL_LIMITE_ABIERTAS, situacion: AL_LIMITE_SITUACION }).html, /<kpi «Sin reclamar más de 24 h» 1·1 /);
});

