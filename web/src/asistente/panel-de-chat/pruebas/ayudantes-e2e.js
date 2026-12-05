import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { QUIEN_CHATEA } from '../../compartido/pruebas/constantes.js';

export const abrirSinCopilot = (t) => abrirSia(t, { usuario: QUIEN_CHATEA, entorno: (casa) => ({ PATH: casa }) });
