import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formularioHtml } from '../ayudantes-vista.js';

test('la ventana: solo a un compañero, sin las opciones de Traspasar, con el motivo y el botón encendido', () => {
  const html = formularioHtml('INC<9>', { personas: [{ id: 'u2', name: 'César <x>' }], nadie: 'Nadie' });
  assert.match(html, /^<form class="iss-act-form" data-act-form="reassign" novalidate>\s*<header><h3>Reasignar a un compañero<\/h3><span>INC&lt;9&gt;<\/span><\/header>/);
  assert.match(html, /<div class="iss-field"><span>Compañero<\/span><div[^>]*data-pick[^]*?data-pick-opt="u2"[^>]*>César &lt;x&gt;</);
  assert.match(html, /<label class="iss-field" for="iss-f-comment"><span>Motivo<\/span><textarea id="iss-f-comment" name="comment" rows="5" data-marca="motivo-de-reasignar"><\/textarea><\/label>/);
  assert.match(html, /<p class="iss-act-err" data-marca="error-de-reasignar" hidden><\/p>\s*<footer><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><button type="submit" class="lab-btn primary" data-marca="reasignar">Reasignar<\/button><\/footer>/);
  assert.doesNotMatch(html, /tr-seg|data-transfer|name="mode"|Equipo|disabled/);
});

test('sin nadie que conozca su origen: el selector apagado dice por qué', () => {
  assert.match(formularioHtml('INC9', { personas: [], nadie: 'Nadie más tiene el conocimiento de SISU' }), /data-pick-btn[^>]*disabled[^>]*>.*Nadie más tiene el conocimiento de SISU/);
});
