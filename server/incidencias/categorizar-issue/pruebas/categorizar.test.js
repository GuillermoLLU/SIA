import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { CATALOGO, QUIEN, RESUMEN } from '../../compartido/pruebas/constantes.js';
import { categorizarIssue } from '../ayudantes-categorizar.js';

const BIEN = { title: 'Fallo', product: ['AYS BR', 'ECOM CADENAS', 'PACKING', 'GESTION'], operational: ['USUARIOS'] };

const piezas = ({ catalogo = CATALOGO, serviceType = 'User Service Request', assignee = 'Ana López', ...mas } = {}) => {
  const escritas = [];
  const llamadas = [];
  const issues = { INC1: issue('INC1', { summary: RESUMEN, serviceType, assignee, ...mas }) };
  return {
    escritas, llamadas,
    piezas: {
      foto: { buscar: (id) => issues[id] ?? null },
      platform: { rpc: async (jwt, funcion) => { llamadas.push([jwt, funcion]); return []; } },
      catalogos: async () => catalogo,
      enRemedy: { cambiar: async (id, valores) => { escritas.push([id, valores]); return true; } },
    },
  };
};

test('guarda en Remedy lo comprobado contra el catálogo de su tipo de ticket, con el nombre de producto simulado', async () => {
  const { piezas: p, escritas, llamadas } = piezas();
  await categorizarIssue(p, QUIEN, 'INC1', BIEN);
  assert.deepEqual([escritas, llamadas], [[['INC1', { Description: `${RESUMEN} - Fallo`, 'Product Categorization Tier 1': 'AYS BR', 'Product Categorization Tier 2': 'ECOM CADENAS', 'Product Categorization Tier 3': 'PACKING', 'Product Name': 'GESTION', 'Categorization Tier 3': 'USUARIOS' }]], [['jwt-de-ana', 'platform_issue_claims']]]);
});

const INCIDENCIA = { ...BIEN, operational: ['DATOS MAESTROS'] };
const BUG = { serviceType: 'User Service Restoration', tags: 'ITD', vendorTicket: 'ERA-1', categorization: { operational: 'BUG DEL SISTEMA' } };

test('BUG DEL SISTEMA no se elige a mano; en un bug escalado, la operacional no se cambia, pero lo demás sí', async () => {
  const aMano = piezas({ serviceType: 'User Service Restoration' });
  await assert.rejects(categorizarIssue(aMano.piezas, QUIEN, 'INC1', { ...BIEN, operational: ['BUG DEL SISTEMA'] }), { status: 400, message: 'BUG DEL SISTEMA no se elige a mano: la pone SIA al escalar a un N3 o al unirla a un escalado de un N3 (con la etiqueta ITD).' });
  const bug = piezas(BUG);
  await assert.rejects(categorizarIssue(bug.piezas, QUIEN, 'INC1', INCIDENCIA), { status: 400, message: 'Es un bug escalado (BUG DEL SISTEMA): su categoría operacional no se cambia a mano.' });
  await categorizarIssue(bug.piezas, QUIEN, 'INC1', { ...BIEN, operational: ['BUG DEL SISTEMA'] });
  assert.deepEqual([aMano.escritas, bug.escritas.map(([, valores]) => valores['Categorization Tier 3'])], [[], ['BUG DEL SISTEMA']]);
});

test('una operacional de petición en un ticket de incidencia no vale', async () => {
  const { piezas: p, escritas } = piezas({ serviceType: 'User Service Restoration' });
  await assert.rejects(categorizarIssue(p, QUIEN, 'INC1', BIEN), { status: 400, message: 'Falta por cubrir: Categoría operacional.' });
  assert.deepEqual(escritas, []);
});

test('lo que no es una categorización, antes de nada; la de otra persona o sin Remedy, no se guarda', async () => {
  const otra = piezas({ assignee: 'Luis Pérez' });
  const sinRemedy = piezas({ catalogo: null });
  await assert.rejects(categorizarIssue(otra.piezas, QUIEN, 'INC1', {}), { status: 400, message: 'La categorización no es válida.' });
  await assert.rejects(categorizarIssue(otra.piezas, QUIEN, 'INC1', BIEN), { status: 403, message: 'Solo puedes categorizar tus incidencias.' });
  await assert.rejects(categorizarIssue(sinRemedy.piezas, QUIEN, 'INC1', BIEN), { status: 409, message: 'La categorización se guarda en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.' });
  await assert.rejects(categorizarIssue(sinRemedy.piezas, QUIEN, 'INC9', BIEN), { status: 404, message: 'Esa incidencia ya no está en la foto.' });
  assert.deepEqual([otra.llamadas.length, otra.escritas, sinRemedy.escritas], [1, [], []]);
});
