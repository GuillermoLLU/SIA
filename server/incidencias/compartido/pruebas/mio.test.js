import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mismoNombre, palabras } from '../ayudantes-nombre.js';
import { breve } from '../breve.js';
import { esMia } from '../es-mia.js';
import { issue } from './ayudantes.js';
import { ANA } from './constantes.js';

for (const [asignado, nombre, suya] of [
  ['ANA LOPEZ GARCIA', 'Ana López', true],
  ['Ana López', 'ANA LOPEZ', true],
  ['ANA MARTIN GARCIA', 'Ana López', false],
  ['ANA LOPEZ GARCIA', 'Ana', false],
  ['', 'Ana López', false],
  [null, 'Ana López', false],
  ['A LOPEZ', 'A López', false],
  ['ANA-LOPEZ_9', 'ana lopez', true],
  ['ANA LOPEZ 09', 'Ana López 09', true],
]) {
  test(`«${asignado}» ${suya ? 'es' : 'no es'} «${nombre}»`, () => assert.equal(mismoNombre(asignado, nombre), suya));
}

test('las palabras de un nombre, sin tildes, en mayúsculas y de dos letras o más', () => assert.deepEqual(palabras('José  Ñ  de la Fuente-Ruiz 9 az09 AZ'), ['JOSE', 'DE', 'LA', 'FUENTE', 'RUIZ', 'AZ09', 'AZ']));

test('en breve: lo de una fila, sin lo largo', () => assert.deepEqual(breve(issue('INC1', { claimed: false, transferred: { from: 'Luis' } })), { id: 'INC1', center: '100537', text: 'PDA sin red', priority: 'MEDIUM', status: 'ASSIGNED', reason: '', prio: false, sisu: false, reported: '2026-10-02 10:00', modified: '2026-10-02 10:00', resolved: '', claimed: false, transferred: { from: 'Luis' } }));

test('en breve, sin decir si es cogida ni traspasada si no se sabe', () => assert.deepEqual(Object.keys(breve(issue('INC1'))), ['id', 'center', 'text', 'priority', 'status', 'reason', 'prio', 'sisu', 'reported', 'modified', 'resolved']));

test('es mía si la he cogido yo o soy su responsable en Remedy', () => assert.deepEqual([
  esMia(issue('INC1'), ANA, [{ issue_id: 'INC1', user_id: ANA.id }]),
  esMia(issue('INC1'), ANA, [{ issue_id: 'INC1', user_id: 'otra' }, { issue_id: 'INC2', user_id: ANA.id }]),
  esMia(issue('INC1', { assignee: 'ANA LOPEZ GARCIA' }), ANA, [{ issue_id: 'INC1', user_id: 'otra' }]),
  esMia(issue('INC1'), ANA, []),
], [true, false, true, false]));
