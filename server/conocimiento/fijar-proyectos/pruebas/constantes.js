import { createHash } from 'node:crypto';
import { RECHAZO, SOLO_LAB } from '../../compartido/pruebas/constantes.js';

export const DUENO = { version: 2, owner: true, me: { name: 'Dueña', owner: true } };
export const SIN_ADMINISTRACION = { version: 2, owner: false, me: { name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LAB } };
export const GRUPOS = [{ token: 'token-nube', name: 'Nube' }, { token: 'token-nandu', name: 'Ñandú' }, { token: 'token-alfa', name: 'Alfa' }];

export const ALFA = createHash('sha256').update('token-alfa').digest('hex');
export const NUBE = createHash('sha256').update('token-nube').digest('hex');
export const DESCONOCIDO = createHash('sha256').update('token-otro').digest('hex');
export const NO_SE_LEEN = 'No se pueden leer los proyectos de la base: revisa la clave del dueño en la instancia.';
export const YA_NO_EXISTE = 'Algún grupo ya no existe en la base: vuelve a abrirla.';
export const SIN_LEER = [
  ['la clave no abre la Administración', { estado: [200, SIN_ADMINISTRACION] }],
  ['la base no reconoce la clave', { estado: [200, { version: 2, owner: false, me: null }] }],
  ['la base no da su estado', { estado: [500, { message: 'la base no responde' }] }],
  ['la base no deja leer los proyectos', { grupos: [403, { message: RECHAZO }] }],
];
export const ALTA = { email: 'ana@sia.test', name: 'Ana', password: 'clave-de-prueba' };
