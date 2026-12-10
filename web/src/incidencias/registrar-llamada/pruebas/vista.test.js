import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formularioHtml } from '../ayudantes-vista.js';

test('la ventana: su issue, el teléfono propuesto (escapado) y de dónde sale, lo que se habló y los tres botones, ninguno apagado', () => {
  const html = formularioHtml('INC<1>', { phone: '+34 <600>', from: 'contact' });
  assert.match(html, /^<form class="iss-act-form iss-call" data-act-form="call" novalidate>/);
  assert.match(html, /<header><h3>Llamada al centro<\/h3><span>INC&lt;1&gt;<\/span><\/header>/);
  assert.match(html, /<input id="iss-f-phone" name="phone" type="tel" inputmode="tel" autocomplete="off" placeholder="\+34 600 000 000" value="\+34 &lt;600&gt;" \/><small>El de contacto que dejó el centro\.<\/small><\/label>/);
  assert.match(html, /<textarea id="iss-f-comment" name="comment" rows="5"><\/textarea><small>Si no responden, no hace falta: pulsa «No responden» y queda el intento\.<\/small>/);
  assert.match(html, /<p class="iss-act-err" data-marca="error-de-la-llamada" hidden><\/p>/);
  assert.match(html, /<footer><button type="submit" class="lab-btn primary" name="outcome" value="answered" data-marca="guardar-llamada">Guardar llamada<\/button><button type="submit" class="lab-btn" name="outcome" value="noanswer" data-marca="no-responden">No responden<\/button><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><\/footer>/);
  assert.doesNotMatch(html, /disabled/);
});

test('de dónde sale el teléfono: de la última llamada, del contacto del centro o, sin teléfono, nada', () => {
  assert.match(formularioHtml('INC1', { phone: '+34 600 000 000', from: 'last' }), /value="\+34 600 000 000" \/><small>El de la última llamada\.<\/small>/);
  assert.match(formularioHtml('INC1', { phone: '', from: null }), /value="" \/><\/label>/);
});
