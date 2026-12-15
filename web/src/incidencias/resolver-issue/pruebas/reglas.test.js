import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calidadDe, esBreve, categoriasQueCasan, corta, dejaElInforme, etiquetaDeCategoria, etiquetaDeImagen, faltaElMotivo, faltaEnElPaso, sigueSugerida, textoDeSugerida, fasesPara, imagenesDelTexto, localCorta, pasoDondeSeguir, pesoDe, resumenDe, saludo, sinImagen } from '../ayudantes-reglas.js';
import { CATEGORIAS, COMPLETO, COMPROBADO, CON_RESOLUCION, IMAGENES, MITAD } from './constantes.js';

test('lo que falta para salir de cada paso: el primer campo vacío o solo con espacios; el informe pide la categoría', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => faltaEnElPaso(n, COMPLETO)), [null, null, null, null, null]);
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => faltaEnElPaso(n, {})), ['Nota interna de resolución', '¿Qué ha ocurrido?', '¿Cómo se ha resuelto?', '¿Qué se hará para que no se repita?', 'Categoría de cierre']);
  assert.equal(faltaEnElPaso(2, { what: '  \n ' }), '¿Qué ha ocurrido?');
  assert.equal(faltaEnElPaso(1, { note: null }), 'Nota interna de resolución');
  assert.equal(faltaEnElPaso(1, { note: 7 }), 'Nota interna de resolución');
  assert.equal(faltaEnElPaso(5, { category: ' x ' }), null);
});

test('un borrador se retoma en su paso si los de antes siguen completos; si no, en el primero que falta; nunca en el informe', () => {
  assert.equal(pasoDondeSeguir(COMPROBADO, null), 1);
  assert.equal(pasoDondeSeguir(COMPROBADO, { ...COMPLETO, step: 3 }), 3);
  assert.equal(pasoDondeSeguir(COMPROBADO, { ...COMPLETO, step: 5 }), 4);
  assert.equal(pasoDondeSeguir(COMPROBADO, { ...COMPLETO, what: ' ', step: 4 }), 2);
  assert.equal(pasoDondeSeguir(COMPROBADO, { ...COMPLETO, note: null, step: 3 }), 1);
  assert.equal(pasoDondeSeguir(CON_RESOLUCION, { ...COMPLETO, note: '  ', step: 3 }), 3);
  assert.equal(pasoDondeSeguir(COMPROBADO, { ...COMPLETO, note: 'x', step: 1 }), 1);
  assert.equal(pasoDondeSeguir(COMPROBADO, { ...COMPLETO, how: '', step: 2 }), 2);
  assert.equal(pasoDondeSeguir(COMPROBADO, { ...COMPLETO, note: '', what: '', step: 4 }), 1);
  assert.equal(pasoDondeSeguir(CON_RESOLUCION, { ...COMPLETO, note: null, what: '', step: 4 }), 2);
  assert.equal(pasoDondeSeguir(COMPROBADO, { ...COMPLETO, note: '   ', step: 2 }), 1);
});

test('las fechas, cortas: la de Remedy tal cual y la del bridge en la hora de este equipo', () => {
  assert.equal(corta('2026-10-27 09:12:44'), '27/10 09:12');
  assert.equal(localCorta(new Date(2026, 0, 5, 7, 3).toISOString()), '05/01 07:03');
  assert.equal(localCorta(new Date(2026, 10, 25, 18, 40).toISOString()), '25/11 18:40');
});

test('el peso: en KB redondeados (al menos 1) hasta el mega; luego en MB con un decimal y coma', () => {
  assert.deepEqual([0, 512, 1100, 1535, 1536, 1024 * 1024 - 1, 1024 * 1024, 1.55 * 1024 * 1024, 1099956].map(pesoDe), ['1 KB', '1 KB', '1 KB', '1 KB', '2 KB', '1024 KB', '1,0 MB', '1,6 MB', '1,0 MB']);
});

