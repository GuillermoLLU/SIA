import { test } from 'node:test';
import assert from 'node:assert/strict';
import { peticionDeAlta } from '../ayudantes.js';

test('la petición de alta guarda el nombre en mayúsculas y sin espacios a los lados, y el email en minúsculas', () => {
  assert.deepEqual(peticionDeAlta({ email: ' Ana@SIA.Test ', name: '  javier varela gonzález ', password: 'x', role: undefined }), { action: 'create', email: 'ana@sia.test', name: 'JAVIER VARELA GONZÁLEZ', password: 'x', role: null });
});
