import { test } from 'node:test';
import assert from 'node:assert/strict';
import { desenlazar } from '../ayudantes-manejadores.js';
import { BORRADO, NO_ES_TUYA, RELACION_INEXISTENTE } from '../constantes.js';

const YO = { id: 'u-elena', name: 'Elena' };

const estadoCon = () => ({
  cogidas: [{ issue_id: 'INC1', user_id: YO.id }, { issue_id: 'INC3', user_id: YO.id }],
  enlaces: [{ parent_id: 'INC1', child_id: 'INC2' }, { parent_id: 'INC1', child_id: 'INC3' }],
  notas: [],
});

const correcciones = (estado) => estado.notas.map(({ issue_id: issue, tag, body, kind, visibility }) => [issue, tag, kind, visibility, body]);

test('quitar una hija desde la padre deja sus otras hijas y la nota ACT que lo corrige en la hija y en la padre', () => {
  const estado = estadoCon();
  assert.deepEqual([desenlazar(estado, YO, { p_issue: 'INC1', p_child: 'INC2' }), estado.enlaces, correcciones(estado)], [BORRADO, [{ parent_id: 'INC1', child_id: 'INC3' }], [
    ['INC2', 'ACT', 'note', 'internal', 'Corrección: ya no es hija de INC1; se quita la relación de recurrencia.'],
    ['INC1', 'ACT', 'note', 'internal', 'Corrección: INC2 ya no es su hija; se quita la relación de recurrencia.'],
  ]]);
});

test('quitar la suya desde la hija corrige igual la hija y su padre', () => {
  const estado = estadoCon();
  desenlazar(estado, YO, { p_issue: 'INC3', p_child: 'INC3' });
  assert.deepEqual(correcciones(estado).map(([issue]) => issue), ['INC3', 'INC1']);
});

test('una relación que no es de la issue o que no existe no se quita ni deja notas', () => {
  const estado = estadoCon();
  assert.deepEqual([desenlazar(estado, YO, { p_issue: 'INC3', p_child: 'INC2' }), desenlazar(estado, YO, { p_issue: 'INC1', p_child: 'INC9' }), estado.enlaces.length, estado.notas], [RELACION_INEXISTENTE, RELACION_INEXISTENTE, 2, []]);
});

test('desde una issue que no es tuya no se quita nada', () => {
  const estado = estadoCon();
  assert.deepEqual([desenlazar(estado, YO, { p_issue: 'INC2', p_child: 'INC2' }), estado.enlaces.length, estado.notas], [NO_ES_TUYA, 2, []]);
});
