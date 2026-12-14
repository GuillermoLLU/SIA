import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AVISO, FALTA_EL_CODIGO } from '../constantes.js';
import { mandar, montar } from './ayudantes.js';
import { FAMILIA } from './constantes.js';

test('sin código, o solo con espacios, dice que falta y no relaciona; escribir lo esconde', async (t) => {
  const m = montar(t);
  m.codigo('   ');
  assert.equal(mandar(m.formulario()).defaultPrevented, true);
  await asentar();
  assert.deepEqual([m.error(), m.llamadas], [FALTA_EL_CODIGO, []]);
  m.codigo('I');
  assert.equal(m.error(), null);
});

test('relaciona una sola vez aunque se envíe varias: apaga Relacionar mientras va; después repinta la familia de su issue y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { rutas: { 'POST /api/issues/INC7/links': () => pendiente.then(() => ({ status: 200, body: { family: FAMILIA } })) } });
  m.codigo('  INC4 ');
  mandar(m.formulario());
  mandar(m.formulario());
  await asentar();
  assert.deepEqual([m.boton().disabled, m.llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), m.sucesos], [true, [['POST /api/issues/INC7/links', { with: 'INC4' }]], []]);
  soltar();
  await asentar();
  assert.deepEqual(m.sucesos, [['relacionada', 'INC7', FAMILIA], ['aviso', AVISO]]);
});

test('si el bridge no la deja, dice por qué debajo, conserva lo escrito y vuelve a encender Relacionar', async (t) => {
  const m = montar(t, { rutas: { 'POST /api/issues/INC7/links': () => ({ status: 400, body: { error: 'Las dos ya tienen familia: no se unen dos familias.' } }) } });
  m.codigo('INC9');
  mandar(m.formulario());
  await asentar();
  assert.deepEqual([m.error(), m.raiz.querySelector(conMarca('codigo-a-relacionar')).value, m.boton().disabled, m.sucesos], ['Las dos ya tienen familia: no se unen dos familias.', 'INC9', false, []]);
});

test('lo que se escribe o se envía fuera de Relacionar no lo toca', async (t) => {
  const m = montar(t);
  m.codigo('');
  mandar(m.formulario());
  const otra = m.raiz.querySelector(conMarca('otra-caja'));
  otra.dispatchEvent(new window.Event('input', { bubbles: true }));
  const enviado = mandar(m.raiz.querySelector(conMarca('otro-formulario')));
  await asentar();
  assert.deepEqual([m.error(), enviado.defaultPrevented, m.llamadas, m.sucesos], [FALTA_EL_CODIGO, false, [], []]);
});
