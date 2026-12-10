import { test } from 'node:test';
import assert from 'node:assert/strict';
import { botonHtml } from '../ayudantes-vista.js';
import { NO_QUEDA } from '../constantes.js';

test('con cola y sitio, el botón está encendido y sin aviso', () => {
  assert.equal(botonHtml({ quedan: true, puedeCoger: true }), '<button class="iss-take" data-take >Asignar siguiente issue</button>\n          ');
});

test('sin cola, el botón está apagado; sin sitio, también, con el aviso de que no puedes tener más en curso', () => {
  assert.equal(botonHtml({ quedan: false, puedeCoger: true }), '<button class="iss-take" data-take disabled>Asignar siguiente issue</button>\n          ');
  const lleno = botonHtml({ quedan: true, puedeCoger: false });
  assert.match(lleno, /^<button class="iss-take" data-take disabled>Asignar siguiente issue<\/button>\n {10}<p class="iss-foot iss-full" data-marca="no-puedes-coger-mas"><svg[^]*<\/svg>No puedes tener más en curso<\/p>$/);
  assert.equal(NO_QUEDA, 'No queda ninguna sin coger.');
});
