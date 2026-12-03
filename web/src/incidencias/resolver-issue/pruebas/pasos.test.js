import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { escribir, llamadasA, montar, pasoDe, pulsar, textoDe, visibles } from './ayudantes.js';
import { COMPLETO, GUARDADO, INICIO } from './constantes.js';

test('sin escribir no se sale del paso: el campo parpadea y dice qué falta', async (t) => {
  const { f } = await montar(t);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), f().querySelector('[data-rstep="1"] .rv-ed-note').textContent, f().querySelector('[data-ed="note"]').classList.contains('blink')], [1, 'Completa la descripción para seguir', true]);
});

test('con lo escrito se pasa al siguiente: se guarda el borrador con el paso, se marca el hecho y los botones dicen adónde llevan', async (t) => {
  const { f, llamadas } = await montar(t);
  escribir(f(), 'note', COMPLETO.note);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), visibles(f()), document.activeElement.dataset.ed], [2, [2], 'what']);
  assert.deepEqual(llamadasA(llamadas, 'PUT /api/issues/INC1/draft').map((cuerpo) => [cuerpo.step, cuerpo.note.length]), [['2', 400]]);
  assert.deepEqual([...f().querySelectorAll('[data-step-mark]')].map((marca) => [marca.classList.contains('done'), marca.getAttribute('aria-current'), marca.classList.contains('locked')]), [[true, null, false], [false, 'step', false], [false, null, true], [false, null, true], [false, null, true]]);
  assert.deepEqual([textoDe(f().querySelector('[data-step-back]')), f().querySelector('[data-step-back]').hidden, textoDe(f().querySelector('[data-step-next]'))], ['Nota interna', false, 'Solución']);
  assert.equal(f().querySelector('.rv-steps-link').classList.contains('done'), false);
});

test('una nota muy breve pregunta antes de seguir: cancelar se queda; continuar pasa', async (t) => {
  const { f } = await montar(t);
  escribir(f(), 'note', 'corta');
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([document.querySelector(conMarca('titulo-del-dialogo')).textContent, document.querySelector(conMarca('cuerpo-del-dialogo')).textContent], ['La nota es muy breve', '¿Seguro que quieres continuar? La descripción es muy breve y puede no tener la calidad esperada.']);
  await pulsar(document.querySelector(conMarca('cancelar')));
  assert.equal(pasoDe(f()), 1);
  await new Promise((listo) => { setTimeout(listo, 600); });
  await pulsar(f().querySelector('[data-step-next]'));
  await pulsar(document.querySelector(conMarca('aceptar')));
  assert.equal(pasoDe(f()), 2);
});

test('atrás vuelve al anterior; un paso alcanzado se puede pulsar arriba; uno sin alcanzar o el mismo, no', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, step: 4 } } });
  await pulsar(f().querySelector('[data-step-back]'));
  assert.equal(pasoDe(f()), 3);
  await pulsar(f().querySelector('[data-step-mark="1"] span'));
  assert.deepEqual([pasoDe(f()), f().querySelector('[data-step-back]').hidden], [1, true]);
  await pulsar(f().querySelector('[data-step-mark="1"]'));
  await pulsar(f().querySelector('[data-step-mark="5"]'));
  assert.equal(pasoDe(f()), 1);
  await pulsar(f().querySelector('[data-step-mark="4"]'));
  assert.equal(pasoDe(f()), 4);
});

test('saltar hacia delante con algo vacío por el camino se para en ese paso y lo señala', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, step: 4 } } });
  await pulsar(f().querySelector('[data-step-mark="1"]'));
  escribir(f(), 'note', COMPLETO.note);
  f().querySelector('[data-ed="what"]').textContent = '';
  f().elements.what.value = '';
  await pulsar(f().querySelector('[data-step-mark="4"]'));
  assert.deepEqual([pasoDe(f()), f().querySelector('[data-rstep="2"] .rv-ed-note').textContent], [2, 'Responde a la pregunta para seguir']);
  escribir(f(), 'note', '');
  await pulsar(f().querySelector('[data-step-mark="3"]'));
  assert.equal(pasoDe(f()), 2);
});

test('al llegar al informe: lo escrito resumido, «Generar informe» a la vista y sin los botones de pasos; volver de él cancela lo que hubiera en marcha', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, step: 4 } } });
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), f().querySelector('[data-generate]').hidden, f().querySelector('[data-step-next]').hidden, f().querySelector('[data-confirm-send]').hidden, document.activeElement, f().querySelectorAll('[data-summary] [data-go]').length], [5, false, true, true, f().querySelector('[data-generate]'), 4]);
  assert.equal(f().querySelector('.rv-steps-link').classList.contains('done'), true);
  await pulsar(f().querySelector('[data-summary] [data-go="2"] b'));
  assert.deepEqual([pasoDe(f()), textoDe(f().querySelector('[data-step-next]'))], [2, 'Solución']);
  await pulsar(f().querySelector('[data-step-mark="5"]'));
  assert.equal(pasoDe(f()), 5);
});

test('Intro en un paso es como «Siguiente»; el doble clic no salta dos pasos', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, step: 2 } } });
  f().dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  await asentar();
  assert.equal(pasoDe(f()), 3);
  await pulsar(f().querySelector('[data-step-next]'), 1);
  await pulsar(f().querySelector('[data-step-next]'), 2);
  assert.equal(pasoDe(f()), 4);
});

test('si la ventana se cierra mientras se guarda, no se cambia de paso', async (t) => {
  let soltar;
  const { f, raiz, resolver } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, step: 3 } }, rutas: { 'PUT /api/issues/INC1/draft': () => new Promise((listo) => { soltar = () => listo({ status: 200, body: { at: '2026-10-28T14:21:00.000Z' } }); }) } });
  const formulario = f();
  await pulsar(formulario.querySelector('[data-step-next]'));
  await pulsar(formulario.querySelector('[data-step-next]'));
  resolver.cerrar();
  raiz.querySelector('.iss-modal').remove();
  soltar();
  await asentar();
  assert.equal(pasoDe(formulario), 4);
});
