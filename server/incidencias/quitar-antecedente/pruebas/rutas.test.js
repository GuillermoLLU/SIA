import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaQuitarAntecedente } from '../rutas.js';

const FOTO = [issue('INC1'), issue('INC2'), issue('INC3'), issue('INC6', { status: 'CLOSED' }), issue('INC7', { status: 'CLOSED' })];

const quitarDesde = async (t, issueQueTrata, enlaces, antes, despues) => {
  const guardados = [antes, despues];
  const platform = plataformaFalsa({ platform_issue_links: enlaces, platform_issue_backgrounds: () => guardados.shift(), platform_remove_background: null });
  const url = await servirComo(t, rutaQuitarAntecedente({ foto: fotoCon(t, FOTO), platform }));
  const respuesta = await pedir(`${url}/${issueQueTrata}/backgrounds`, 'DELETE', { background: 'INC6' });
  return { respuesta, quitada: platform.llamadas.find(([, funcion]) => funcion === 'platform_remove_background') };
};

test('desde una hija, quita el antecedente de su padre con todo el grupo y da la familia como queda', async (t) => {
  const enlaces = [{ parent_id: 'INC2', child_id: 'INC1' }, { parent_id: 'INC2', child_id: 'INC3' }];
  const { respuesta, quitada } = await quitarDesde(t, 'INC1', enlaces, [{ owner_id: 'INC2', background_id: 'INC6' }, { owner_id: 'INC2', background_id: 'INC7' }], [{ owner_id: 'INC2', background_id: 'INC7' }]);
  assert.deepEqual([respuesta.status, respuesta.body.family.backgrounds.map(({ id }) => id), quitada], [200, ['INC7'], ['jwt-de-ana', 'platform_remove_background', { p_issue: 'INC1', p_owner: 'INC2', p_members: ['INC2', 'INC1', 'INC3'], p_background: 'INC6' }]]);
});

test('sola con antecedentes, lo quita de ella misma y, sin más, se queda sin familia', async (t) => {
  const { respuesta, quitada } = await quitarDesde(t, 'INC1', [], [{ owner_id: 'INC1', background_id: 'INC6' }], []);
  assert.deepEqual([respuesta, quitada[2]], [{ status: 200, body: { family: null } }, { p_issue: 'INC1', p_owner: 'INC1', p_members: ['INC1'], p_background: 'INC6' }]);
});

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'abc', { background: 'INC6' }, { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC9', { background: 'INC6' }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['sin antecedente', 'INC1', {}, { status: 400, body: { error: 'Ese antecedente no existe.' } }],
  ['un cuerpo vacío', 'INC1', 'null', { status: 400, body: { error: 'Ese antecedente no existe.' } }],
  ['un antecedente que no es un código', 'INC1', { background: 'INC6; drop' }, { status: 400, body: { error: 'Ese antecedente no existe.' } }],
  ['un antecedente que no es texto', 'INC1', { background: 6 }, { status: 400, body: { error: 'Ese antecedente no existe.' } }],
  ['un cuerpo que no es JSON', 'INC1', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}: no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaQuitarAntecedente({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/backgrounds`, 'DELETE', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no lo deja, dice por qué', async (t) => {
  const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_backgrounds: [], platform_remove_background: () => Promise.reject(Object.assign(new Error('Ese antecedente no está en el grupo.'), { status: 404 })) });
  const url = await servirComo(t, rutaQuitarAntecedente({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/backgrounds`, 'DELETE', { background: 'INC6' }), { status: 404, body: { error: 'Ese antecedente no está en el grupo.' } });
});
