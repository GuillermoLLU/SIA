import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('relacionar dos sueltas cuelga la más nueva de la más antigua y la familia se ve desde las dos', E2E, async (t) => {
  const issues = [issue('INC4', { reported: '2026-10-01 08:00' }), issue('INC5', { reported: '2026-10-03 08:00' })];
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues });
  const relacion = await pedir('/issues/INC5/links', { token, metodo: 'POST', cuerpo: { with: 'INC4' } });
  const desdeLaPadre = await pedir('/issues/INC4', { token });
  assert.deepEqual([relacion.status, relacion.body.family.parent.id, desdeLaPadre.body.family.children.map(({ id, source }) => [id, source])], [200, 'INC4', [['INC5', 'sia']]]);
  assert.deepEqual(llamadas().find(({ funcion }) => funcion === 'platform_link_issues').argumentos, { p_issue: 'INC5', p_parent: 'INC4', p_child: 'INC5' });
});
