import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGO, RESUMEN } from '../../compartido/pruebas/constantes.js';
import { categorizacionLimpia, valoresDeRemedy } from '../ayudantes.js';

const rechazo = (mensaje) => (error) => error.status === 400 && error.message === mensaje;

test('lo que llega, recortado; lo que falta, vacío', () => {
  assert.deepEqual(categorizacionLimpia({ title: ' Fallo ', product: [' AYS BR ', 'a', 'b', null], operational: [' c '] }), { title: 'Fallo', product: ['AYS BR', 'a', 'b', ''], operational: ['c'] });
  assert.deepEqual(categorizacionLimpia({ product: [1, '', '', ''], operational: [undefined] }), { title: '', product: ['1', '', '', ''], operational: [''] });
});

for (const malo of [null, [], 'x', {}, { product: ['a'], operational: [''] }, { product: ['', '', '', ''], operational: ['', ''] }, { product: ['', '', '', ''], operational: 'x' }, { product: 'abcd', operational: [''] }]) {
  test(`${JSON.stringify(malo)} no es una categorización`, () => assert.throws(() => categorizacionLimpia(malo), rechazo('La categorización no es válida.')));
}

test('todo cubierto: los valores de Remedy, con el título tras la base del resumen y null en lo vacío', () => {
  assert.deepEqual(valoresDeRemedy({ title: 'Fallo PDA', product: ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], operational: ['DATOS MAESTROS'] }, CATALOGO, `${RESUMEN} - Título viejo`), {
    Description: `${RESUMEN} - Fallo PDA`,
    'Product Categorization Tier 1': 'AYS BR', 'Product Categorization Tier 2': 'ECOM CADENAS', 'Product Categorization Tier 3': 'PACKING', 'Product Name': '453-GESTIÓN',
    'Categorization Tier 3': 'DATOS MAESTROS',
  });
  assert.deepEqual(valoresDeRemedy({ title: '', product: ['AYS PL', 'ECOM ZARA', '', ''], operational: ['BUG DEL SISTEMA'] }, CATALOGO, `${RESUMEN} - viejo`), {
    Description: RESUMEN, 'Product Categorization Tier 1': 'AYS PL', 'Product Categorization Tier 2': 'ECOM ZARA', 'Product Categorization Tier 3': null, 'Product Name': null, 'Categorization Tier 3': 'BUG DEL SISTEMA',
  });
});

test('lo que falta por cubrir se rechaza diciéndolo todo', () => {
  assert.throws(() => valoresDeRemedy({ title: '', product: ['AYS BR', '', '', ''], operational: [''] }, CATALOGO, RESUMEN),
    rechazo('Falta por cubrir: Producto · nivel 2, Producto · nivel 3, Nombre de producto, Categoría operacional.'));
  assert.throws(() => valoresDeRemedy({ title: '', product: ['AYS PL', 'ECOM ZARA', '', ''], operational: [''] }, CATALOGO, RESUMEN), rechazo('Falta por cubrir: Categoría operacional.'));
});

test('el título que no cabe tras la base se rechaza; el que cabe justo, no', () => {
  const cabe = 100 - RESUMEN.length - 3;
  const campos = (title) => ({ title, product: ['AYS PL', 'ECOM ZARA', '', ''], operational: ['TEC'] });
  const catalogo = { ...CATALOGO, operational: [['TEC']] };
  assert.throws(() => valoresDeRemedy(campos('x'.repeat(cabe + 1)), catalogo, RESUMEN), rechazo(`El título no cabe: como mucho ${cabe} caracteres.`));
  assert.equal(valoresDeRemedy(campos('x'.repeat(cabe)), catalogo, RESUMEN).Description.length, 100);
});
