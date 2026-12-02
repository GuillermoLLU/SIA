import { createHash } from 'node:crypto';
import { RECHAZO, SOLO_LAB } from '../../compartido/pruebas/constantes.js';

export const DUENO = { version: 2, owner: true, me: { name: 'Dueña', owner: true } };
export const SIN_ADMINISTRACION = { version: 2, owner: false, me: { name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LAB } };
export const GRUPOS = [{ token: 'token-nube', name: 'Nube' }, { token: 'token-nandu', name: 'Ñandú' }, { token: 'token-alfa', name: 'Alfa' }];

export const PROYECTOS = [['token-alfa', 'Alfa'], ['token-nube', 'Nube'], ['token-nandu', 'Ñandú']].map(([token, name]) => ({ id: createHash('sha256').update(token).digest('hex'), name }));
export const NO_SE_LEEN = 'No se pudieron leer sus proyectos: revisa la clave del dueño en la instancia.';
export const SIN_LEER = [
  ['la clave no abre la Administración', { estado: [200, SIN_ADMINISTRACION] }],
  ['la base no reconoce la clave', { estado: [200, { version: 2, owner: false, me: null }] }],
  ['la base no da su estado', { estado: [500, { message: 'la base no responde' }] }],
  ['la base no deja leer los proyectos', { grupos: [403, { message: RECHAZO }] }],
];
