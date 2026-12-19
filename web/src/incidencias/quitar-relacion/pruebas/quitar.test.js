import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { QUE_PASA } from '../constantes.js';
import { crearQuitar } from '../quitar-relacion.js';
import { API_BASE, HTML, RUTAS } from './constantes.js';

const montar = (t, rutas = {}, acepta = true) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, { ...RUTAS, ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  crearQuitar(raiz, {
    api: createApi(API_BASE, () => ({})),
    dialogos: { confirm: async (pregunta, cuerpo, boton) => { sucesos.push(['pregunta', pregunta, cuerpo, boton]); return acepta; } },
    avisar: (texto) => sucesos.push(['aviso', texto]),
    avisarDelFallo: (texto) => sucesos.push(['fallo', texto]),
    alQuitar: (issue, familia) => sucesos.push(['quitada', issue, familia]),
  });
  return { raiz, llamadas, sucesos, boton: () => raiz.querySelector('[data-quitar-relacion]') };
};

const clicar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

test('quita una sola vez aunque se pulse varias: se apaga mientras va; después repinta la familia de su issue y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { 'DELETE /api/issues/INC4/links': () => pendiente.then(() => ({ status: 200, body: { family: null, remedy: { parent: 'INC4', child: 'INC7' } } })) });
  clicar(m.boton());
  clicar(m.boton());
  await asentar();
  assert.deepEqual([m.boton().disabled, m.llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), m.sucesos], [true, [['DELETE /api/issues/INC4/links', { child: 'INC7' }]], [['pregunta', '¿Quitar la relación con INC7?', QUE_PASA, 'Quitar']]]);
  soltar();
  await asentar();
  assert.deepEqual(m.sucesos.slice(1), [['quitada', 'INC4', null], ['aviso', 'Notas [ACT] guardadas. Falta quitar la relación en Remedy: INC7 como hija de INC4.']]);
});

test('si el bridge no la deja, avisa con su motivo y vuelve a encender Quitar', async (t) => {
  const m = montar(t, { 'DELETE /api/issues/INC4/links': () => ({ status: 403, body: { error: 'Esa issue no es tuya.' } }) });
  clicar(m.boton());
  await asentar();
  assert.deepEqual([m.sucesos.slice(1), m.boton().disabled], [[['fallo', 'Esa issue no es tuya.']], false]);
});

test('lo que se pulsa fuera de Quitar no lo toca', async (t) => {
  const m = montar(t);
  clicar(m.raiz.querySelector(conMarca('otro-boton')));
  await asentar();
  assert.deepEqual([m.llamadas, m.sucesos], [[], []]);
});

test('si no se confirma, no quita nada y Quitar vuelve a encenderse', async (t) => {
  const m = montar(t, {}, false);
  clicar(m.boton());
  await asentar();
  assert.deepEqual([m.llamadas, m.sucesos.map(([tipo]) => tipo), m.boton().disabled], [[], ['pregunta'], false]);
});
