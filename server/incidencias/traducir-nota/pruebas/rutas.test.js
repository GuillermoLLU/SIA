import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaTraducirNota } from '../rutas.js';

const FOTO = [issue('INC1', { notes: 'Le PDA ne marche pas.' }), issue('INC2', { notes: '  ' }), issue('INC3', { notes: undefined })];

const servirCon = async (t, traducir) => {
  const pedidas = [];
  const url = await servirComo(t, rutaTraducirNota({ foto: fotoCon(t, FOTO), traducir: (nota) => {
    pedidas.push(nota);
    return traducir(nota);
  } }));
  return { url, pedidas };
};

test('da la nota de apertura del centro traducida al español, y la segunda vez sin volver a pedirla', async (t) => {
  const { url, pedidas } = await servirCon(t, async () => 'La PDA no funciona.');
  const respuestas = [await pedir(`${url}/INC1/translation`), await pedir(`${url}/INC1/translation`)];
  assert.deepEqual([respuestas, pedidas], [[{ status: 200, body: { text: 'La PDA no funciona.', translated: true } }, { status: 200, body: { text: 'La PDA no funciona.', translated: true } }], ['Le PDA ne marche pas.']]);
});

test('si Copilot no la traduce, da la nota tal cual y que no está traducida, sin decir por qué', async (t) => {
  const { url } = await servirCon(t, async () => {
    throw new Error('C:\\Users\\ana\\copilot: sin sesión');
  });
  assert.deepEqual(await pedir(`${url}/INC1/translation`), { status: 200, body: { text: 'Le PDA ne marche pas.', translated: false } });
});

test('sin nota, o solo con espacios, no pide nada y da vacío', async (t) => {
  const { url, pedidas } = await servirCon(t, async () => 'no');
  assert.deepEqual([await pedir(`${url}/INC2/translation`), await pedir(`${url}/INC3/translation`), pedidas], [{ status: 200, body: { text: '', translated: false } }, { status: 200, body: { text: '', translated: false } }, []]);
});

for (const [caso, id, error] of [['un id que no es de issue', 'nada', 'No existe.'], ['una issue que no está en la foto', 'INC9', 'Esa incidencia ya no está en la foto.']]) {
  test(`${caso}: 404 y no pide nada`, async (t) => {
    const { url, pedidas } = await servirCon(t, async () => 'no');
    assert.deepEqual([await pedir(`${url}/${id}/translation`), pedidas], [{ status: 404, body: { error } }, []]);
  });
}
