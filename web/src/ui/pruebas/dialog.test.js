import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDialogs } from './dialog.js';
import { asentar, conDom, tecla } from './pruebas/ayudantes-dom.js';
import { abierto, botones, pieza, relojDePrueba, tapado } from './pruebas/ayudantes-dialogo.js';
import { DIALOGO } from './pruebas/constantes-dialogo.js';

test('confirmar: título, cuerpo, sus botones y el foco en aceptar, que da true', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('#dialog-overlay')).confirm('Borrar', '<b>x</b>', 'Sí');
  assert.deepEqual([abierto(), pieza('#dialog-title').textContent, pieza('#dialog-body').innerHTML, botones(), document.activeElement.textContent, pieza('#dialog-overlay').classList.contains('centered')], [true, 'Borrar', '<b>x</b>', [['lab-btn', 'Cancelar'], ['lab-btn primary', 'Sí']], 'Sí', false]);
  pieza('.primary').click();
  assert.deepEqual([await respuesta, abierto()], [true, false]);
});

test('confirmar sin cuerpo ni texto de aceptar; cancelar da false', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('#dialog-overlay')).confirm('Otra');
  assert.deepEqual([pieza('#dialog-body').innerHTML, botones()], ['', [['lab-btn', 'Cancelar'], ['lab-btn primary', 'Confirmar']]]);
  pieza('.lab-btn').click();
  assert.equal(await respuesta, false);
});

test('preguntar: el foco en el campo, vacío y con su ejemplo, y aceptar da lo escrito sin espacios alrededor', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('#dialog-overlay')).prompt('Nombre', 'ejemplo', 'Pista');
  const campo = pieza('#dialog-body input');
  assert.deepEqual([campo.className, campo.placeholder, campo.value, campo.spellcheck, document.activeElement === campo, pieza('#dialog-body').textContent, botones()[1][1]], ['settings-input', 'ejemplo', '', false, true, 'Pista', 'Aceptar']);
  campo.value = '  zeta ';
  tecla(campo, 'a');
  assert.equal(abierto(), true);
  const enter = tecla(campo, 'Enter');
  assert.deepEqual([await respuesta, abierto(), enter.defaultPrevented], ['zeta', false, true]);
});

test('preguntar sin pista: cancelar no da nada', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('#dialog-overlay')).prompt('Nombre', 'ejemplo');
  pieza('.lab-btn').click();
  assert.deepEqual([await respuesta, pieza('#dialog-body').textContent], [null, '']);
});

test('avisar: un solo botón', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const aviso = createDialogs(pieza('#dialog-overlay')).alert('Ojo', 'motivo');
  assert.deepEqual([botones(), pieza('#dialog-actions').childNodes.length, pieza('#dialog-body').textContent], [[['lab-btn primary', 'Entendido']], 1, 'motivo']);
  pieza('.primary').click();
  await aviso;
});

test('avisar sin cuerpo: solo el título', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const aviso = createDialogs(pieza('#dialog-overlay')).alert('Solo título');
  assert.deepEqual([pieza('#dialog-title').textContent, pieza('#dialog-body').innerHTML], ['Solo título', '']);
  pieza('.primary').click();
  await aviso;
});

test('abrir con opciones: centrado, su texto de aceptar y el foco en el primer campo del cuerpo', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const respuesta = createDialogs(pieza('#dialog-overlay')).open({ title: 'PIN', bodyHTML: '<input id="uno"><input id="dos">', okLabel: 'Guardar', centered: true });
  assert.deepEqual([document.activeElement.id, botones(), pieza('#dialog-overlay').classList.contains('centered')], ['uno', [['lab-btn', 'Cancelar'], ['lab-btn primary', 'Guardar']], true]);
  tecla(pieza('#uno'), 'Enter');
  assert.equal(await respuesta, true);
});

test('con uno abierto, otro no lo pisa: espera a que se responda y medio segundo, con la pantalla tapada, y un Enter solo responde al que se ve', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const dialogs = createDialogs(pieza('#dialog-overlay'));
  const primera = dialogs.confirm('Eliminar enlace');
  const segunda = dialogs.confirm('Cambios sin guardar');
  assert.equal(pieza('#dialog-title').textContent, 'Eliminar enlace');
  pieza('.lab-btn').click();
  assert.equal(await primera, false);
  await asentar();
  t.mock.timers.tick(499);
  await asentar();
  assert.deepEqual([tapado(), pieza('#dialog-title').textContent], [true, 'Eliminar enlace']);
  t.mock.timers.tick(1);
  await asentar();
  assert.deepEqual([abierto(), tapado(), pieza('#dialog-title').textContent], [true, false, 'Cambios sin guardar']);
  tecla(pieza('.primary'), 'Enter');
  assert.deepEqual([await segunda, abierto()], [true, false]);
});

test('el que abre quien respondía a otro también espera: un segundo Enter seguido no lo responde', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const dialogs = createDialogs(pieza('#dialog-overlay'));
  const encadenado = dialogs.prompt('Nueva skill', 'ejemplo').then(() => dialogs.confirm('Cambios sin guardar'));
  tecla(pieza('#dialog-body input'), 'Enter');
  await asentar();
  t.mock.timers.tick(180);
  await asentar();
  tecla(document.body, 'Enter');
  assert.equal(tapado(), true);
  t.mock.timers.tick(320);
  await asentar();
  assert.deepEqual([tapado(), pieza('#dialog-title').textContent], [false, 'Cambios sin guardar']);
  pieza('.lab-btn').click();
  assert.equal(await encadenado, false);
});

test('Enter mantenido no responde', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const dialogs = createDialogs(pieza('#dialog-overlay'));
  const respuesta = dialogs.confirm('Borrar');
  const repetido = new window.KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true });
  pieza('.primary').dispatchEvent(repetido);
  assert.deepEqual([abierto(), repetido.defaultPrevented], [true, true]);
  tecla(pieza('.primary'), 'Enter');
  assert.equal(await respuesta, true);
});

test('Enter no sale del diálogo, y cerrado ya no lo atiende', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const fuera = [];
  document.body.addEventListener('keydown', (evento) => fuera.push(evento.key));
  const dialogs = createDialogs(pieza('#dialog-overlay'));
  const respuesta = dialogs.confirm('Borrar');
  tecla(pieza('.primary'), 'Enter');
  await respuesta;
  assert.deepEqual(fuera, []);
  tecla(pieza('#dialog-overlay'), 'Enter');
  assert.deepEqual(fuera, ['Enter']);
});
