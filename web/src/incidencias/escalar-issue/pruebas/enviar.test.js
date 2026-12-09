import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIERRE_MS } from '../constantes.js';
import { FADE_MS, PHASE_MS } from '../../../ui/wizard.js';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { avanzar, cargador, conBorrador, conFicheros, enviar, error, imagen, llamadasA, pasoDe, pie, pulsar, senalado, teclear, textoDe, visibles } from './ayudantes.js';
import { AL_ESCALAR, A_OTRO, A_REMEDY, COMENTARIO, EN_EL_RESUMEN, EN_REQUISITOS, MOTIVO, PARA_UNIR } from './constantes-pantalla.js';
import { ESCALADA_A_BASCULAS, ESCALADA_A_SISUPAC, ISSUE_SISU, POR_LA_CAUSA_RAIZ, UNIDA_A_SISUPAC } from './constantes.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

test('al llegar al resumen, la IA redacta el borrador por fases y queda para revisar con «Crear escalado»', async (t) => {
  const { f } = await conBorrador(t, EN_REQUISITOS);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), 'preparing' in f().dataset, f().querySelector(conMarca('barra-de-pasos')).hidden, pie(f()), cargador(f())], [5, true, true, [], [false, 'Redactando el escalado', ['Leyendo todo lo que has escrito*', 'Formateando y mejorando el texto', 'Preparando el borrador del escalado']]]);
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS);
  assert.deepEqual([cargador(f())[2], f().querySelector('[data-loader]').classList.contains('leaving')], [['Leyendo todo lo que has escrito+', 'Formateando y mejorando el texto+', 'Preparando el borrador del escalado+'], true]);
  await avanzar(t, FADE_MS);
  assert.deepEqual([cargador(f())[0], 'preparing' in f().dataset, 'viewing' in f().dataset, f().querySelector('[data-esc-ticket]').hidden, f().querySelector('[data-esc-cap]').hidden, f().querySelector(conMarca('barra-de-pasos')).hidden, pie(f()), document.activeElement], [true, false, true, false, false, true, ['Requisitos', 'Crear escalado'], f().querySelector('[data-confirm-send]')]);
  assert.deepEqual([...f().querySelectorAll(conMarca('apartado-del-ticket'))].map(textoDe), ['Destino', 'Prioridad del Jira', 'Título', 'Motivo del escalado', 'Situación inicial', 'Recurrencia', 'Análisis', 'Antecedentes', 'Lo mínimo']);
});

test('con archivos, la redacción los unifica y el borrador los lleva adjuntos', async (t) => {
  const { f } = await conBorrador(t, { ...EN_REQUISITOS, step: '3' });
  conFicheros(f().querySelector('[data-esc-files]'), [imagen('uno.png')]);
  await asentar();
  await pulsar(f().querySelector('[data-step-next]'));
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual(cargador(f())[2], ['Leyendo todo lo que has escrito*', 'Formateando y mejorando el texto', 'Unificando archivos', 'Preparando el borrador del escalado']);
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  assert.deepEqual([...f().querySelectorAll(conMarca('adjunto'))].map(textoDe), ['uno.png']);
});

test('volver desde el borrador lo esconde; al volver al resumen se redacta otra vez', async (t) => {
  const { f } = await conBorrador(t, EN_EL_RESUMEN);
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  await pulsar(f().querySelector('[data-step-back]'));
  assert.deepEqual([pasoDe(f()), 'viewing' in f().dataset, f().querySelector('[data-esc-ticket]').hidden, f().querySelector('[data-esc-cap]').hidden, pie(f())], [4, false, true, true, ['Motivo', 'Resumen']]);
  await pulsar(f().querySelector('[data-step-next]'));
  assert.deepEqual([pasoDe(f()), 'preparing' in f().dataset, cargador(f())[0]], [5, true, false]);
});

test('Intro mientras se redacta el borrador no crea nada', async (t) => {
  const { f, llamadas } = await conBorrador(t, EN_EL_RESUMEN);
  const evento = await enviar(f());
  assert.deepEqual([evento.defaultPrevented, llamadasA(llamadas, AL_ESCALAR)], [true, []]);
});

