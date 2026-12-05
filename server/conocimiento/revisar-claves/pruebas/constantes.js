import { SOLO_LINKS } from '../../compartido/pruebas/constantes.js';

export const PEPA = { id: 'u-pepa', email: 'pepa@sia.test', active: false, views: ['links'] };
export const AJENAS = [
  { key: 'editores', name: 'Editores', owner: false, perms: SOLO_LINKS },
  { key: 'del-dueno', name: 'SIA · dueña', owner: true, perms: {} },
];
export const ROL = '77777777-7777-4777-8777-777777777777';
export const BASE_CON_SOBRANTES = { claves: [{ key: 'huerfana', name: 'SIA · borrada@sia.test', owner: false, perms: SOLO_LINKS }, ...AJENAS] };
export const GESTORA_CON_ENLACES = { views: ['people', 'links'] };
