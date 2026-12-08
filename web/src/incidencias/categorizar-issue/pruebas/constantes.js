export const API_BASE = 'http://bridge.test/api';
export const HTML = '<div data-marca="mesa"><div data-wpanel="categorization"></div><div data-pick data-marca="selector-ajeno"><input type="hidden" name="cat:product:0" /></div></div>';
export const PRODUCTO = [
  ['AYS BR', 'ECOM CADENAS', 'PACKING', 'GESTION'],
  ['AYS BR', 'ECOM CADENAS', 'ORDERS', 'GESTION'],
  ['AYS BR', 'ECOM ZARA', 'PACKING', 'GESTION'],
  ['AYS PL', 'ECOM ZARA', '', ''],
];
export const OPERACIONAL = [['BUG DEL SISTEMA'], ['TECAD'], ['RARA'], ['USUARIOS']];
export const CATALOGO = { product: PRODUCTO, operational: OPERACIONAL };
export const ISSUE = { id: 'INC1', summary: '100297 Alta - Fallo', categorization: { product: ['AYS BR', 'ECOM CADENAS', 'PACKING'], productName: 'GESTION', operational: 'BUG DEL SISTEMA' } };
export const DATOS = { title: 'Fallo', base: '100297 Alta', titleMax: 86, serviceType: 'User Service Restoration', editable: true, catalog: CATALOGO };
export const VALORES = { title: 'Fallo', product: ['AYS BR', 'ECOM CADENAS', 'PACKING', 'GESTION'], operational: ['BUG DEL SISTEMA'] };
