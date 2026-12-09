import { randomUUID } from 'node:crypto';

export const TOKEN_ANTIGUO = randomUUID();
export const SESIONES = [{ hash: 'a', userId: 'u1' }, { hash: 'b', userId: 'u1', refreshToken: randomUUID(), expires: 1 }];
export const ANTIGUA = { users: [{ id: 'u1' }], github: { token: TOKEN_ANTIGUO }, sessions: SESIONES, jira: { baseUrl: 'https://jira.test' } };
export const MIGRADA = { github: { keys: [{ id: 'gh1', name: 'Principal', token: TOKEN_ANTIGUO }], activeId: 'gh1' }, sessions: SESIONES, jira: { baseUrl: 'https://jira.test' } };
export const AVISO = '[sia] config personal puesta al día';
export const NO_OBJETOS = ['null', '[]', '[{"users":1}]', '"x"', '5', 'true', '{roto'];
