import { ACABADO } from '../../../ui/pruebas/constantes-copilot.js';

export const PIENSA = [['assistant.reasoning_delta', { deltaContent: 'a' }]];
export const ESCRIBE = [['assistant.message_delta', { deltaContent: '**Esto' }], ['assistant.message_delta', { deltaContent: '** es' }]];
export const RESPONDE = [['assistant.message', { messageId: 'm1', content: 'Esto es todo' }], ACABADO];
export const QUIETO = { trabajando: false, dicho: '', escrito: '', pensoEn: -Infinity, preguntando: false };
