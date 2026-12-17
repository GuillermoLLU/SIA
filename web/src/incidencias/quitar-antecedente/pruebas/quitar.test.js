import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { AVISO, QUE_PASA } from '../constantes.js';
import { crearQuitarAntecedente } from '../quitar-antecedente.js';
import { API_BASE, HTML, RUTAS } from './constantes.js';

const montar = (t, rutas = {}, acepta = true) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, { ...RUTAS, ...rutas });
  const raiz = document.querySelector('[data-marca="mesa"]');
  const sucesos = [];
  crearQuitarAntecedente(raiz, {
    api: createApi(API_BASE, () => ({})),
    dialogos: { confirm: async (pregunta, cuerpo, boton) => { sucesos.push(['pregunta', pregunta, cuerpo, boton]); return acepta; } },
    avisar: (texto) => sucesos.push(['aviso', texto]),
    avisarDelFallo: (texto) => sucesos.push(['fallo', texto]),
    alQuitar: (issue, familia) => sucesos.push(['quitado', issue, familia]),
  });
  return { raiz, llamadas, sucesos, boton: () => raiz.querySelector('[data-quitar-antecedente]') };
};

const clicar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

test('quita una sola vez aunque se pulse varias: se apaga mientras va; después repinta la familia de su issue y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { 'DELETE /api/issues/INC4/backgrounds': () => pendiente.then(() => ({ status: 200, body: { family: null } })) });
  clicar(m.boton());
  clicar(m.boton());
  await asentar();
  assert.deepEqual([m.boton().disabled, m.llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), m.sucesos], [true, [['DELETE /api/issues/INC4/backgrounds', { background: 'INC6' }]], [['pregunta', '¿Quitar el antecedente INC6?', QUE_PASA, 'Quitar']]]);
  soltar();
  await asentar();
  assert.deepEqual(m.sucesos.slice(1), [['quitado', 'INC4', null], ['aviso', AVISO]]);
});

test('si el bridge no lo deja, avisa con su motivo y vuelve a encender el icono', async (t) => {
  const m = montar(t, { 'DELETE /api/issues/INC4/backgrounds': () => ({ status: 404, body: { error: 'Ese antecedente no está en el grupo.' } }) });
  clicar(m.boton());
  await asentar();
  assert.deepEqual([m.sucesos.slice(1), m.boton().disabled], [[['fallo', 'Ese antecedente no está en el grupo.']], false]);
});

test('el icono de quitar una hija u otra cosa fuera de él no lo toca', async (t) => {
  const m = montar(t);
  clicar(m.raiz.querySelector('[data-quitar-relacion]'));
  await asentar();
  assert.deepEqual([m.llamadas, m.sucesos, AVISO], [[], [], 'Antecedente quitado.']);
});

test('si no se confirma, no quita nada y el icono vuelve a encenderse', async (t) => {
  const m = montar(t, {}, false);
  clicar(m.boton());
  await asentar();
  assert.deepEqual([m.llamadas, m.sucesos.map(([tipo]) => tipo), m.boton().disabled], [[], ['pregunta'], false]);
});
