import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aDondeVolver, tituloDe } from '../ayudantes.js';

test('el nombre de cada sección; sin nombre, nada', () => {
  assert.deepEqual(['chat', 'issues', 'metrics', 'backlog', 'lab', 'none', ''].map(tituloDe), ['Chat', 'Mesa de trabajo', 'Métricas', 'Backlog', 'Skills', '', '']);
});

test('a dónde se vuelve desde el Chat: a la vista de la que se vino; del Chat, del editor de skills o sin venir de ninguna, a la de antes', () => {
  assert.deepEqual([aDondeVolver(null, 'backlog', 'chat'), aDondeVolver('issues', 'chat', 'chat'), aDondeVolver('issues', 'lab', 'chat'), aDondeVolver('issues', null, 'chat'), aDondeVolver('issues', 'backlog', 'metrics')],
    ['backlog', 'issues', 'issues', 'issues', 'issues']);
});

