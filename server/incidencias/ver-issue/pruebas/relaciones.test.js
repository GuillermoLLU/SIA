import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue, lecturaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { antecedentesDelGrupo, grupoCompleto, relacionesDe } from '../ayudantes-relaciones.js';

const conCategoria = (id, cambios = {}) => issue(id, { categorization: { product: ['AYS BR', 'ECOM', 'PACKING'] }, parent: '', children: [], ...cambios });

test('los antecedentes de su grupo: las del grupo resueltas o cerradas, sin ella ni las que no se saben', () => {
  const grupo = { parent: { id: 'INC1', status: 'RESOLVED' }, children: [{ id: 'INC5', status: 'RESOLVED' }, { id: 'INC2', status: 'IN_PROGRESS' }, { id: 'INC9', missing: true }, { id: 'INC7', status: 'CLOSED' }] };
  assert.deepEqual([antecedentesDelGrupo(grupo, 'INC5').map((n) => n.id), antecedentesDelGrupo(null, 'INC5')], [['INC1', 'INC7'], []]);
});

test('su grupo completo: las que la foto no tiene, leídas de Remedy; sin grupo o sin que falte ninguna, no se lee', async () => {
  const padre = conCategoria('INC1', { children: ['INC2', 'INC8'] });
  const lectura = lecturaFalsa({ incidencias: [conCategoria('INC2', { status: 'RESOLVED', parent: 'INC1', center: '100297' })] });
  const grupo = await grupoCompleto(lectura, padre, [padre]);
  assert.deepEqual([grupo.parent.id, grupo.children.map((n) => [n.id, n.status, n.centerName, n.inFamily, n.missing])], ['INC1', [['INC2', 'RESOLVED', 'BR', true, undefined], ['INC8', undefined, undefined, undefined, true]]]);
  assert.deepEqual(lectura.pedidas, [['incidencias', ['INC2', 'INC8']]]);
  const sinLeer = lecturaFalsa();
  const hija = conCategoria('INC2', { parent: 'INC1' });
  assert.deepEqual([await grupoCompleto(sinLeer, conCategoria('INC3'), [padre]), (await grupoCompleto(sinLeer, hija, [{ ...padre, children: ['INC2'] }, hija])).children.map((n) => n.id), sinLeer.pedidas], [null, ['INC2'], []]);
});

test('su grupo completo: si Remedy no responde, las que faltan van solo con su número', async () => {
  const hija = conCategoria('INC2', { parent: 'INC1' });
  const grupo = await grupoCompleto(lecturaFalsa({ incidencias: new Error('Remedy no responde') }), hija, [hija]);
  assert.deepEqual(grupo.parent, { id: 'INC1', missing: true });
  const leida = await grupoCompleto(lecturaFalsa({ incidencias: [conCategoria('INC1', { status: 'RESOLVED', children: ['INC2'] })] }), hija, [hija]);
  assert.deepEqual([leida.parent.id, leida.parent.status, leida.parent.missing], ['INC1', 'RESOLVED', undefined], 'la padre fuera de la foto, leída de Remedy');
});

test('la pestaña: la recurrencia del método, el grupo, si se edita, los pasos hechos y los antecedentes del grupo', async () => {
  const padre = conCategoria('INC1', { children: ['INC2'], status: 'RESOLVED' });
  const esta = conCategoria('INC2', { parent: 'INC1', worklog: [{ at: '2026-10-02 11:00', who: 'Ana', text: '[ANTECEDENTES] Los del grupo' }] });
  const otra = conCategoria('INC3');
  const r = await relacionesDe(lecturaFalsa(), esta, [padre, esta, otra], true);
  assert.deepEqual([r.method, r.candidates.map((c) => c.id), r.group.parent.id, r.editable, r.steps, r.background], [
    { center: '100537', module: '', q: '' }, ['INC3'], 'INC1', true, { recurrence: true, background: true },
    { found: [r.group.parent], note: 'Los del grupo', periods: [7, 30, 90] },
  ]);
  const sola = await relacionesDe(lecturaFalsa(), otra, [otra], false);
  assert.deepEqual([sola.group, sola.editable, sola.steps, sola.background], [null, false, { recurrence: false, background: false }, { found: [], note: null, periods: [7, 30, 90] }]);
});
