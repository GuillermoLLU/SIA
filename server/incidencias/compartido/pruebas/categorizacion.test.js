import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bugBloqueado, catalogoDeLaIssue, catalogoPara, conNombreSimulado, problemaDelBug, esPeticion, filasDelCatalogo, maxDelTitulo, nivelesQueFaltan, partirElResumen, resumenCon } from '../ayudantes-categorizacion.js';
import { faltaParaResolver } from '../categorizacion.js';
import { CAMPOS_DE_PRODUCTO, MAX_RESUMEN } from '../constantes-categorizacion.js';
import { catalogosDeRemedy } from '../remedy.js';
import { issue, remedyFalso } from './ayudantes.js';
import { CATALOGO, ENTRADAS_DE_PRODUCTO, PRODUCTO, RESUMEN } from './constantes.js';

const ETIQUETAS = ['n1', 'n2', 'n3', 'nombre'];

test('el título es lo que va tras el primer « - »; sin él, todo es base', () => {
  assert.deepEqual([partirElResumen(`${RESUMEN} - Fallo botón escáner - PDA`), partirElResumen(` ${RESUMEN} `), partirElResumen(undefined), partirElResumen(`${RESUMEN}  -  Fallo `)], [
    { base: RESUMEN, title: 'Fallo botón escáner - PDA' }, { base: RESUMEN, title: '' }, { base: '', title: '' }, { base: RESUMEN, title: 'Fallo' },
  ]);
});

test('el resumen con su título, o solo la base; y lo que cabe de título tras la base, nunca menos de nada', () => {
  assert.deepEqual([resumenCon(RESUMEN, 'Fallo'), resumenCon(RESUMEN, ''), maxDelTitulo(RESUMEN), maxDelTitulo('x'.repeat(MAX_RESUMEN))], [`${RESUMEN} - Fallo`, RESUMEN, MAX_RESUMEN - RESUMEN.length - 3, 0]);
});

test('las entradas de un catálogo de Remedy, como filas con vacío en lo que no hay', () => {
  assert.deepEqual(filasDelCatalogo([{ 'Product Categorization Tier 1': ' AYS BR ', 'Product Name': null }], CAMPOS_DE_PRODUCTO), [['AYS BR', '', '', '']]);
});

test('lo que falta: todo nivel con opciones sin elegir o con algo que no está; uno sin opciones, vacío', () => {
  assert.deepEqual([
    nivelesQueFaltan(PRODUCTO, ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], ETIQUETAS),
    nivelesQueFaltan(PRODUCTO, ['AYS PL', 'ECOM ZARA', '', ''], ETIQUETAS),
    nivelesQueFaltan(PRODUCTO, ['AYS BR', 'ECOM CADENAS', '', ''], ETIQUETAS),
    nivelesQueFaltan(PRODUCTO, ['AYS BR', 'INVENTADO', '', ''], ETIQUETAS),
    nivelesQueFaltan(PRODUCTO, ['AYS PL', 'ECOM ZARA', 'X', ''], ETIQUETAS),
    nivelesQueFaltan(PRODUCTO, ['AYS BR', 'ECOM ZARA', 'PACKING', ''], ETIQUETAS),
    nivelesQueFaltan([], [''], ['op']),
    nivelesQueFaltan([['A']], [''], ['op']),
  ], [[], [], ['n3', 'nombre'], ['n2', 'n3', 'nombre'], ['n3'], [], [], ['op']]);
});

test('una petición de servicio es la de su tipo, con o sin espacios; lo demás, o sin tipo, no', () => {
  assert.deepEqual(['User Service Request', ' User Service Request ', 'User Service Restoration', '', undefined].map(esPeticion), [true, true, false, false, false]);
});

test('el nombre de producto simulado: cada producto con GESTION detrás de lo que trae, una vez y sin repetir lo que ya está', () => {
  const filas = [...PRODUCTO, ['AYS BR', 'ECOM ZARA', 'PACKING', 'GESTION'], ['AYS BR', 'ECOM CADENAS', 'PACKING', 'OTRO'], ['', '', '', 'X']];
  assert.deepEqual(conNombreSimulado(filas), [...filas,
    ['AYS BR', 'ECOM CADENAS', 'PACKING', 'GESTION'], ['AYS BR', 'ECOM CADENAS', 'ORDERS', 'GESTION'], ['AYS PL', 'ECOM ZARA', '', 'GESTION']]);
});

test('el catálogo de un ticket de incidencia, sin las operacionales de petición; el de una petición de servicio, solo esas', () => {
  const operacionales = (tipo) => catalogoPara(CATALOGO, tipo).operational.map(([categoria]) => categoria);
  assert.deepEqual([operacionales('User Service Restoration'), operacionales(''), operacionales('User Service Request')], [['DATOS MAESTROS'], ['DATOS MAESTROS'], ['USUARIOS', 'TAREA PROGRAMADA']]);
  assert.deepEqual(catalogoPara(CATALOGO, '').product, conNombreSimulado(PRODUCTO));
  assert.deepEqual(catalogoPara(CATALOGO, '', { bug: true }).operational, [['BUG DEL SISTEMA']], 'un bug escalado, solo ella');
});

