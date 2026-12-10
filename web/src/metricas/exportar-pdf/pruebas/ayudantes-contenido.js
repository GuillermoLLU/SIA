import { COLORES, NOMBRES } from './constantes.js';

export const contenidoDe = (claves) => ({
  vista: 'Servicio',
  periodo: '01/11/2026 – 20/11/2026',
  lados: ['Indra'],
  comparando: '',
  filtros: [],
  datos: 'Datos desde el 01/11/2026',
  frente: null,
  sujeto: 'Indra',
  arriba: '<p>arriba</p>',
  pestanas: claves.map((clave) => ({ nombre: NOMBRES[clave], html: `<section>${clave}</section>` })),
  colores: COLORES,
});