test('crear el escalado: se manda una vez, se van el borrador y los botones, pasan las fases y queda el ticket con «Cerrar», que avisa una sola vez', async (t) => {
  const { f, raiz, llamadas, escaladas, avisos } = await conBorrador(t, EN_EL_RESUMEN, { rutas: { [AL_ESCALAR]: () => ({ status: 200, body: { ok: true } }) } });
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  await pulsar(f().querySelector('[data-confirm-send]'));
  await pulsar(f().querySelector('[data-confirm-send]'), 2);
  await enviar(f());
  assert.deepEqual(llamadasA(llamadas, AL_ESCALAR).map(({ mode, dest, reason, mins, jiraPriority, step }) => [mode, dest, reason, mins, jiraPriority, step]), [['escalate', 'sisupac', MOTIVO, 'form,logs', 'HIGH', '5']]);
  const [{ target, jiraFound, level }] = llamadasA(llamadas, AL_ESCALAR);
  assert.deepEqual([target, typeof jiraFound, level], ['SISUPAC · N3 SISU', 'string', 'N3'], 'el destino con su nombre, los parecidos encontrados y su nivel');
  assert.deepEqual([pie(f()), f().querySelector('[data-esc-ticket]').classList.contains('leaving'), f().querySelector('[data-esc-cap]').classList.contains('leaving')], [[], true, true]);
  await avanzar(t, FADE_MS);
  assert.deepEqual([f().querySelector('[data-esc-ticket]').hidden, cargador(f())], [true, [false, 'Escalando la incidencia', ['Creando el escalado*', 'Registrando en Remedy', 'Avisando al centro', 'Pasando a Pendiente (proveedor)']]]);
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  const hecho = f().querySelector('[data-esc-done]');
  assert.deepEqual([hecho.hidden, textoDe(hecho.querySelector(conMarca('resultado'))), textoDe(hecho.querySelector(conMarca('lo-hecho'))), hecho.querySelector(conMarca('clave-escalada')).textContent, textoDe(hecho.querySelector(conMarca('clave-de-ejemplo')))], [false, 'Nuevo escalado a SISUPAC · N3 SISU', 'Registrado en Remedy · Pendiente (proveedor) · Centro avisado', 'SISUPAC-0000', 'De ejemplo hasta conectar Jira']);
  assert.deepEqual([cargador(f())[0], pie(f()), document.activeElement, f().querySelector('[data-autosave]').hidden, escaladas], [true, ['Cerrar'], f().querySelector('[data-esc-close]'), true, []]);
  await pulsar(f().querySelector('[data-esc-close]'));
  await pulsar(f().querySelector('[data-esc-close]'), 2);
  await pulsar(f().querySelector('[data-esc-close]'));
  assert.deepEqual([raiz.querySelector(conMarca('ventana-de-escalar')).classList.contains('closing'), escaladas], [true, []]);
  await avanzar(t, CIERRE_MS - 1);
  assert.deepEqual(escaladas, []);
  await avanzar(t, 1);
  assert.deepEqual([escaladas, avisos.slice(escaladas[0])], [[avisos.length - 1], [ESCALADA_A_SISUPAC]]);
});

