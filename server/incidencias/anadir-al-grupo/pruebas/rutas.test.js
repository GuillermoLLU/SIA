import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaAnadirAlGrupo } from '../rutas.js';
import { plataforma } from './ayudantes.js';
import { FOTO } from './constantes.js';

test('añade las marcadas al grupo de la issue: con la nota de recurrencia y los antecedentes de la padre, y da quién las tiene y la familia', async (t) => {
  const platform = plataforma();
  const url = await servirComo(t, rutaAnadirAlGrupo({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence/add`, 'POST', { children: ['INC3', 'INC4'] });
  assert.deepEqual([status, body.holder, body.parent, body.added, body.family.parent.id], [200, 'Luis', 'INC2', ['INC3', 'INC4'], 'INC2']);
  assert.deepEqual(platform.llamadas.find(([, funcion]) => funcion === 'platform_add_to_group'), ['jwt-de-ana', 'platform_add_to_group', { p_issue: 'INC1', p_parent: 'INC2', p_members: ['INC3', 'INC4'], p_recurrence: 'Recurrente con INC2 (PDA sin red), que no está escalada.', p_background: 'Ya pasó en 2025.', p_origins: { INC2: 'SGA', INC3: 'SGA', INC4: 'SISU' } }]);
});

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'x', { children: ['INC3'] }, { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC9', { children: ['INC3'] }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['una que no está en un grupo', 'INC3', { children: ['INC4'] }, { status: 400, body: { error: 'Esta incidencia no está en un grupo.' } }],
  ['una de otro módulo', 'INC1', { children: ['INC5'] }, { status: 400, body: { error: 'Una de las marcadas ya no se puede añadir: vuelve a buscar.' } }],
  ['sin cuerpo', 'INC1', null, { status: 400, body: { error: 'Marca al menos una incidencia para añadir al grupo.' } }],
]) {
  test(`${caso}: no añade nada`, async (t) => {
    const platform = plataforma();
    const url = await servirComo(t, rutaAnadirAlGrupo({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/recurrence/add`, 'POST', cuerpo), platform.llamadas.some(([, funcion]) => funcion === 'platform_add_to_group')], [respuesta, false]);
  });
}

test('si la base no lo deja, dice su motivo', async (t) => {
  const platform = plataforma({ platform_add_to_group: async () => { throw Object.assign(new Error('Esa issue no es tuya.'), { status: 403 }); } });
  const url = await servirComo(t, rutaAnadirAlGrupo({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/add`, 'POST', { children: ['INC3'] }), { status: 403, body: { error: 'Esa issue no es tuya.' } });
});
