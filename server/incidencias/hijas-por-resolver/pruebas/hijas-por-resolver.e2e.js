import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { COGIDAS, ENLACES, ISSUES } from './constantes.js';

test('las hijas por resolver de una padre: las mías y abiertas por criticidad y antigüedad, y las que se saltan', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: ISSUES, plataforma: { cogidas: COGIDAS, enlaces: ENLACES } });
  assert.deepEqual(await pedir('/issues/INC1/children', { token }), { status: 200, body: { children: ['INC3', 'INC4', 'INC2', 'INC8'], skipped: ['INC5', 'INC6', 'INC7'] } });
});
