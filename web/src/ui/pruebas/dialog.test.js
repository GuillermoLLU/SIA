import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDialogs } from '../dialog.js';
import { asentar, conDom, tecla } from './ayudantes-dom.js';
import { abierto, botones, pieza, relojDePrueba, tapado } from './ayudantes-dialogo.js';
import { DIALOGO } from './constantes-dialogo.js';

test('confirmar: título, cuerpo, sus botones y el foco en aceptar, que da true', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('dialogo')).confirm('Borrar', '<b>x</b>', 'Sí');
  assert.deepEqual([abierto(), pieza('titulo-del-dialogo').textContent, pieza('cuerpo-del-dialogo').innerHTML, botones(), document.activeElement.textContent, pieza('dialogo').classList.contains('centered')], [true, 'Borrar', '<b>x</b>', [['lab-btn', 'Cancelar'], ['lab-btn primary', 'Sí']], 'Sí', false]);
  pieza('aceptar').click();
  assert.deepEqual([await respuesta, abierto()], [true, false]);
});

test('confirmar sin cuerpo ni texto de aceptar; cancelar da false', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('dialogo')).confirm('Otra');
  assert.deepEqual([pieza('cuerpo-del-dialogo').innerHTML, botones()], ['', [['lab-btn', 'Cancelar'], ['lab-btn primary', 'Confirmar']]]);
  pieza('cancelar').click();
  assert.equal(await respuesta, false);
});

test('preguntar: el foco en el campo, vacío y con su ejemplo, y aceptar da lo escrito sin espacios alrededor', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('dialogo')).prompt('Nombre', 'ejemplo', 'Pista');
  const campo = pieza('respuesta');
  assert.deepEqual([campo.className, campo.placeholder, campo.value, campo.spellcheck, document.activeElement === campo, pieza('cuerpo-del-dialogo').textContent, botones()[1][1]], ['settings-input', 'ejemplo', '', false, true, 'Pista', 'Aceptar']);
  campo.value = '  zeta ';
  tecla(campo, 'a');
  assert.equal(abierto(), true);
  const enter = tecla(campo, 'Enter');
  assert.deepEqual([await respuesta, abierto(), enter.defaultPrevented], ['zeta', false, true]);
});

test('preguntar sin pista: cancelar no da nada', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('dialogo')).prompt('Nombre', 'ejemplo');
  pieza('cancelar').click();
  assert.deepEqual([await respuesta, pieza('cuerpo-del-dialogo').textContent], [null, '']);
});

test('avisar: un solo botón', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const aviso = createDialogs(pieza('dialogo')).alert('Ojo', 'motivo');
  assert.deepEqual([botones(), pieza('botones-del-dialogo').childNodes.length, pieza('cuerpo-del-dialogo').textContent], [[['lab-btn primary', 'Entendido']], 1, 'motivo']);
  pieza('aceptar').click();
  await aviso;
});

test('avisar sin cuerpo: solo el título', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const aviso = createDialogs(pieza('dialogo')).alert('Solo título');
  assert.deepEqual([pieza('titulo-del-dialogo').textContent, pieza('cuerpo-del-dialogo').innerHTML], ['Solo título', '']);
  pieza('aceptar').click();
  await aviso;
});

test('abrir con opciones: centrado, su texto de aceptar y el foco en el primer campo del cuerpo', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('dialogo')).open({ title: 'PIN', bodyHTML: '<input data-marca="uno"><input data-marca="dos">', okLabel: 'Guardar', centered: true });
  assert.deepEqual([document.activeElement === pieza('uno'), botones(), pieza('dialogo').classList.contains('centered')], [true, [['lab-btn', 'Cancelar'], ['lab-btn primary', 'Guardar']], true]);
  tecla(pieza('uno'), 'Enter');
  assert.equal(await respuesta, true);
});

test('con uno abierto, otro no lo pisa: espera a que se responda y medio segundo, con la pantalla tapada, y un Enter solo responde al que se ve', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const dialogs = createDialogs(pieza('dialogo'));
  const primera = dialogs.confirm('Eliminar enlace');
  const segunda = dialogs.confirm('Cambios sin guardar');
  assert.equal(pieza('titulo-del-dialogo').textContent, 'Eliminar enlace');
  pieza('cancelar').click();
  assert.equal(await primera, false);
  await asentar();
  t.mock.timers.tick(499);
  await asentar();
  assert.deepEqual([tapado(), pieza('titulo-del-dialogo').textContent], [true, 'Eliminar enlace']);
  t.mock.timers.tick(1);
  await asentar();
  assert.deepEqual([abierto(), tapado(), pieza('titulo-del-dialogo').textContent], [true, false, 'Cambios sin guardar']);
  tecla(pieza('aceptar'), 'Enter');
  assert.deepEqual([await segunda, abierto()], [true, false]);
});

test('el que abre quien respondía a otro también espera: un segundo Enter seguido no lo responde', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const dialogs = createDialogs(pieza('dialogo'));
  const encadenado = dialogs.prompt('Nueva skill', 'ejemplo').then(() => dialogs.confirm('Cambios sin guardar'));
  tecla(pieza('respuesta'), 'Enter');
  await asentar();
  t.mock.timers.tick(180);
  await asentar();
  tecla(document.body, 'Enter');
  assert.equal(tapado(), true);
  t.mock.timers.tick(320);
  await asentar();
  assert.deepEqual([tapado(), pieza('titulo-del-dialogo').textContent], [false, 'Cambios sin guardar']);
  pieza('cancelar').click();
  assert.equal(await encadenado, false);
});

test('Enter mantenido no responde', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const dialogs = createDialogs(pieza('dialogo'));
  const respuesta = dialogs.confirm('Borrar');
  const repetido = new window.KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true });
  pieza('aceptar').dispatchEvent(repetido);
  assert.deepEqual([abierto(), repetido.defaultPrevented], [true, true]);
  tecla(pieza('aceptar'), 'Enter');
  assert.equal(await respuesta, true);
});

test('Enter no sale del diálogo, y cerrado ya no lo atiende', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const fuera = [];
  document.body.addEventListener('keydown', (evento) => fuera.push(evento.key));
  const dialogs = createDialogs(pieza('dialogo'));
  const respuesta = dialogs.confirm('Borrar');
  tecla(pieza('aceptar'), 'Enter');
  await respuesta;
  assert.deepEqual(fuera, []);
  tecla(pieza('dialogo'), 'Enter');
  assert.deepEqual(fuera, ['Enter']);
});

test('el texto de cancelar se puede cambiar; cancelar da false', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('dialogo')).open({ title: '¿Devolverla?', okLabel: 'Sí', cancelLabel: 'No, sigue siendo mía' });
  assert.deepEqual(botones(), [['lab-btn', 'No, sigue siendo mía'], ['lab-btn primary', 'Sí']]);
  pieza('cancelar').click();
  assert.equal(await respuesta, false);
});
