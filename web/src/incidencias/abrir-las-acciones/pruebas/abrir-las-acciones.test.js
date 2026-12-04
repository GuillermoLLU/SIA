import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AVISO_DEL_WAR_ROOM } from '../constantes.js';
import { apretar, clicar, elemento, montar, nombrarCallbacks, pintarLaVentana, ventanaAbierta } from './ayudantes.js';
import { CERRADOS, DE_LA_MESA, ENTRADAS, ESCALADO, ISSUE } from './constantes.js';

const ABRE = {
  resolve: ['abre', 'resolver', 'INC1', ISSUE.link, 'cerrar'],
  split: ['abre', 'divisor', ISSUE, 'cerrar'],
  call: ['abre', 'llamada', 'INC1', ENTRADAS, ISSUE.notes, 'cerrar'],
  contact: ['abre', 'contacto', 'INC1', 'cerrar'],
  transfer: ['abre', 'traspaso', ISSUE, 'cerrar'],
  chase: ['abre', 'reclamacion', ISSUE, 'cerrar'],
  reassign: ['abre', 'reasignacion', { ...ISSUE, owner: 'Lola' }, 'cerrar'],
};

for (const [clave, abre] of Object.entries(ABRE)) {
  test(`elegir «${clave}» cierra la ventana que hubiera y abre la suya con la issue abierta, y devuelve lo que devuelve al abrirse`, (t) => {
    const { raiz, sucesos, ventanas } = montar(t);
    const abierta = ventanas.elegir(clave);
    assert.deepEqual([nombrarCallbacks(sucesos, ventanas), ventanaAbierta(raiz), abierta], [[...CERRADOS, abre], false, abre[1]]);
  });
}

test('elegir Escalar abre su ventana con la issue, su enlace y su Escape: con la lista de un selector abierta la cierra; si no, cierra la ventana', (t) => {
  const { raiz, sucesos, ventanas } = montar(t);
  ventanas.elegir('escalate');
  const [, nombre, issue, enlace, alEscape] = sucesos.at(-1);
  pintarLaVentana(raiz);
  clicar(raiz, 'selector');
  sucesos.length = 0;
  alEscape();
  const conLaLista = [elemento(raiz, 'lista').hidden, [...sucesos]];
  alEscape();
  assert.deepEqual([nombre, issue, enlace, conLaLista, sucesos, ventanaAbierta(raiz)], ['escalador', ISSUE, ISSUE.link, [true, []], CERRADOS, false]);
});

test('elegir Abrir WAR-ROOM solo avisa de que aún no está', (t) => {
  const { sucesos, ventanas } = montar(t);
  ventanas.elegir('warroom');
  assert.deepEqual(sucesos.at(-1), ['avisa', AVISO_DEL_WAR_ROOM]);
});

test('reasignar la issue abierta que es un escalado del equipo lo abre con ese escalado', (t) => {
  const { sucesos, ventanas } = montar(t, { issue: { ...ISSUE, id: 'INC7' } });
  ventanas.elegir('reassign');
  assert.deepEqual(nombrarCallbacks(sucesos, ventanas).at(-1), ['abre', 'reasignacion', ESCALADO, 'cerrar']);
});

test('desde Seguimiento · Mías, traspasar abre el traspaso con esa issue de la mesa', (t) => {
  const { sucesos, ventanas } = montar(t);
  ventanas.traspasar('INC5');
  assert.deepEqual(nombrarCallbacks(sucesos, ventanas), [...CERRADOS, ['abre', 'traspaso', DE_LA_MESA, 'cerrar']]);
});

test('desde Seguimiento · Equipo, reasignar abre la reasignación con ese escalado', (t) => {
  const { sucesos, ventanas } = montar(t, { issue: null });
  ventanas.reasignar('INC7');
  assert.deepEqual(nombrarCallbacks(sucesos, ventanas), [...CERRADOS, ['abre', 'reasignacion', ESCALADO, 'cerrar']]);
});

test('Cancelar cierra la ventana', (t) => {
  const { raiz, sucesos } = montar(t);
  clicar(raiz, 'cancelar');
  assert.deepEqual([sucesos, ventanaAbierta(raiz)], [CERRADOS, false]);
});

test('pulsar el fondo la cierra, pero no con el segundo clic de un doble clic', (t) => {
  const { raiz, sucesos } = montar(t);
  clicar(raiz, 'fondo', 2);
  const conDoble = [[...sucesos], ventanaAbierta(raiz)];
  apretar(raiz, 'fondo');
  clicar(raiz, 'fondo');
  assert.deepEqual([conDoble, sucesos, ventanaAbierta(raiz)], [[[], true], CERRADOS, false]);
});

test('apretar dentro y soltar en el fondo, como al seleccionar texto y pasarse, no la cierra; pulsar dentro tampoco', (t) => {
  const { raiz, sucesos } = montar(t);
  apretar(raiz, 'dentro');
  clicar(raiz, 'fondo');
  clicar(raiz, 'dentro');
  assert.deepEqual([sucesos, ventanaAbierta(raiz)], [[], true]);
});

test('el selector de su formulario se abre y elige sin cerrar la ventana', (t) => {
  const { raiz, sucesos } = montar(t);
  clicar(raiz, 'selector');
  const abierto = elemento(raiz, 'lista').hidden;
  clicar(raiz, 'opcion');
  assert.deepEqual([abierto, elemento(raiz, 'valor').value, elemento(raiz, 'lista').hidden, sucesos, ventanaAbierta(raiz)], [false, 'u1', true, [], true]);
});

test('cerrar desde fuera cierra cada asistente y quita la ventana, y sin ventana no falla', (t) => {
  const { raiz, sucesos, ventanas } = montar(t);
  ventanas.cerrar();
  ventanas.cerrar();
  assert.deepEqual([sucesos, ventanaAbierta(raiz)], [[...CERRADOS, ...CERRADOS], false]);
});

test('al soltarla, pulsar Cancelar o el fondo ya no la cierra', (t) => {
  const { raiz, sucesos, ventanas } = montar(t);
  ventanas.soltar();
  clicar(raiz, 'cancelar');
  clicar(raiz, 'fondo');
  assert.deepEqual([sucesos, ventanaAbierta(raiz)], [[], true]);
});