test('las imágenes de un texto son las que nombra con [imagenN]; quitar una del texto deja los espacios en su sitio', () => {
  assert.equal(etiquetaDeImagen(3), '[imagen3]');
  assert.deepEqual(imagenesDelTexto(IMAGENES, 'ver [imagen2] y [imagen9]').map((imagen) => imagen.n), [2]);
  assert.deepEqual(imagenesDelTexto(IMAGENES, ''), []);
  assert.equal(sinImagen('a [imagen1] b [imagen1]\nc [imagen1] \nd [imagen1]', 1), 'a b\nc\nd');
  assert.equal(sinImagen('x [imagen10]', 1), 'x [imagen10]');
  assert.equal(sinImagen('a  b', 1), 'a b');
});

test('cuánto cuenta lo escrito, sin las fichas: sin escribir, muy corta, corta, bien y completa, con su porcentaje', () => {
  assert.deepEqual(calidadDe('', 400), { pct: 0, label: 'Sin escribir', level: 'low' });
  assert.deepEqual(calidadDe(' [imagen1] ', 400), { pct: 0, label: 'Sin escribir', level: 'low' });
  assert.deepEqual(calidadDe('x'.repeat(59), 400), { pct: 15, label: 'Muy corta', level: 'low' });
  assert.deepEqual(calidadDe('x'.repeat(60), 400), { pct: 15, label: 'Corta', level: 'mid' });
  assert.deepEqual(calidadDe('x'.repeat(179), 400), { pct: 45, label: 'Corta', level: 'mid' });
  assert.deepEqual(calidadDe('x'.repeat(180), 400), { pct: 45, label: 'Bien', level: 'good' });
  assert.deepEqual(calidadDe('x'.repeat(399), 400), { pct: 100, label: 'Bien', level: 'good' });
  assert.deepEqual(calidadDe('x'.repeat(400), 400), { pct: 100, label: 'Completa', level: 'ok' });
  assert.deepEqual(calidadDe('x'.repeat(900), 250), { pct: 100, label: 'Completa', level: 'ok' });
  assert.deepEqual(calidadDe(`  ${'x'.repeat(59)}  `, 400), { pct: 15, label: 'Muy corta', level: 'low' });
  assert.equal(calidadDe('x'.repeat(200), 400).pct, 50);
  assert.equal(calidadDe('[imagen1] x [imagen2]', 400).pct, 0);
});

test('un paso de texto muy breve se avisa; el informe, no', () => {
  assert.deepEqual([esBreve(1, { note: 'x' }), esBreve(2, { what: 'w'.repeat(37) }), esBreve(2, { what: 'w'.repeat(38) }), esBreve(5, { category: '' }), esBreve(5, { category: 'bug' })], [true, true, false, false, false]);
});

test('se deja el informe solo al salir de él hacia otro paso', () => {
  assert.deepEqual([dejaElInforme(5, 4), dejaElInforme(5, 5), dejaElInforme(4, 3), dejaElInforme(4, 5)], [true, false, false, false]);
});

test('la categoría: su texto o nada; y las que casan con lo escrito, sin tildes ni mayúsculas ni espacios', () => {
  assert.deepEqual([etiquetaDeCategoria(CATEGORIAS, 'bug'), etiquetaDeCategoria(CATEGORIAS, ''), etiquetaDeCategoria(CATEGORIAS, 'otra')], ['Bug del sistema', '', '']);
  assert.deepEqual(categoriasQueCasan(CATEGORIAS, ''), ['bug', 'operativa', 'usuarios']);
  assert.deepEqual(categoriasQueCasan(CATEGORIAS, '  OPERATIVA '), ['operativa']);
  assert.deepEqual(categoriasQueCasan([{ id: 'r', label: 'Réplica' }], 'replica'), ['r']);
  assert.deepEqual(categoriasQueCasan(CATEGORIAS, 'zzz'), []);
  assert.deepEqual(categoriasQueCasan(CATEGORIAS, 'oper'), ['operativa']);
  assert.deepEqual(categoriasQueCasan([{ id: 'a', label: 'Áé' }], 'ae'), ['a']);
});

