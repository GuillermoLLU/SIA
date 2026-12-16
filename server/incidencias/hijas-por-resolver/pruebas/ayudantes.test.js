import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { hijasPorResolver } from '../ayudantes.js';
import { porCriticidadYEdad } from '../ayudantes-orden.js';
import { COGIDAS, ENLACES, ISSUES } from './constantes.js';

test('las hijas mías y abiertas, de Remedy y de SIA, por criticidad y antigüedad; las demás se saltan', () => {
  assert.deepEqual(hijasPorResolver('INC1', ISSUES, ENLACES, COGIDAS, ANA), { children: ['INC3', 'INC4', 'INC2', 'INC8'], skipped: ['INC5', 'INC6', 'INC7'] });
});

test('una sin hijas, o una hija, no tiene hijas que resolver', () => {
  assert.deepEqual([hijasPorResolver('INC3', ISSUES, ENLACES, COGIDAS, ANA), hijasPorResolver('INC2', ISSUES, [], [], ANA)], [{ children: [], skipped: [] }, { children: [], skipped: [] }]);
});

test('una hija abierta de otro se salta; una cerrada mía también', () => {
  const issues = [issue('INC1'), issue('INC2', { status: 'IN_PROGRESS' }), issue('INC3', { status: 'CLOSED', assignee: 'ANA LOPEZ' }), issue('INC4', { status: 'PENDING', assignee: 'Ana López' })];
  assert.deepEqual(hijasPorResolver('INC1', issues, ['INC2', 'INC3', 'INC4'].map((id) => ({ parent_id: 'INC1', child_id: id })), [{ issue_id: 'INC2', user_id: 'otro' }], ANA), { children: ['INC4'], skipped: ['INC2', 'INC3'] });
});

test('el orden: mayor criticidad primero; a igual criticidad, la más antigua; a la misma hora, el código menor; una criticidad desconocida, la última', () => {
  const a = { id: 'INC2', priority: 'HIGH', reported: '2026-10-02 10:00' };
  assert.deepEqual([
    porCriticidadYEdad(a, { ...a, priority: 'LOW' }) < 0,
    porCriticidadYEdad(a, { ...a, reported: '2026-10-01 10:00' }) > 0,
    porCriticidadYEdad(a, { ...a, id: 'INC1' }) > 0,
    porCriticidadYEdad({ ...a, priority: 'RARA' }, { ...a, priority: 'LOW' }) > 0,
    porCriticidadYEdad({ ...a, priority: 'LOW' }, { ...a, priority: 'RARA' }) < 0,
    porCriticidadYEdad(a, a),
  ], [true, true, true, true, true, 0]);
});
