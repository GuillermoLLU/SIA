import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quienLaTiene } from '../ayudantes.js';

test('quién la tiene en SIA, o nadie', () => assert.deepEqual([quienLaTiene([{ issue_id: 'INC2', user_id: 'u', user_name: 'Luis', claimed_at: 'ayer' }], 'INC2'), quienLaTiene([{ issue_id: 'INC2' }], 'INC1')], [{ id: 'u', name: 'Luis', at: 'ayer' }, null]));
