import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUSQUEDA_MS, CON_AYUDA, LLEGADA_MS } from '../constantes.js';
import { FADE_MS } from '../../../ui/wizard.js';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { avanzar, conBorrador, llamadasA, marcas, montar, pasoDe, pie, preparar, pulsar, textoDe, visibles } from './ayudantes.js';
import { AL_ABRIR, AL_GUARDAR, ENLACE, ISSUE_CON_OTRO, ISSUE_SIN_COINCIDENCIAS, PARA_UNIR, SIN_ENLAZAR } from './constantes-pantalla.js';
import { AT, BLOQUEADO, GUARDADO, INICIO, ISSUE, ISSUE_SISU } from './constantes.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

test('abrir sin borrador: pide lo de la issue, busca un rato los escalados del mismo problema y, al llegar, enseña las coincidencias con el foco en ellas', async (t) => {
  const { raiz, escalador, llamadas, f } = preparar(t);
  const abierto = escalador.abrir(ISSUE, null, () => {});
  await asentar();
  assert.deepEqual(llamadas.map((llamada) => llamada.clave), [AL_ABRIR]);
  assert.deepEqual([raiz.querySelectorAll(conMarca('ventana-de-escalar')).length, f().classList.contains('searching'), f().getAttribute('aria-busy'), textoDe(f().querySelector(`${conMarca('buscando-escalados')} [data-loader-title]`))], [1, true, 'true', 'Buscando escalados del mismo problema']);
  assert.deepEqual([pasoDe(f()), visibles(f()), pie(f()), f().querySelector(conMarca('barra-de-pasos')).hidden, f().querySelector(conMarca('titulo-de-escalar')).textContent, f().querySelector(conMarca('referencia-de-la-issue')).textContent], [1, [1], ['Nuevo escalado'], true, 'Escalar incidencia', 'INC1']);
  await avanzar(t, BUSQUEDA_MS - 1);
  assert.equal(f().querySelector(`${conMarca('buscando-escalados')} [data-loader]`).classList.contains('leaving'), false);
  await avanzar(t, 1);
  assert.equal(f().querySelector(`${conMarca('buscando-escalados')} [data-loader]`).classList.contains('leaving'), true);
  await avanzar(t, FADE_MS);
  await abierto;
  assert.deepEqual([f().querySelector(conMarca('buscando-escalados')), f().classList.contains('searching'), f().classList.contains('arriving'), f().hasAttribute('aria-busy'), document.activeElement.name], [null, false, true, false, 'linked']);
  assert.deepEqual([...f().querySelectorAll(`${conMarca('coincidencias')} [name="linked"]`)].map((radio) => [radio.value, radio.checked]), [['SISUPAC-9211', false], ['ITSMECOM-5804475', false]]);
  await avanzar(t, LLEGADA_MS);
  assert.equal(f().classList.contains('arriving'), false);
});

test('un borrador a medio escalar se retoma en su paso, con lo elegido, los pasos hechos y cuándo se guardó', async (t) => {
  const { f, llamadas } = await conBorrador(t, GUARDADO);
  assert.deepEqual([pasoDe(f()), visibles(f()), f().querySelector(conMarca('barra-de-pasos')).hidden, marcas(f()), pie(f())], [4, [4], false, ['2+', '3+', '4*', '5-'], ['Motivo', 'Resumen']]);
  assert.deepEqual([f().elements.dest.value, f().elements.reason.value, f().elements.mins.value, f().elements.jiraPriority.value, document.activeElement.value], ['sisupac', 'Mío [imagen1]', 'form', 'BLOCKER', 'BLOCKER']);
  assert.match(f().querySelector('[data-autosave]').textContent, /^Borrador guardado 28\/10 \d\d:20$/);
  assert.deepEqual(llamadasA(llamadas, AL_GUARDAR), []);
});

test('un borrador para unir a un escalado se retoma en su comentario, con el ticket a la vista y sin la barra de pasos', async (t) => {
  const { f } = await conBorrador(t, PARA_UNIR);
  assert.deepEqual([pasoDe(f()), visibles(f()), f().querySelector(conMarca('barra-de-pasos')).hidden, textoDe(f().querySelector('[data-esc-feed-ticket]')), pie(f()), document.activeElement.name], [6, [6], true, 'SISUPAC-9211', ['Coincidencias', 'Actualizar escalado'], 'comment']);
});

test('un borrador para unir sin ticket elegido vuelve a buscar y empieza por las coincidencias, ya en modo unir', async (t) => {
  const { f } = await conBorrador(t, SIN_ENLAZAR);
  assert.deepEqual([pasoDe(f()), f().elements.mode.value, pie(f())], [1, 'link', ['Unir al ticket']]);
});

test('con el ticket de proveedor de la foto entre las coincidencias, propone unirla a él; y el título dice si es por la causa raíz', async (t) => {
  const { f } = await montar(t, { issue: ISSUE_SISU, enlace: ENLACE });
  assert.deepEqual([...f().querySelectorAll(`${conMarca('coincidencias')} [name="linked"]`)].map((radio) => [radio.value, radio.checked]), [['SISUPAC-9211', true]]);
  assert.deepEqual([f().elements.mode.value, pie(f()), f().querySelector(conMarca('titulo-de-escalar')).textContent, f().querySelector(conMarca('referencia-de-la-issue')).getAttribute('href')], ['link', ['Unir al ticket'], 'Escalar por la causa raíz', ENLACE]);
});

