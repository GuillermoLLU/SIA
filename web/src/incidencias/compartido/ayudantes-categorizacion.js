import { CATEGORIAS_OPERACIONALES, RETIRADAS } from './constantes-categorizacion.js';

// Mayúsculas, sin tildes ni «DE» sueltos: «Integración sistemas» es INTEGRACION DE SISTEMAS
const claveDe = (valor) => String(valor).normalize('NFD').replaceAll(/[̀-ͯ]/g, '').toUpperCase().replaceAll(/\bDE\b/g, ' ').replaceAll(/\s+/g, ' ').trim();

const POR_CLAVE = new Map(CATEGORIAS_OPERACIONALES.flatMap(({ tipo, categorias }) => Object.entries(categorias)
  .map(([nombre, pista]) => [claveDe(nombre), { tipo, pista, retirada: RETIRADAS.has(nombre) }])));

// Lo que significa una categoría operacional → { tipo, pista, retirada }, o null si no se conoce
export const significadoDe = (valor) => POR_CLAVE.get(claveDe(valor)) ?? null;
