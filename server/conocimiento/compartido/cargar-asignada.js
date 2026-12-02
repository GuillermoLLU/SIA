import { baseDeLasFilas } from './ayudantes-asignada.js';

export const cargarAsignada = async (platform, baseAsignada, jwt) => baseAsignada.cambiarA(baseDeLasFilas(await platform.rpc(jwt, 'platform_my_knowledge')));
