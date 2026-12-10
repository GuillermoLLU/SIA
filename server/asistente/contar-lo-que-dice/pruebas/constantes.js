export const CUANDO = '2026-11-12T12:00:00.000Z';
export const CONVERSACION = [
  ['user.message', { content: 'haz ls' }],
  ['tool.execution_start', { toolCallId: 'c1', toolName: 'bash', arguments: { command: 'ls' } }],
  ['tool.execution_complete', { toolCallId: 'c1', success: true, result: { content: 'a.md' } }],
  ['assistant.message', { messageId: 'm1', content: 'Hay un fichero.' }],
];
