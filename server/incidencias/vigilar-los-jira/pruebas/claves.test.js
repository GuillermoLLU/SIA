import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { clavesPendientes } from '../ayudantes.js';

test('los Jira que hay que mirar: de las pendientes, sin repetir', () => assert.deepEqual(clavesPendientes([issue('INC1', { status: 'PENDING', vendorTicket: 'TEC: SGAEWMSAP-7037' }), issue('INC2', { status: 'PENDING', vendorTicket: 'SGAEWMSAP-7037' }), issue('INC3', { status: 'PENDING', vendorTicket: 'llamado' }), issue('INC4', { status: 'IN_PROGRESS', vendorTicket: 'SISUPAC-1' }), issue('INC5', { status: 'PENDING', vendorTicket: 'SISUPAC-2' })]), ['SGAEWMSAP-7037', 'SISUPAC-2']));
