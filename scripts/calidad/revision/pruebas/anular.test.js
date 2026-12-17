import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anular, enlaces } from '../ayudantes-manejadores.js';
import { BORRADO, NO_ES_TUYA, RELACION_INEXISTENTE } from '../constantes.js';

const YO = { id: 'u-elena', name: 'Elena' };

const estadoCon = () => ({
  cogidas: [{ issue_id: 'INC2', user_id: YO.id }],
  enlaces: [{ parent_id: 'INC7', child_id: 'INC8' }],
  anuladas: [],
  notas: [],
});

test('anular una relación de Remedy desde la hija la guarda anulada, la da marcada junto a las de SIA y deja la nota ACT en la hija y en la padre', () => {
  const estado = estadoCon();
  assert.deepEqual([anular(estado, YO, { p_issue: 'INC2', p_parent: 'INC1', p_child: 'INC2' }), JSON.parse(enlaces(estado).data), estado.notas.map(({ issue_id: issue, tag, body }) => [issue, tag, body])], [BORRADO, [{ parent_id: 'INC7', child_id: 'INC8' }, { parent_id: 'INC1', child_id: 'INC2', cut: true }], [
    ['INC2', 'ACT', 'Corrección: ya no es hija de INC1; se quita la relación de recurrencia.'],
    ['INC1', 'ACT', 'Corrección: INC2 ya no es su hija; se quita la relación de recurrencia.'],
  ]]);
});

test('una relación que no es de la issue, o ya anulada, no se anula ni deja notas', () => {
  const estado = estadoCon();
  anular(estado, YO, { p_issue: 'INC2', p_parent: 'INC2', p_child: 'INC3' });
  estado.notas = [];
  assert.deepEqual([anular(estado, YO, { p_issue: 'INC2', p_parent: 'INC4', p_child: 'INC5' }), anular(estado, YO, { p_issue: 'INC2', p_parent: 'INC2', p_child: 'INC3' }), estado.anuladas.length, estado.notas], [RELACION_INEXISTENTE, RELACION_INEXISTENTE, 1, []]);
});

test('desde una issue que no es tuya no se anula nada', () => {
  const estado = estadoCon();
  assert.deepEqual([anular(estado, YO, { p_issue: 'INC1', p_parent: 'INC1', p_child: 'INC2' }), estado.anuladas, estado.notas], [NO_ES_TUYA, [], []]);
});
