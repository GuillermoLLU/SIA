import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AUTOGUARDADO_MS, AYUDA_DEL_DESTINO } from '../constantes.js';
import { avanzar, conBorrador, escribir, llamadasA, marcas, medidor, montar, pasoDe, pie, pulsar, teclear, textoDe } from './ayudantes.js';
import { AL_GUARDAR, ASUNTO, COMENTARIO, CON_LOS_DOS, EN_EL_DESTINO, EN_EL_MOTIVO, EN_REQUISITOS, PARA_UNIR } from './constantes-pantalla.js';
import { ANALISIS } from './constantes.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

test('buscar un ticket: una clave válida lo elige y pasa a unir; vacía o con espacios vuelve a nuevo escalado; lo que no es una clave o son varias, lo dice', async (t) => {
  const { f } = await montar(t);
  const otro = f().querySelector('[name="linked"][value="other"]');
  const veredicto = () => [otro.checked, f().elements.mode.value, pie(f())[0], textoDe(f().querySelector('[data-esc-linked]'))];
  teclear(f().elements.linkedOther, 'TEC: sisupac-9211');
  assert.deepEqual(veredicto(), [true, 'link', 'Unir al ticket', 'Correcto: se guardará como SISUPAC-9211.']);
  teclear(f().elements.linkedOther, '   ');
  assert.deepEqual(veredicto(), [false, 'escalate', 'Nuevo escalado', '']);
  teclear(f().elements.linkedOther, 'A-1');
  assert.deepEqual(veredicto(), [true, 'link', 'Unir al ticket', 'Correcto.']);
  teclear(f().elements.linkedOther, `INC${'1'.repeat(12)}`);
  assert.equal(veredicto()[3], 'Correcto.');
  teclear(f().elements.linkedOther, `INC${'1'.repeat(13)}`);
  assert.equal(veredicto()[3], `«INC${'1'.repeat(13)}» no es una clave: PROYECTO-número o INC y 12 dígitos.`);
  teclear(f().elements.linkedOther, 'SISUPAC-1, WOSPAC-2');
  assert.equal(veredicto()[3], 'Hay 2 claves: escribe solo una.');
  teclear(f().elements.linkedOther, '');
  assert.deepEqual(veredicto(), [false, 'escalate', 'Nuevo escalado', '']);
});

test('elegir una coincidencia vacía la búsqueda; pulsar la elegida la suelta; con doble clic o desde «Ver detalle», no', async (t) => {
  const { f } = await montar(t);
  const elegida = f().querySelector('[name="linked"][value="SISUPAC-9211"]');
  teclear(f().elements.linkedOther, 'WOSPAC-77');
  await pulsar(elegida);
  assert.deepEqual([elegida.checked, f().elements.linkedOther.value, f().querySelector('[data-esc-linked]').innerHTML, f().elements.mode.value], [true, '', '', 'link']);
  const tarjeta = elegida.closest(conMarca('tarjeta'));
  await pulsar(tarjeta.querySelector(conMarca('clave-del-escalado')), 2);
  assert.equal(elegida.checked, true);
  await pulsar(tarjeta.querySelector('[data-ticket-detail]'));
  assert.deepEqual([elegida.checked, f().querySelector('[data-esc-detail]').hidden], [true, false]);
  await pulsar(f().querySelector('[data-detail-back]'));
  const suelta = await pulsar(tarjeta.querySelector(conMarca('clave-del-escalado')));
  assert.deepEqual([suelta.defaultPrevented, elegida.checked, f().elements.mode.value, pie(f())], [true, false, 'escalate', ['Nuevo escalado']]);
});

test('elegir la búsqueda con un ticket ya escrito lo usa sin borrarlo', async (t) => {
  const { f } = await conBorrador(t, CON_LOS_DOS);
  await pulsar(f().querySelector('[name="linked"][value="other"]'));
  assert.deepEqual([f().elements.linkedOther.value, f().querySelector('[name="linked"][value="SISUPAC-9211"]').checked, f().elements.mode.value], ['WOSPAC-77', false, 'link']);
});

test('pasar de unir a escalar, o al revés, vuelve a empezar los pasos alcanzados', async (t) => {
  const { f } = await conBorrador(t, EN_REQUISITOS);
  await pulsar(f().querySelector('[data-step-mark="2"]'));
  await pulsar(f().querySelector('[data-step-back]'));
  teclear(f().elements.linkedOther, '');
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual(marcas(f()), ['2*', '3', '4', '5-']);
  await pulsar(f().querySelector('[data-step-back]'));
  teclear(f().elements.linkedOther, 'WOSPAC-77');
  teclear(f().elements.linkedOther, '');
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), marcas(f())], [2, ['2*', '3-', '4-', '5-']]);
});

