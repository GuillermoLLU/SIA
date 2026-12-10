import { desdeLaDireccion, direccionesDe, elegirBridge } from './ayudantes.js';
import { losQueResponden } from './ayudantes-sondeo.js';

export const encontrarElBridge = async (q) => desdeLaDireccion(q) || direccionesDe(elegirBridge(await losQueResponden()));
