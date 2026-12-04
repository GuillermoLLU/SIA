import { ACABADO } from '../../compartido/pruebas/constantes.js';

export const LARGO = [['assistant.message', { messageId: 'm1', content: Array.from({ length: 80 }, (_, i) => `Línea ${i}`).join('\n\n') }], ACABADO];
