export const SIN_NOMBRE = 'El nombre del proyecto necesita de 1 a 80 caracteres.';
export const TOKEN = /^prj-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const VALIDOS = [
  ['  Nuevo  ', 'Nuevo'],
  ['A', 'A'],
  ['x'.repeat(80), 'x'.repeat(80)],
  ['😀'.repeat(80), '😀'.repeat(80)],
  [` ${'x'.repeat(80)} `, 'x'.repeat(80)],
];
export const NO_VALIDOS = [{}, { name: '' }, { name: '   ' }, { name: 'x'.repeat(81) }, { name: '😀'.repeat(81) }, { name: 5 }, { name: null }, { name: ['SGA'] }, { name: { es: 'SGA' } }, null, '"SGA"', 7];
export const PASOS = ['access_groups', 'access_grants', 'contexts'];
export const YA_EXISTE = 'Ya hay un proyecto con ese nombre.';
export const CON_SGA = { projects: [{ id: 1, name: 'SGA', description: 'Conocimiento de SGA' }] };
export const REPETIDOS = ['SGA', 'sga', '  SGA  ', 'SgA'];
export const PARECIDOS = ['SGA 2', 'SG', 'SGÁ'];

