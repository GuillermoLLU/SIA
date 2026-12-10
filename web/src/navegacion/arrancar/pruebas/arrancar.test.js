import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { arrancar } from '../arrancar.js';
import { clases, moverElRaton } from './ayudantes.js';

test('el arranque con la portada: el campo a los 750 ms y las barras a los 1500; revelar otra vez no hace nada', (t) => {
  conDom(t);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const arranque = arrancar();
  arranque.revelar('hero');
  t.mock.timers.tick(750);
  const alCampo = clases();
  t.mock.timers.tick(750);
  arranque.revelar('hero');
  t.mock.timers.runAll();
  assert.deepEqual([alCampo, clases()], [['asking', 'booting'], ['asking', 'ready']]);
});

test('el ratón abajo adelanta todo y deja de escucharse; arriba, no', (t) => {
  conDom(t);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  arrancar();
  moverElRaton(10);
  const arriba = clases();
  moverElRaton(document.documentElement.clientHeight - 5);
  document.body.classList.add('booting');
  moverElRaton(document.documentElement.clientHeight - 5);
  assert.deepEqual([arriba, clases()], [['booting'], ['asking', 'booting', 'ready']]);
});

test('la mesa: la barra entra ya y retiene la cascada un rato, también si el ratón ya la adelantó', (t) => {
  conDom(t);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const arranque = arrancar();
  arranque.revelarLaMesa();
  const primero = clases();
  t.mock.timers.tick(450);
  const despues = clases();
  arranque.revelarLaMesa();
  assert.deepEqual([primero, despues, clases()], [['asking', 'nav-first', 'ready'], ['asking', 'ready'], ['asking', 'nav-first', 'ready']]);
});
