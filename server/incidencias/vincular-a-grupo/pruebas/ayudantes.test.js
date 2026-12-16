import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { antecedentesDe, notaDeRecurrencia, recortada } from '../ayudantes.js';

test('la nota de recurrencia: la padre, su texto y su Jira, o que no está escalada', () => {
  assert.deepEqual([notaDeRecurrencia({ id: 'INC2', text: 'PDA sin red', jira: 'SGAEWMSAP-1' }), notaDeRecurrencia({ id: 'INC2', text: 'PDA sin red', jira: null })], ['Recurrente con INC2 (PDA sin red), que está escalada en SGAEWMSAP-1.', 'Recurrente con INC2 (PDA sin red), que no está escalada.']);
});

test('los antecedentes de la padre: la última nota de SIA, si no la de Remedy, y si no, sin antecedentes', () => {
  const conRemedy = issue('INC2', { worklog: [{ text: '[ANTECEDENTES] En Remedy' }] });
  const deSia = [{ tag: 'ANTECEDENTES', body: 'Primera' }, { tag: 'ANALISIS', body: 'Otra' }, { tag: 'ANTECEDENTES', body: 'Última' }];
  assert.deepEqual([antecedentesDe(conRemedy, deSia), antecedentesDe(conRemedy, [{ tag: null, body: 'Suelta' }]), antecedentesDe(issue('INC2', { worklog: [] }), []), antecedentesDe(issue('INC2', { worklog: undefined }), [])], ['Última', 'En Remedy', 'Sin antecedentes.', 'Sin antecedentes.']);
});

test('recortada: hasta 4000 caracteres tal cual; más, cortada con el aviso de dónde sigue', () => {
  const largo = recortada('x'.repeat(4001));
  assert.deepEqual([recortada('corta'), recortada('x'.repeat(4000)) === 'x'.repeat(4000), largo.length, largo.endsWith(' … (sigue en los antecedentes de la padre)'), recortada('')], ['corta', true, 4000, true, '']);
});
