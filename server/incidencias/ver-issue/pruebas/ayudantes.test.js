import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { cierreDe, delMismoCentro, quienLaTiene } from '../ayudantes.js';

test('quién la tiene en SIA, o nadie', () => assert.deepEqual([quienLaTiene([{ issue_id: 'INC2', user_id: 'u', user_name: 'Luis', claimed_at: 'ayer' }], 'INC2'), quienLaTiene([{ issue_id: 'INC2' }], 'INC1')], [{ id: 'u', name: 'Luis', at: 'ayer' }, null]));

test('las del mismo centro, sin ella; sin centro, ninguna', () => assert.deepEqual([delMismoCentro([issue('INC1'), issue('INC2'), issue('INC3', { center: '' })], issue('INC1')).map(({ id }) => id), delMismoCentro([issue('INC1', { center: '' }), issue('INC3', { center: '' })], issue('INC1', { center: '' }))], [['INC2'], []]));

test('la categoría de cierre confirmada, con quién y cuándo; sin autor, nadie; sin resolver en SIA, ninguna', () => assert.deepEqual([cierreDe([{ category: 'BBDD', author_name: 'Luis', closed_at: 'ayer' }]), cierreDe([{ category: 'BBDD', author_name: null, closed_at: 'ayer' }]), cierreDe([])], [{ category: 'BBDD', by: 'Luis', at: 'ayer' }, { category: 'BBDD', by: null, at: 'ayer' }, null]));