test('con un ticket de proveedor que no está entre las coincidencias, lo deja escrito en la búsqueda', async (t) => {
  const { f } = await montar(t, { issue: ISSUE_CON_OTRO });
  assert.deepEqual([f().elements.linkedOther.value, f().querySelector('[name="linked"][value="other"]').checked, f().elements.mode.value, textoDe(f().querySelector('[data-esc-linked]'))], ['WOSPAC-77', true, 'link', 'Correcto.']);
});

test('sin las notas del método, el aviso de lo que falta con el foco en pedir ayuda; pedirla cierra y lo avisa', async (t) => {
  const { raiz, avisos, cerradas, f } = await montar(t, { inicio: { ...INICIO, check: BLOQUEADO } });
  assert.deepEqual([f(), document.activeElement, textoDe(raiz.querySelector(conMarca('nota-que-falta')))], [null, raiz.querySelector('[data-escalate-chat]'), 'Situación inicialFalta']);
  await pulsar(raiz.querySelector('[data-escalate-chat]'));
  assert.deepEqual([cerradas, avisos], [[true], [CON_AYUDA]]);
  await pulsar(raiz.querySelector(conMarca('cabecera-del-aviso')));
  assert.deepEqual([cerradas, avisos], [[true], [CON_AYUDA]]);
});

test('si el bridge no deja abrirlo, abrir falla con su motivo y no pinta nada', async (t) => {
  const { raiz, escalador } = preparar(t, { [AL_ABRIR]: () => ({ status: 409, body: { error: 'Esta incidencia ya está escalada.' } }) });
  await assert.rejects(escalador.abrir(ISSUE, null, () => {}), { message: 'Esta incidencia ya está escalada.' });
  assert.equal(raiz.querySelector(conMarca('ventana-de-escalar')), null);
});

test('soltar quita de la página la línea de arrastre; cerrar sin nada abierto no hace nada', async (t) => {
  const { escalador, raiz, llamadas, escaladas } = preparar(t);
  assert.equal(document.querySelectorAll(conMarca('linea-de-arrastre')).length, 1);
  escalador.cerrar();
  await asentar();
  assert.deepEqual([raiz.innerHTML, llamadas, escaladas], ['', [], []]);
  escalador.soltar();
  assert.equal(document.querySelectorAll(conMarca('linea-de-arrastre')).length, 0);
});

test('volver a abrir espera a que acabe de guardarse lo que quedó pendiente al cerrar', async (t) => {
  let soltar;
  const { f, raiz, escalador, llamadas } = await conBorrador(t, GUARDADO, { rutas: { [AL_GUARDAR]: () => new Promise((listo) => { soltar = () => listo({ status: 200, body: { at: AT } }); }) } });
  await pulsar(f().elements.jiraPriority[1]);
  escalador.cerrar();
  raiz.querySelector(conMarca('ventana-de-escalar')).remove();
  const otra = escalador.abrir(ISSUE, null, () => {});
  await asentar();
  assert.deepEqual([llamadas.map((llamada) => llamada.clave), raiz.querySelector(conMarca('ventana-de-escalar'))], [[AL_ABRIR, AL_GUARDAR], null]);
  soltar();
  await otra;
  await asentar();
  assert.deepEqual([llamadas.map((llamada) => llamada.clave), pasoDe(f())], [[AL_ABRIR, AL_GUARDAR, AL_ABRIR], 4]);
  assert.equal(raiz.querySelectorAll(conMarca('ventana-de-escalar')).length, 1);
});

test('al llegar las coincidencias, el foco va a la que ya se propone para unir', async (t) => {
  const { f } = await montar(t, { issue: ISSUE_SISU });
  assert.deepEqual([document.activeElement.name, document.activeElement.value, document.activeElement.checked, Boolean(document.activeElement.closest(conMarca('coincidencias')))], ['linked', 'SISUPAC-9211', true, true]);
  assert.equal(pasoDe(f()), 1);
});

test('sin coincidencias, el foco va al buscador de tickets', async (t) => {
  const { f } = await montar(t, { issue: ISSUE_SIN_COINCIDENCIAS });
  assert.deepEqual([f().querySelectorAll(`${conMarca('coincidencias')} [name="linked"]`).length, document.activeElement], [0, f().elements.linkedOther]);
});

test('cerrar mientras busca escalados termina la apertura y Escalar se vuelve a abrir entero', async (t) => {
  const { raiz, escalador, f } = preparar(t);
  const abierto = escalador.abrir(ISSUE, null, () => {});
  await asentar();
  assert.equal(f().classList.contains('searching'), true);
  escalador.cerrar();
  raiz.querySelector(conMarca('ventana-de-escalar')).remove();
  assert.equal(await Promise.race([abierto.then(() => 'terminada'), asentar().then(() => 'colgada')]), 'terminada');
  const otra = escalador.abrir(ISSUE, null, () => {});
  await asentar();
  await avanzar(t, BUSQUEDA_MS, FADE_MS, LLEGADA_MS);
  await otra;
  assert.deepEqual([raiz.querySelectorAll(conMarca('ventana-de-escalar')).length, f().classList.contains('searching'), pasoDe(f())], [1, false, 1]);
});
