import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { CATALOGO, RESUMEN } from '../../compartido/pruebas/constantes.js';
import { rutaVerCategorizacion } from '../rutas.js';

const piezas = (t, { cogidas = [], catalogo = CATALOGO } = {}) => ({
  foto: fotoCon(t, [issue('INC1', { summary: `${RESUMEN} - Fallo`, assignee: 'Luis Pérez' }), issue('INC2', { summary: RESUMEN })]),
  platform: plataformaFalsa({ platform_issue_claims: cogidas }),
  catalogos: typeof catalogo === 'function' ? catalogo : async () => catalogo,
});

test('la de mi mesa se edita; la de otra persona, solo se ve', async (t) => {
  const url = await servirComo(t, rutaVerCategorizacion(piezas(t, { cogidas: [{ issue_id: 'INC2', user_id: '11111111-1111-4111-8111-111111111111' }] })));
  const [suya, mia] = [await pedir(`${url}/INC1/categorization`, 'GET'), await pedir(`${url}/INC2/categorization`, 'GET')];
  assert.deepEqual([suya.status, suya.body.title, suya.body.editable, mia.body.title, mia.body.editable], [200, 'Fallo', false, '', true]);
});

test('una que no es una issue no existe; una que no está en la foto, tampoco', async (t) => {
  const url = await servirComo(t, rutaVerCategorizacion(piezas(t)));
  assert.deepEqual([await pedir(`${url}/1/categorization`, 'GET'), await pedir(`${url}/INC9/categorization`, 'GET')], [
    { status: 404, body: { error: 'No existe.' } }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } },
  ]);
});

test('sin Remedy, dice que se configure; si Remedy falla, su error', async (t) => {
  const sin = await servirComo(t, rutaVerCategorizacion(piezas(t, { catalogo: null })));
  const falla = await servirComo(t, rutaVerCategorizacion(piezas(t, { catalogo: () => Promise.reject(Object.assign(new Error('Remedy: no responde'), { status: 503 })) })));
  assert.deepEqual([await pedir(`${sin}/INC1/categorization`, 'GET'), await pedir(`${falla}/INC1/categorization`, 'GET')], [
    { status: 409, body: { error: 'La categorización se elige del catálogo de Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.' } },
    { status: 503, body: { error: 'Remedy: no responde' } },
  ]);
});
