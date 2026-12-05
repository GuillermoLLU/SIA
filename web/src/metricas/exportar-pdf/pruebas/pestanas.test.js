import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anadirTexto, barraDePestanas, correrUna, moverA } from '../ayudantes-pestanas.js';
import { OPCIONES } from './constantes.js';

test('con una sola pestaña: su nombre, sin número, sin × y sin poder arrastrarla; el «+» con las demás', () => {
  const html = barraDePestanas({ opciones: OPCIONES, claves: ['resumen'], anadiendo: new Set() });
  assert.match(html, /^<span class="mt-preview-tabs-l">Pestañas:<\/span><span class="mt-chip" data-key="resumen">Resumen<\/span>/);
  assert.match(html, /data-add-opt="backlog" aria-selected="false" class=""><i class="mt-check"><\/i>Backlog<\/li><li role="option" data-add-opt="turnos"/);
  assert.match(html, /<button type="button" class="mt-btn mt-primary" data-add-apply disabled>Añadir<\/button>/);
});

test('con varias: cada una con su número, su × y que se puede arrastrar; las marcadas para añadir, marcadas', () => {
  const html = barraDePestanas({ opciones: OPCIONES, claves: ['backlog', 'resumen'], anadiendo: new Set(['turnos']) });
  assert.match(html, /<span class="mt-chip mt-chip-move" data-key="backlog" draggable="true" tabindex="0" title="Arrastra para cambiar el orden \(o ← → con ella elegida\)"><b class="mt-chip-n">1<\/b>Backlog<button data-drop="backlog" title="Quitar del informe" aria-label="Quitar Backlog">×<\/button><\/span>/);
  assert.match(html, /<b class="mt-chip-n">2<\/b>Resumen/);
  assert.match(html, /data-add-opt="turnos" aria-selected="true" class="mt-on">/);
  assert.match(html, /data-add-apply >Añadir \(1\)<\/button>/);
});

test('con todas, sin «+»; una clave que no está entre las opciones, con su clave por nombre', () => {
  const html = barraDePestanas({ opciones: OPCIONES, claves: ['resumen', 'backlog', 'turnos', 'otra'], anadiendo: new Set() });
  assert.equal(html.includes('data-add-pick'), false);
  assert.match(html, /<b class="mt-chip-n">4<\/b>otra/);
});

test('el texto de Añadir dice cuántas hay marcadas', () => {
  assert.deepEqual([anadirTexto(new Set()), anadirTexto(new Set(['a', 'b']))], ['Añadir', 'Añadir (2)']);
});

test('mover una pestaña delante de otra o al final; sobre sí misma, todo igual', () => {
  const claves = ['a', 'b', 'c'];
  assert.deepEqual([moverA(claves, 'c', 'a'), moverA(claves, 'a', undefined), moverA(claves, 'a', 'c')], [['c', 'a', 'b'], ['b', 'c', 'a'], ['b', 'a', 'c']]);
  assert.equal(moverA(claves, 'b', 'b'), claves);
});

test('correr una pestaña un sitio a la izquierda o a la derecha; en los extremos, todo igual', () => {
  const claves = ['a', 'b', 'c'];
  assert.deepEqual([correrUna(claves, 'b', -1), correrUna(claves, 'b', 1)], [['b', 'a', 'c'], ['a', 'c', 'b']]);
  assert.equal(correrUna(claves, 'a', -1), claves);
  assert.equal(correrUna(claves, 'c', 1), claves);
});