test('elegir el destino: «otro equipo» enseña su campo con el foco; lo que se pide cambia con él', async (t) => {
  const { f } = await conBorrador(t, EN_EL_DESTINO);
  const otro = f().querySelector('[data-esc-other]');
  const pedido = () => [...f().querySelectorAll(`[data-esc-reqs] ${conMarca('apartado-de-requisitos')}`)].map(textoDe);
  await pulsar(f().querySelector('[name="dest"][value="other"]'));
  assert.deepEqual([otro.hidden, document.activeElement, pedido()], [false, f().elements.destOther, ['¿Qué has enviado y por dónde?']]);
  teclear(f().elements.destOther, 'Básculas');
  assert.deepEqual([otro.hidden, f().elements.destOther.value, pedido()], [false, 'Básculas', ['¿Qué has enviado y por dónde?']]);
  f().elements.destOther.blur();
  await pulsar(f().querySelector('[name="dest"][value="courier"]'));
  assert.deepEqual([otro.hidden, document.activeElement === f().elements.destOther, pedido(), f().querySelector('[name="jiraPriority"]:checked').value], [true, false, ['Prioridad del Jira'], 'BLOCKER']);
  await pulsar(f().querySelector('[name="dest"][value="sisupac"]'));
  assert.deepEqual([pedido(), f().querySelector('[data-copy]').dataset.copy], [['Prioridad del Jira', 'Lo mínimo para SISUPAC · N3 SISU'], ASUNTO]);
  await pulsar(f().querySelector('[name="dest"][value="maestros"]'));
  assert.deepEqual([pedido(), f().elements.jiraPriority.type, f().elements.sent.type], [['No pide nada más.'], 'hidden', 'hidden']);
});

test('la ayuda para elegir el destino y la de cada equipo lo avisan', async (t) => {
  const { f, avisos } = await conBorrador(t, EN_EL_DESTINO);
  await pulsar(f().querySelector('[data-esc-help]'));
  const info = await pulsar(f().querySelector('[data-dest-help="sisupac"]'));
  assert.deepEqual([avisos, info.defaultPrevented], [[AYUDA_DEL_DESTINO, 'Aquí irá qué cubre SISUPAC · N3 SISU: la documentación está por hacer.'], true]);
});

test('el comentario pone al día su barra: vacío, muy corto hasta 37, corto hasta 112, bien hasta 249 y completo desde 250', async (t) => {
  const { f } = await conBorrador(t, PARA_UNIR);
  assert.deepEqual(medidor(f(), 'comment'), ['ok', 'width:100%', 'Completa']);
  teclear(f().elements.comment, '');
  assert.deepEqual(medidor(f(), 'comment'), ['low', 'width:0%', 'Sin escribir']);
  teclear(f().elements.comment, 'c'.repeat(37));
  assert.deepEqual(medidor(f(), 'comment'), ['low', 'width:15%', 'Muy corta']);
  teclear(f().elements.comment, 'c'.repeat(38));
  assert.deepEqual(medidor(f(), 'comment')[0], 'mid');
  teclear(f().elements.comment, 'c'.repeat(113));
  assert.deepEqual(medidor(f(), 'comment')[0], 'good');
  teclear(f().elements.comment, COMENTARIO.slice(1));
  assert.deepEqual(medidor(f(), 'comment'), ['good', 'width:100%', 'Bien']);
  teclear(f().elements.comment, `${COMENTARIO}${COMENTARIO}`);
  assert.deepEqual(medidor(f(), 'comment'), ['ok', 'width:100%', 'Completa']);
});

test('el motivo pone al día su campo, su barra y «Restaurar la nota», que lo deja como el análisis; solo con imágenes cuenta como sin escribir', async (t) => {
  const { f } = await conBorrador(t, EN_EL_MOTIVO);
  const restaurar = f().querySelector('[data-restore-note]');
  assert.deepEqual([restaurar.disabled, restaurar.classList.contains('changed'), medidor(f(), 'reason')[2]], [false, true, 'Sin escribir']);
  escribir(f(), 'x'.repeat(400));
  assert.deepEqual([f().elements.reason.value.length, medidor(f(), 'reason')], [400, ['ok', 'width:100%', 'Completa']]);
  const editor = escribir(f(), '[imagen1]');
  assert.deepEqual([f().elements.reason.value, medidor(f(), 'reason')], ['[imagen1]', ['low', 'width:0%', 'Sin escribir']]);
  editor.blur();
  await pulsar(restaurar);
  assert.deepEqual([editor.textContent, f().elements.reason.value, restaurar.disabled, restaurar.classList.contains('changed'), document.activeElement, medidor(f(), 'reason')[0]], [ANALISIS.text, ANALISIS.text, true, false, editor, 'low']);
});

test('lo que no es del asistente no guarda nada: la entrada de archivos o un cambio fuera del formulario', async (t) => {
  const { f, raiz, llamadas } = await conBorrador(t, EN_EL_MOTIVO);
  f().querySelector('[data-esc-files]').dispatchEvent(new window.Event('input', { bubbles: true }));
  raiz.dispatchEvent(new window.Event('input', { bubbles: true }));
  await avanzar(t, AUTOGUARDADO_MS);
  assert.deepEqual(llamadasA(llamadas, AL_GUARDAR), []);
  escribir(f(), 'Ya');
  await avanzar(t, AUTOGUARDADO_MS);
  assert.deepEqual(llamadasA(llamadas, AL_GUARDAR).map(({ reason }) => reason), ['Ya']);
});
