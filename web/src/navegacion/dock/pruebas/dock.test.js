import { test } from 'node:test';
import assert from 'node:assert/strict';
import { atenuado, desplazar, montar, pieza } from './ayudantes.js';
import { DE_TODO, DE_UNA } from './constantes.js';

test('el dock: los iconos de lo que tiene, cada uno a su vista', (t) => {
  const idas = montar(t, DE_TODO);
  pieza('ir-al-backlog').click();
  pieza('ir-a-metricas').click();
  assert.deepEqual([['ir-a-la-mesa', 'ir-al-backlog', 'ir-a-metricas'].map((m) => [pieza(m).hidden, !!pieza(m).querySelector('svg')]), idas, document.body.classList.contains('no-dock')],
    [[[false, true], [false, true], [false, true]], ['backlog', 'metrics'], false]);
});

test('con un solo destino, sin dock: su icono, pero el dock no se ve ni se atenúa', (t) => {
  montar(t, DE_UNA);
  desplazar('contenido');
  assert.deepEqual([pieza('ir-a-la-mesa').hidden, pieza('ir-a-metricas').hidden, document.body.classList.contains('no-dock'), atenuado()], [true, false, true, false]);
});

test('al hacer scroll se atenúa y vuelve sola pasado el rato; scroll seguido, el rato cuenta otra vez', (t) => {
  montar(t, DE_TODO);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  desplazar('contenido');
  t.mock.timers.tick(800);
  desplazar('contenido');
  t.mock.timers.tick(800);
  const sigue = atenuado();
  t.mock.timers.tick(100);
  assert.deepEqual([sigue, atenuado()], [true, false]);
});

test('el scroll del propio dock no lo atenúa, y el ratón encima lo recupera', (t) => {
  montar(t, DE_TODO);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  desplazar('dock');
  const delDock = atenuado();
  desplazar('contenido');
  pieza('dock').dispatchEvent(new window.MouseEvent('mouseenter'));
  assert.deepEqual([delDock, atenuado()], [false, false]);
});
