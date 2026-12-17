import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quitarAntecedente } from '../ayudantes-manejadores.js';
import { ANTECEDENTE_INEXISTENTE, BORRADO, NO_ES_TUYA } from '../constantes.js';

const YO = { id: 'u-elena', name: 'Elena' };

const estadoCon = () => ({
  cogidas: [{ issue_id: 'INC1', user_id: YO.id }],
  antecedentes: [{ owner_id: 'INC2', background_id: 'INC6' }, { owner_id: 'INC2', background_id: 'INC7' }, { owner_id: 'INC3', background_id: 'INC6' }],
  notas: [],
});

test('quitar un antecedente del grupo deja los demás y la nota ACT que lo corrige solo en la padre', () => {
  const estado = estadoCon();
  assert.deepEqual([quitarAntecedente(estado, YO, { p_issue: 'INC1', p_owner: 'INC2', p_background: 'INC6' }), estado.antecedentes, estado.notas.map(({ issue_id: issue, tag, kind, visibility, body }) => [issue, tag, kind, visibility, body])], [BORRADO, [{ owner_id: 'INC2', background_id: 'INC7' }, { owner_id: 'INC3', background_id: 'INC6' }], [['INC2', 'ACT', 'note', 'internal', 'Corrección: INC6 ya no es antecedente; se quita la relación.']]]);
});

test('un antecedente que no está en ese grupo no se quita ni deja nota', () => {
  const estado = estadoCon();
  assert.deepEqual([quitarAntecedente(estado, YO, { p_issue: 'INC1', p_owner: 'INC2', p_background: 'INC9' }), quitarAntecedente(estado, YO, { p_issue: 'INC1', p_owner: 'INC4', p_background: 'INC6' }), estado.antecedentes.length, estado.notas], [ANTECEDENTE_INEXISTENTE, ANTECEDENTE_INEXISTENTE, 3, []]);
});

test('desde una issue que no es tuya no se quita nada', () => {
  const estado = estadoCon();
  assert.deepEqual([quitarAntecedente(estado, YO, { p_issue: 'INC2', p_owner: 'INC2', p_background: 'INC6' }), estado.antecedentes.length, estado.notas], [NO_ES_TUYA, 3, []]);
});