test('las fases de la IA: unificar archivos solo si los hay', () => {
  assert.deepEqual(fasesPara(true).map((fase) => fase.key), ['read', 'improve', 'files', 'draft']);
  assert.deepEqual(fasesPara(false).map((fase) => fase.key), ['read', 'improve', 'draft']);
});

test('el resumen de lo escrito: extracto sin fichas ni saltos, cuánto cuenta y cuántas imágenes', () => {
  const [nota, causa, solucion, prevencion] = resumenDe({ ...MITAD, note: `  ${'a'.repeat(178)}  bc\n d` });
  assert.deepEqual([nota.n, nota.titulo, nota.extracto, nota.extracto.length], [1, 'Nota interna', `${'a'.repeat(178)}…`, 179]);
  assert.deepEqual(causa, { n: 2, titulo: 'Causa', extracto: 'w'.repeat(125), label: 'Bien', level: 'good', imagenes: 0 });
  assert.deepEqual(solucion, { n: 3, titulo: 'Solución', extracto: 'h', label: 'Muy corta', level: 'low', imagenes: 2 });
  assert.deepEqual(prevencion, { n: 4, titulo: 'Prevención', extracto: '', label: 'Sin escribir', level: 'low', imagenes: 0 });
  assert.equal(resumenDe({ ...MITAD, note: 'x'.repeat(180) })[0].extracto, 'x'.repeat(180));
  assert.equal(resumenDe({ ...MITAD, note: 'x'.repeat(181) })[0].extracto, `${'x'.repeat(179)}…`);
  assert.equal(resumenDe({ ...MITAD, note: 'a [imagen1] b [imagen2]\n\tc' })[0].extracto, 'a b c');
  assert.equal(resumenDe({ ...MITAD, note: `${'x'.repeat(178)} yz` })[0].extracto, `${'x'.repeat(178)}…`);
});

test('el saludo, por idioma y hora', () => {
  assert.deepEqual([0, 13, 14, 20, 21, 23].map((hora) => saludo('es', hora)), ['Buenos días:', 'Buenos días:', 'Buenas tardes:', 'Buenas tardes:', 'Buenas noches:', 'Buenas noches:']);
  assert.deepEqual([11, 12, 17, 18, 23].map((hora) => saludo('en', hora)), ['Good morning,', 'Good afternoon,', 'Good afternoon,', 'Good evening,', 'Good evening,']);
});

for (const [valores, falta] of [
  [{ category: 'NO ANALIZADA', unanalyzed: 'sin-logs' }, false],
  [{ category: 'NO ANALIZADA', unanalyzed: '' }, true],
  [{ category: 'NO ANALIZADA', unanalyzed: '   ' }, true],
  [{ category: 'NO ANALIZADA' }, true],
  [{ category: 'BBDD' }, false],
  [{ category: 'no analizada' }, false],
  [{}, false],
]) {
  test(`${JSON.stringify(valores)}: ${falta ? 'falta' : 'no falta'} por qué no se analizó`, () => assert.equal(faltaElMotivo(valores), falta));
}

test('el texto de la sugerida: con su porqué, si lo tiene', () => {
  assert.deepEqual([textoDeSugerida('Cae el DB2.'), textoDeSugerida(''), textoDeSugerida(undefined)], ['Sugerida por SIA · Cae el DB2.', 'Sugerida por SIA', 'Sugerida por SIA']);
});

for (const [guardado, sigue] of [
  [{ category: 'BBDD', suggested: 'BBDD' }, true],
  [{ category: 'BBDD', suggested: 'HOST' }, false],
  [{ category: '', suggested: '' }, false],
  [{ category: 'BBDD' }, false],
  [null, false],
  [undefined, false],
]) {
  test(`${JSON.stringify(guardado)}: ${sigue ? 'sigue' : 'no sigue'} siendo la sugerida`, () => assert.equal(sigueSugerida(guardado), sigue));
}