test('si el bridge no lo escala, vuelve el borrador con su motivo; retocarlo quita el aviso y se puede reintentar', async (t) => {
  let veces = 0;
  const { f, llamadas, escaladas } = await conBorrador(t, EN_EL_RESUMEN, { rutas: { [AL_ESCALAR]: () => { veces += 1; return veces === 1 ? { status: 400, body: { error: 'Remedy no responde.' } } : { status: 200, body: { ok: true } }; } } });
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  await pulsar(f().querySelector('[data-confirm-send]'));
  await avanzar(t, FADE_MS);
  assert.deepEqual([error(f()), cargador(f())[0], f().querySelector('[data-esc-ticket]').hidden, f().querySelector('[data-esc-cap]').hidden, f().querySelector('[data-confirm-send]').disabled, pie(f()), escaladas], ['Remedy no responde.', true, false, false, false, ['Requisitos', 'Crear escalado'], []]);
  await avanzar(t, PHASE_MS);
  assert.equal(cargador(f())[2][0], 'Creando el escalado*');
  f().querySelector(conMarca('borrador-del-ticket')).dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(error(f()), null);
  await pulsar(f().querySelector('[data-confirm-send]'));
  await avanzar(t, FADE_MS, PHASE_MS, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  assert.deepEqual([llamadasA(llamadas, AL_ESCALAR).length, f().querySelector('[data-esc-done]').hidden], [2, false]);
});

test('unir: se manda el comentario una vez, se va, pasan las fases de actualizar y queda el escalado actualizado; cerrar por fuera avisa', async (t) => {
  const { f, llamadas, escalador, escaladas, avisos } = await conBorrador(t, PARA_UNIR, { rutas: { [AL_ESCALAR]: () => ({ status: 200, body: { ok: true } }) } });
  await pulsar(f().querySelector('[data-confirm-send]'));
  await pulsar(f().querySelector('[data-confirm-send]'));
  assert.deepEqual(llamadasA(llamadas, AL_ESCALAR).map(({ mode, linked, comment, step }) => [mode, linked, comment, step]), [['link', 'SISUPAC-9211', COMENTARIO, '6']]);
  assert.deepEqual(llamadasA(llamadas, AL_ESCALAR).map(({ target, jiraFound, level }) => [target, jiraFound, level]), [[undefined, undefined, 'N3']], 'al unir, solo el nivel de su ticket');
  assert.deepEqual([pie(f()), f().querySelector('[data-rstep="6"]').classList.contains('leaving')], [[], true]);
  await avanzar(t, FADE_MS);
  assert.deepEqual([visibles(f()), cargador(f())], [[5], [false, 'Actualizando el escalado', ['Comentando en el escalado*', 'Registrando en Remedy', 'Avisando al centro', 'Pasando a Pendiente (proveedor)']]]);
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  const hecho = f().querySelector('[data-esc-done]');
  assert.deepEqual([textoDe(hecho.querySelector(conMarca('resultado'))), textoDe(hecho.querySelector(conMarca('lo-hecho'))), hecho.querySelector(conMarca('clave-escalada')).textContent, hecho.querySelector(conMarca('clave-de-ejemplo')), pie(f())], ['Escalado actualizado', 'Anotado en Remedy (en Jira se comenta solo con el Sandbox) · Pendiente (proveedor) · Centro avisado', 'SISUPAC-9211', null, ['Cerrar']]);
  escalador.cerrar();
  escalador.cerrar();
  await asentar();
  assert.deepEqual([escaladas, avisos.slice(escaladas[0])], [[avisos.length - 1], [UNIDA_A_SISUPAC]]);
});

test('unir con el comentario vacío o con espacios no manda nada y lo señala; escrito, sí', async (t) => {
  const { f, llamadas } = await conBorrador(t, { ...PARA_UNIR, comment: '   ' }, { rutas: { [AL_ESCALAR]: () => ({ status: 200, body: { ok: true } }) } });
  await pulsar(f().querySelector('[data-confirm-send]'));
  assert.deepEqual([senalado(f()), f().querySelector('[data-confirm-send]').disabled, llamadasA(llamadas, AL_ESCALAR)], [['Escribe el comentario para seguir'], false, []]);
  teclear(f().elements.comment, '');
  await enviar(f());
  assert.deepEqual(llamadasA(llamadas, AL_ESCALAR), []);
  teclear(f().elements.comment, 'Otra más en el 100497');
  await enviar(f());
  assert.deepEqual(llamadasA(llamadas, AL_ESCALAR).map(({ comment }) => comment), ['Otra más en el 100497']);
});

test('unir: si el bridge falla, vuelve al comentario con su motivo', async (t) => {
  const { f } = await conBorrador(t, PARA_UNIR, { rutas: { [AL_ESCALAR]: () => ({ status: 409, body: { error: 'El ticket ya está cerrado.' } }) } });
  await pulsar(f().querySelector('[data-confirm-send]'));
  await avanzar(t, FADE_MS);
  assert.deepEqual([error(f()), pasoDe(f()), visibles(f()), cargador(f())[0], f().querySelector('[data-confirm-send]').disabled, pie(f())], ['El ticket ya está cerrado.', 6, [6], true, false, ['Coincidencias', 'Actualizar escalado']]);
});

test('por la causa raíz, a Remedy: sin pasar a pendiente, sigue resuelta y con su ticket de ejemplo', async (t) => {
  const { f, escaladas, avisos } = await conBorrador(t, A_REMEDY, { issue: ISSUE_SISU, rutas: { [AL_ESCALAR]: () => ({ status: 200, body: { ok: true } }) } });
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  await pulsar(f().querySelector('[data-confirm-send]'));
  await avanzar(t, FADE_MS);
  assert.deepEqual(cargador(f())[2], ['Creando el escalado*', 'Registrando en Remedy']);
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  const hecho = f().querySelector('[data-esc-done]');
  assert.deepEqual([textoDe(hecho.querySelector(conMarca('resultado'))), textoDe(hecho.querySelector(conMarca('lo-hecho'))), hecho.querySelector(conMarca('clave-escalada')).textContent], ['Nuevo escalado a Maestros · N2', 'Registrado en Remedy · Sigue Resuelta', 'INC000000000000']);
  await pulsar(f().querySelector('[data-esc-close]'));
  await avanzar(t, CIERRE_MS);
  assert.deepEqual([escaladas, avisos.slice(escaladas[0])], [[avisos.length - 1], [POR_LA_CAUSA_RAIZ]]);
});

test('a otro equipo fuera del mapa: el aviso lleva su nombre sin espacios y no hay ticket que copiar', async (t) => {
  const { f, escaladas, avisos } = await conBorrador(t, A_OTRO, { rutas: { [AL_ESCALAR]: () => ({ status: 200, body: { ok: true } }) } });
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  await pulsar(f().querySelector('[data-confirm-send]'));
  await avanzar(t, FADE_MS, PHASE_MS, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  const hecho = f().querySelector('[data-esc-done]');
  assert.deepEqual([textoDe(hecho.querySelector(conMarca('resultado'))), hecho.querySelector('[data-copy]')], ['Nuevo escalado a Básculas Norte', null]);
  await pulsar(f().querySelector('[data-esc-close]'));
  await avanzar(t, CIERRE_MS);
  assert.deepEqual([escaladas, avisos.slice(escaladas[0])], [[avisos.length - 1], [ESCALADA_A_BASCULAS]]);
});

test('si la ventana se cierra mientras se escala y el bridge lo escala, no se pinta el final ni se avisa', async (t) => {
  const soltar = [];
  const { f, raiz, escalador, escaladas } = await conBorrador(t, EN_EL_RESUMEN, { rutas: { [AL_ESCALAR]: () => new Promise((listo) => { soltar.push(listo); }) } });
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  const formulario = f();
  await pulsar(formulario.querySelector('[data-confirm-send]'));
  await avanzar(t, FADE_MS, PHASE_MS, PHASE_MS, PHASE_MS, PHASE_MS);
  escalador.cerrar();
  raiz.querySelector(conMarca('ventana-de-escalar')).remove();
  soltar[0]({ status: 200, body: { ok: true } });
  await avanzar(t, FADE_MS);
  assert.deepEqual([formulario.querySelector('[data-esc-done]').hidden, error(formulario), escaladas], [true, null, []]);
});

test('si la ventana se cierra mientras se escala y el bridge falla, no se pinta el error', async (t) => {
  const soltar = [];
  const { f, raiz, escalador } = await conBorrador(t, EN_EL_RESUMEN, { rutas: { [AL_ESCALAR]: () => new Promise((listo) => { soltar.push(listo); }) } });
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  const formulario = f();
  await pulsar(formulario.querySelector('[data-confirm-send]'));
  await avanzar(t, FADE_MS, PHASE_MS);
  escalador.cerrar();
  raiz.querySelector(conMarca('ventana-de-escalar')).remove();
  soltar[0]({ status: 500, body: { error: 'Caído' } });
  await asentar();
  assert.deepEqual([error(formulario), formulario.querySelector('[data-confirm-send]').disabled], [null, true]);
});

test('Intro en otro formulario de la mesa no es cosa de Escalar', async (t) => {
  const { raiz } = await conBorrador(t, PARA_UNIR);
  raiz.insertAdjacentHTML('beforeend', '<form data-act-form="otra"></form>');
  const evento = await enviar(raiz.querySelector('[data-act-form="otra"]'));
  assert.equal(evento.defaultPrevented, false);
});
