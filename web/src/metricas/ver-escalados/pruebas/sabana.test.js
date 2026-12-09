import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ponerLaSabana } from '../ayudantes-sabana.js';
import { ABIERTAS, DEL_PERIODO } from '../constantes-modos.js';
import { herramientas, sabanaDe } from './ayudantes.js';
import { SABANA_DE_LAS_ABIERTAS, SABANA_DEL_PERIODO } from './constantes-salidas.js';

test('la sábana que se descarga: sus incidencias y, de cada una, sus datos y sus tiempos; abiertas, con el Tesc-r y su antigüedad; del periodo, con el tiempo total', () => {
  const abiertas = herramientas(), periodo = herramientas();
  ponerLaSabana(abiertas, { lista: [0, 3], base: { mttr: 1075, n: 8 }, modo: ABIERTAS });
  ponerLaSabana(periodo, { lista: [0, 3], base: { mttr: 1075, n: 8 }, modo: DEL_PERIODO });
  assert.deepEqual([sabanaDe(abiertas), sabanaDe(periodo)], [SABANA_DE_LAS_ABIERTAS, SABANA_DEL_PERIODO]);
});