const BUG = { categorization: { operational: 'BUG DEL SISTEMA' }, tags: 'PRIO;ITD', vendorTicket: 'ERA-1' };

test('bug escalado: BUG DEL SISTEMA con la etiqueta ITD y su ticket en el número de proveedor; sin cualquiera de ellos, no', () => {
  assert.equal(bugBloqueado(BUG), true);
  assert.deepEqual([
    bugBloqueado({ ...BUG, tags: 'PRIO' }), bugBloqueado({ ...BUG, vendorTicket: ' ' }), bugBloqueado({ ...BUG, vendorTicket: undefined }),
    bugBloqueado({ ...BUG, categorization: { operational: 'DATOS MAESTROS' } }), bugBloqueado({ ...BUG, categorization: undefined }), bugBloqueado(undefined),
  ], [false, false, false, false, false, false]);
  assert.deepEqual(catalogoDeLaIssue(CATALOGO, { ...BUG, serviceType: '' }).operational, [['BUG DEL SISTEMA']]);
  assert.deepEqual(catalogoDeLaIssue(CATALOGO, { ...BUG, tags: '', serviceType: '' }).operational, [['DATOS MAESTROS']]);
});

test('BUG DEL SISTEMA no se elige a mano; ya puesta por SIA, no se cambia', () => {
  assert.equal(problemaDelBug({ ...BUG, tags: '' }, 'BUG DEL SISTEMA'), 'BUG DEL SISTEMA no se elige a mano: la pone SIA al escalar a un N3 o al unirla a un escalado de un N3 (con la etiqueta ITD).');
  assert.equal(problemaDelBug({ ...BUG, tags: '' }, 'DATOS MAESTROS'), null);
  assert.equal(problemaDelBug(BUG, 'DATOS MAESTROS'), 'Es un bug escalado (BUG DEL SISTEMA): su categoría operacional no se cambia a mano.');
  assert.equal(problemaDelBug(BUG, 'BUG DEL SISTEMA'), null);
});

const conCatalogo = (catalogo) => async () => catalogo;
const completa = { summary: `${RESUMEN} - Fallo`, categorization: { product: ['AYS BR', 'ECOM CADENAS', 'PACKING'], productName: '453-GESTIÓN', operational: 'DATOS MAESTROS' } };

test('para resolver: completa, con título, no le falta nada', async () => {
  assert.deepEqual(await faltaParaResolver(conCatalogo(CATALOGO), issue('INC1', completa)), []);
});

test('para resolver: le falta el título y lo que no está cubierto, con las operacionales de su tipo de ticket', async () => {
  assert.deepEqual(await faltaParaResolver(conCatalogo(CATALOGO), issue('INC1', { summary: RESUMEN, categorization: { ...completa.categorization, product: ['AYS BR', 'ECOM CADENAS', ''] } })), ['Título', 'Producto · nivel 3', 'Nombre de producto']);
  assert.deepEqual(await faltaParaResolver(conCatalogo(CATALOGO), issue('INC1', { ...completa, serviceType: 'User Service Request' })), ['Categoría operacional']);
  assert.deepEqual(await faltaParaResolver(conCatalogo(CATALOGO), issue('INC1', { summary: completa.summary })), ['Producto · nivel 1', 'Producto · nivel 2', 'Producto · nivel 3', 'Nombre de producto', 'Categoría operacional']);
});

test('para resolver, sin el catálogo de Remedy (sin conexión o sin poder leerlo): solo el título', async () => {
  const sinCategorizar = issue('INC1', { summary: RESUMEN });
  assert.deepEqual([await faltaParaResolver(conCatalogo(null), sinCategorizar), await faltaParaResolver(() => Promise.reject(new Error('no')), sinCategorizar), await faltaParaResolver(conCatalogo(null), issue('INC1', { summary: completa.summary }))], [['Título'], ['Título'], []]);
});

test('los catálogos de Remedy se leen una vez por hora y conexión; sin conexión, ninguno', async () => {
  const conexion = { clave: 'http://remedy · ana' };
  const remedy = remedyFalso({ 'PCT:Product Catalog': ENTRADAS_DE_PRODUCTO, 'CFG:Operational Catalog': [{ 'Categorization Tier 3': ' TEC ', 'Categorization Tier 1': 'x' }] }, conexion);
  let reloj = 0;
  const catalogos = catalogosDeRemedy(remedy, () => reloj);
  const leido = await catalogos();
  reloj = 60 * 60_000 - 1;
  await catalogos();
  const antesDeLaHora = remedy.consultas.length;
  reloj = 60 * 60_000;
  await catalogos();
  conexion.clave = 'http://remedy · luis';
  await catalogos();
  const conOtra = remedy.consultas.length;
  conexion.clave = null;
  assert.deepEqual([leido, antesDeLaHora, conOtra, await catalogos(), remedy.consultas.slice(0, 2)], [
    { product: [['AYS BR', 'ECOM CADENAS', 'PACKING', '']], operational: [['TEC']] }, 2, 6, null, [['PCT:Product Catalog', undefined], ['CFG:Operational Catalog', undefined]],
  ]);
});
