import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calidadDe, corta, cuando, etiquetaDeImagen, kbDe, localCorta, mayorImagen, notaDe, sinImagen } from '../ayudantes-textos.js';
import { ANALISIS, BLOQUEADO, COMPROBADO } from './constantes.js';

test('la fecha de Remedy, corta: día/mes hora:minutos, sin segundos', () => {
  assert.equal(corta('2026-10-27 09:12:44'), '27/10 09:12');
  assert.equal(corta('2026-10-27 09:12'), '27/10 09:12');
  assert.equal(corta('2026-01-01 00:00:00'), '01/01 00:00');
  assert.equal(corta('2026-12-31 23:59:59'), '31/12 23:59');
  assert.equal(corta('2026-10-27T09:12:44.000Z'), '27/10 09:12');
  assert.equal(corta(''), '/ ');
});

test('cuándo: la fecha corta o, si no la hay, una raya', () => {
  assert.deepEqual(['2026-10-27 09:12:44', '', undefined, null].map((texto) => cuando(texto)), ['27/10 09:12', '—', '—', '—']);
});

test('la hora del bridge, corta, en la hora de este equipo y con ceros a la izquierda', () => {
  assert.equal(localCorta(new Date(2026, 0, 5, 7, 3).toISOString()), '05/01 07:03');
  assert.equal(localCorta(new Date(2026, 10, 25, 18, 40).toISOString()), '25/11 18:40');
  assert.equal(localCorta(new Date(2026, 0, 1, 0, 0).toISOString()), '01/01 00:00');
  assert.equal(localCorta(new Date(2026, 11, 31, 23, 59).toISOString()), '31/12 23:59');
  assert.deepEqual(['', undefined, 'no es una fecha'].map((iso) => localCorta(iso)), ['NaN/NaN NaN:NaN', 'NaN/NaN NaN:NaN', 'NaN/NaN NaN:NaN']);
});

test('el peso en KB redondeados, al menos 1', () => {
  assert.deepEqual([0, 1, 512, 1100, 1535, 1536, 2048, 4096, 10 * 1024 * 1024].map((bytes) => kbDe(bytes)), ['1 KB', '1 KB', '1 KB', '1 KB', '1 KB', '2 KB', '2 KB', '4 KB', '10240 KB']);
  assert.equal(kbDe(-5000), '1 KB');
  assert.equal(kbDe(undefined), 'NaN KB');
});

test('la etiqueta de una imagen en el texto: [imagenN]', () => {
  assert.deepEqual([1, 12, undefined].map((n) => etiquetaDeImagen(n)), ['[imagen1]', '[imagen12]', '[imagenundefined]']);
});

test('quitar una imagen del texto: todas sus etiquetas, sin tocar otras y sin dejar espacios de más', () => {
  assert.equal(sinImagen('a [imagen1] b [imagen1]\nc [imagen1] \nd [imagen1]', 1), 'a b\nc\nd');
  assert.equal(sinImagen('Ver [imagen1] y [imagen12] y [imagen1]', 1), 'Ver y [imagen12] y');
  assert.equal(sinImagen('x [imagen10]', 1), 'x [imagen10]');
  assert.equal(sinImagen('  a  b  ', 1), ' a b');
  assert.equal(sinImagen('[imagen1]', 1), '');
  assert.equal(sinImagen('', 1), '');
  assert.equal(sinImagen('a [imagen1]', undefined), 'a [imagen1]');
});

test('cuánto cuenta lo escrito, sin las imágenes ni los espacios de los lados: sin escribir, muy corta, corta, bien y completa', () => {
  assert.deepEqual(calidadDe('', 400), { pct: 0, label: 'Sin escribir', level: 'low' });
  assert.deepEqual(calidadDe(' [imagen1] [imagen22] ', 400), { pct: 0, label: 'Sin escribir', level: 'low' });
  assert.deepEqual(calidadDe('x', 400), { pct: 0, label: 'Muy corta', level: 'low' });
  assert.deepEqual(calidadDe('[imagen1] x [imagen2]', 400), { pct: 0, label: 'Muy corta', level: 'low' });
  assert.deepEqual(calidadDe('x'.repeat(59), 400), { pct: 15, label: 'Muy corta', level: 'low' });
  assert.deepEqual(calidadDe(`  ${'x'.repeat(59)}  `, 400), { pct: 15, label: 'Muy corta', level: 'low' });
  assert.deepEqual(calidadDe('x'.repeat(60), 400), { pct: 15, label: 'Corta', level: 'mid' });
  assert.deepEqual(calidadDe('x'.repeat(61), 400), { pct: 15, label: 'Corta', level: 'mid' });
  assert.deepEqual(calidadDe('x'.repeat(179), 400), { pct: 45, label: 'Corta', level: 'mid' });
  assert.deepEqual(calidadDe('x'.repeat(180), 400), { pct: 45, label: 'Bien', level: 'good' });
  assert.deepEqual(calidadDe('x'.repeat(200), 400), { pct: 50, label: 'Bien', level: 'good' });
  assert.deepEqual(calidadDe('x'.repeat(399), 400), { pct: 100, label: 'Bien', level: 'good' });
  assert.deepEqual(calidadDe('x'.repeat(400), 400), { pct: 100, label: 'Completa', level: 'ok' });
  assert.deepEqual(calidadDe('x'.repeat(401), 400), { pct: 100, label: 'Completa', level: 'ok' });
  assert.deepEqual(calidadDe('x'.repeat(900), 400), { pct: 100, label: 'Completa', level: 'ok' });
});

test('el comentario cuenta hasta 250, con la misma escala', () => {
  assert.deepEqual([37, 38, 112, 113, 249, 250].map((largo) => calidadDe('x'.repeat(largo), 250).level), ['low', 'mid', 'mid', 'good', 'good', 'ok']);
});

test('sin un pleno con el que medir no hay porcentaje; sin texto no se puede medir', () => {
  assert.deepEqual(calidadDe('x', undefined), { pct: Number.NaN, label: 'Completa', level: 'ok' });
  assert.deepEqual(calidadDe('', 0), { pct: Number.NaN, label: 'Sin escribir', level: 'ok' });
  assert.throws(() => calidadDe(undefined, 400), TypeError);
});

test('la nota del método por su clave: su texto, o nada si falta o no tiene nota', () => {
  assert.equal(notaDe(COMPROBADO, 'initial'), 'La PDA 3 no lee');
  assert.equal(notaDe(COMPROBADO, 'analysis'), ANALISIS.text);
  assert.equal(notaDe(BLOQUEADO, 'initial'), undefined);
  assert.equal(notaDe(COMPROBADO, 'otra'), undefined);
  assert.equal(notaDe(COMPROBADO, undefined), undefined);
  assert.equal(notaDe({ notes: [] }, 'initial'), undefined);
});

test('la mayor imagen que ya hay en un texto: su número, o 0 sin texto, sin imágenes o con etiquetas que no valen', () => {
  assert.equal(mayorImagen('[imagen2] y [imagen10] [imagen3]'), 10);
  assert.equal(mayorImagen('[imagen1]'), 1);
  assert.equal(mayorImagen('[imagen0]'), 0);
  assert.equal(mayorImagen('sin fichas'), 0);
  assert.equal(mayorImagen('[imagenX] [imagen-1] imagen5'), 0);
  assert.equal(mayorImagen(''), 0);
  assert.equal(mayorImagen(), 0);
});
