import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activos, montar, pieza, visibles } from './ayudantes.js';

test('una vista cada vez, su botón del dock marcado y su nombre arriba; lo que se pinta al enseñarla', (t) => {
  const { vistas, barra, pasos } = montar(t);
  vistas.ensenar('backlog');
  assert.deepEqual([visibles(), activos(), barra, pasos, vistas.actual(), document.body.classList.contains('in-chat')], [['vista-backlog'], ['boton-backlog'], [['backlog', 'Backlog', null, null]], ['pintar el backlog'], 'backlog', false]);
});

test('en el Chat, sin dock y con el botón de volver a la vista de la que se vino, con su icono; del editor de skills, a la de antes', (t) => {
  const { vistas, pasos, desde } = montar(t);
  vistas.ensenar('issues');
  vistas.ir('chat');
  const delPanel = [desde(), activos(), document.body.classList.contains('in-chat'), [...pasos]];
  vistas.ir('lab');
  vistas.ir('chat');
  const delEditor = desde();
  vistas.ir('none');
  vistas.ir('chat');
  assert.deepEqual([delPanel, delEditor, desde(), document.body.classList.contains('in-chat')],
    [[{ icono: true, titulo: 'Volver a Mesa de trabajo' }, [], true, ['enfocar el chat']], { icono: true, titulo: 'Volver a Mesa de trabajo' }, { icono: false, titulo: 'Volver a ' }, true]);
});

test('el Chat de entrada, sin vista a la que volver: sin botón de volver', (t) => {
  const { vistas, desde } = montar(t);
  vistas.ensenar('chat');
  assert.equal(desde(), null);
});

test('ir a una vista la hace entrar en cascada; enseñarla tal cual, no; sin movimiento, nunca', (t) => {
  const { vistas } = montar(t, 'no-preference');
  vistas.ensenar('backlog');
  const tal = pieza('vista-backlog').classList.contains('view-enter');
  vistas.ir('issues');
  assert.deepEqual([tal, pieza('vista-issues').classList.contains('view-enter')], [false, true]);
});

test('sin movimiento, ir tampoco hace cascada', (t) => {
  const { vistas } = montar(t);
  vistas.ir('issues');
  assert.equal(pieza('vista-issues').classList.contains('view-enter'), false);
});

test('el botón de volver lleva a la vista de la que se vino', (t) => {
  const { vistas, barra } = montar(t);
  vistas.ensenar('backlog');
  vistas.ensenar('chat');
  barra.at(-1)[3].ir();
  assert.deepEqual([vistas.actual(), visibles()], ['backlog', ['vista-backlog']]);
});
