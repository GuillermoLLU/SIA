import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirLaVistaPrevia, arrastrar, de, fichas, pieza, teclear } from './ayudantes.js';

test('← y → mueven la pestaña elegida un sitio, el foco se queda en ella y el informe sigue el orden', (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog', 'turnos']);
  teclear(de('[data-key="backlog"]'), 'ArrowRight');
  assert.deepEqual([fichas(), document.activeElement.dataset.key, pieza('titulo-de-la-vista-previa').textContent], [['resumen', 'turnos', 'backlog'], 'backlog', 'Vista previa · Indra: resumen, turnos y backlog']);
  teclear(de('[data-key="backlog"]'), 'ArrowLeft');
  assert.deepEqual(fichas(), ['resumen', 'backlog', 'turnos']);
});

test('en los extremos, ← y → no hacen nada; otras teclas o fuera de una pestaña, tampoco', (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog']);
  const marco = pieza('informe-de-la-vista-previa');
  const izquierda = teclear(de('[data-key="resumen"]'), 'ArrowLeft');
  teclear(de('[data-key="backlog"]'), 'ArrowRight');
  const otra = teclear(de('[data-key="resumen"]'), 'Enter');
  const fuera = teclear(pieza('titulo-de-la-vista-previa'), 'ArrowRight');
  assert.deepEqual([fichas(), pieza('informe-de-la-vista-previa') === marco, izquierda, otra, fuera, document.activeElement === pieza('vista-previa')], [['resumen', 'backlog'], true, false, true, true, true]);
});

test('arrastrar una pestaña y soltarla en la mitad derecha de otra la pone detrás; en la izquierda, delante', (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog', 'turnos']);
  const empezado = arrastrar('dragstart', de('[data-key="resumen"]'));
  assert.deepEqual([de('[data-key="resumen"]').classList.contains('mt-chip-drag'), empezado.dataTransfer.effectAllowed, empezado.dataTransfer.datos], [true, 'move', [['text/plain', 'resumen']]]);
  arrastrar('drop', de('[data-key="backlog"]'), 1);
  assert.deepEqual(fichas(), ['backlog', 'resumen', 'turnos']);
  arrastrar('dragstart', de('[data-key="turnos"]'));
  arrastrar('drop', de('[data-key="backlog"]'), 0);
  assert.deepEqual(fichas(), ['turnos', 'backlog', 'resumen']);
  arrastrar('dragstart', de('[data-key="backlog"]'));
  arrastrar('drop', de('[data-key="resumen"]'), 1);
  assert.deepEqual(fichas(), ['turnos', 'resumen', 'backlog']);
});

test('pasar por encima de otra pestaña la marca, solo a ella, y deja soltar; al acabar se quitan las marcas', (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog', 'turnos']);
  arrastrar('dragstart', de('[data-key="resumen"]'));
  arrastrar('dragover', de('[data-key="backlog"]'));
  const encima = arrastrar('dragover', de('[data-key="turnos"]'));
  assert.deepEqual([de('[data-key="backlog"]').classList.contains('mt-chip-over'), de('[data-key="turnos"]').classList.contains('mt-chip-over'), encima.defaultPrevented], [false, true, true]);
  arrastrar('dragend', de('[data-key="resumen"]'));
  const despues = arrastrar('dragover', de('[data-key="backlog"]'));
  assert.deepEqual([document.querySelectorAll('.mt-chip-drag, .mt-chip-over').length, despues.defaultPrevented], [0, false]);
});

test('soltar una pestaña sobre sí misma no cambia nada; sin arrastrar nada, ni pasar por encima ni soltar hacen nada', (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog']);
  const marco = pieza('informe-de-la-vista-previa');
  const sinNada = [arrastrar('dragover', de('[data-key="backlog"]')).defaultPrevented, arrastrar('drop', de('[data-key="backlog"]')).defaultPrevented];
  arrastrar('dragstart', pieza('titulo-de-la-vista-previa'));
  arrastrar('dragstart', de('[data-key="resumen"]'));
  arrastrar('drop', de('[data-key="resumen"]'), 0);
  const fuera = arrastrar('drop', pieza('titulo-de-la-vista-previa')).defaultPrevented;
  assert.deepEqual([fichas(), pieza('informe-de-la-vista-previa') === marco, sinNada, fuera], [['resumen', 'backlog'], true, [false, false], false]);
});

test('arrastrar o soltar sobre un texto, fuera de una pestaña, no hace nada', (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog']);
  const texto = de('[data-key="backlog"]').childNodes[1];
  arrastrar('dragstart', texto);
  arrastrar('dragstart', de('[data-key="resumen"]'));
  const encima = arrastrar('dragover', texto).defaultPrevented;
  const soltado = arrastrar('drop', texto).defaultPrevented;
  assert.deepEqual([fichas(), encima, soltado], [['resumen', 'backlog'], false, false]);
});
