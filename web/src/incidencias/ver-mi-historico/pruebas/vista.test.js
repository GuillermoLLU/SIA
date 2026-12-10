import { test } from 'node:test';
import assert from 'node:assert/strict';
import { historicoHtml } from '../ver-mi-historico.js';
import { SEMANAS, SIN_NADA } from './constantes.js';

test('la tarjeta: su título con la leyenda de SGA y SISU, las semanas y la nota de lo medido', () => {
  assert.match(historicoHtml(SEMANAS), /^<section class="iss-card iss-hist" data-marca="mi-historico">\s*<div class="iss-card-h"><h3>Histórico semanal<\/h3><span class="iss-legend"><i><\/i>SGA <i class="sisu"><\/i>SISU<\/span><\/div>\s*<div class="iss-weeks"[^]*<\/div>\s*<p class="iss-foot">Medido con el uso de SIA\. Las resueltas se sumarán cuando se resuelva desde SIA\.<\/p>\s*<\/section>$/);
});

test('sin nada medido, o sin semanas, la nota dice que se irá llenando', () => {
  const nota = 'Se irá llenando con el uso de SIA: cada incidencia que cojas cuenta. Las resueltas se sumarán cuando se resuelva desde SIA.';
  assert.deepEqual([historicoHtml(SIN_NADA), historicoHtml([])].map((h) => h.match(/<p class="iss-foot">([^<]*)<\/p>/)[1]), [nota, nota]);
});
