import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { PNG } from './constantes.js';

test('una captura pegada en Resolver queda en el borrador como imagen 1', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  const { status, body } = await pedir('/issues/INC1/draft/file', { token, metodo: 'PUT', cuerpo: { name: 'captura.png', type: 'image/png', data: PNG } });
  assert.deepEqual([status, body.image], [200, { n: 1, name: 'captura.png', type: 'image/png', size: 3 }]);
});
