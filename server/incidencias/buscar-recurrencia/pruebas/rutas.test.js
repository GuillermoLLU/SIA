import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, fotoQueSePoneAlDia, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { DE_RELACIONES, ESTA } from '../../compartido/pruebas/constantes.js';
import { rutaBuscarRecurrencia } from '../rutas.js';

const de = (id, cambios = {}) => ({ ...DE_RELACIONES, id, text: id, ...cambios });
const ISSUES = [ESTA, de('INC1'), de('INC2', { center: '100999', categorization: { product: ['AYS PL', '', 'ORDERS'] } }), de('INC3', { status: 'RESOLVED' })];
const ids = (body) => body.candidates.map((c) => c.id);

test('las abiertas del mismo problema, con los filtros del método o con los pedidos', async (t) => {
  const url = await servirComo(t, rutaBuscarRecurrencia({ foto: fotoCon(t, ISSUES) }));
  const metodo = await pedir(`${url}/INC5/recurrence`, 'GET');
  assert.deepEqual([metodo.status, metodo.body.filters, ids(metodo.body), metodo.body.note, metodo.body.options.module], [200, { center: '100297', module: '', q: '' }, ['INC1'], 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el centro BR (100297).', ['ORDERS', 'PACKING']]);
  const pedidos = await pedir(`${url}/INC5/recurrence?center=&module=ORDERS&q=inc2`, 'GET');
  assert.deepEqual([pedidos.body.filters, ids(pedidos.body), pedidos.body.method], [{ center: '', module: 'ORDERS', q: 'inc2' }, ['INC2'], { center: '100297', module: '', q: '' }]);
});

test('una que no es una issue no existe; una que no está en la foto, tampoco', async (t) => {
  const url = await servirComo(t, rutaBuscarRecurrencia({ foto: fotoCon(t, ISSUES) }));
  assert.deepEqual([await pedir(`${url}/x/recurrence`, 'GET'), await pedir(`${url}/INC9/recurrence`, 'GET')], [
    { status: 404, body: { error: 'No existe.' } }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } },
  ]);
});

test('busca en la foto puesta al día; si no se puede poner al día, lo dice', async (t) => {
  const alDia = await servirComo(t, rutaBuscarRecurrencia({ foto: fotoQueSePoneAlDia(t, ISSUES) }));
  const falla = await servirComo(t, rutaBuscarRecurrencia({ foto: fotoQueSePoneAlDia(t, ISSUES, Object.assign(new Error('No se llega a Remedy.'), { status: 503 })) }));
  assert.deepEqual([ids((await pedir(`${alDia}/INC5/recurrence`, 'GET')).body), await pedir(`${falla}/INC5/recurrence`, 'GET')], [['INC1'], { status: 503, body: { error: 'No se llega a Remedy.' } }]);
});
