import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaVerSeguimiento } from '../rutas.js';
import { MOVIMIENTOS, NOTAS } from './constantes.js';

test('el seguimiento de una issue, con la sesión de quien lo pide', async (t) => {
  const platform = plataformaFalsa({ platform_issue_events: MOVIMIENTOS, platform_issue_notes: NOTAS });
  const url = await servirComo(t, rutaVerSeguimiento(platform));
  const { status, body } = await pedir(`${url}/INC1/timeline`, 'GET');
  assert.deepEqual([status, body.timeline.map(({ type }) => type)], [200, ['claimed', 'transferred', 'note', 'released']]);
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_events', { p_issue: 'INC1' }], ['jwt-de-ana', 'platform_issue_notes', { p_issue: 'INC1' }]]);
});

test('una que no es una issue no existe', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaVerSeguimiento(platform));
  assert.deepEqual([await pedir(`${url}/abc/timeline`, 'GET'), platform.llamadas], [{ status: 404, body: { error: 'No existe.' } }, []]);
});

test('si la base no responde, lo dice', async (t) => {
  const url = await servirComo(t, rutaVerSeguimiento(plataformaFalsa({ platform_issue_events: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })), platform_issue_notes: [] })));
  assert.deepEqual(await pedir(`${url}/INC1/timeline`, 'GET'), { status: 503, body: { error: 'Sin conexión.' } });
});
