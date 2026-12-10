const reenganchar = { fichero: '../reenganchar-chat.js', pruebas: ['./reenganchar-chat.test.js'] };

export const MUTANTES = [
  { ...reenganchar, busca: "  if (!abierto) return mandar(ws, { type: 'gone' });\n", cambia: '  if (!abierto) return;\n' },
  { ...reenganchar, busca: "abierto.meta.issue ? 'issues' : 'chat'", cambia: "'chat'" },
  { ...reenganchar, busca: "abierto.meta.issue ? 'issues' : 'chat'", cambia: "'issues'" },
  { ...reenganchar, busca: 'ws.readyState !== ws.OPEN || ', cambia: '' },
  { ...reenganchar, busca: ' || abiertos.chats.get(sessionId) !== abierto', cambia: '' },
  { ...reenganchar, busca: 'if (abierto.chat) ', cambia: '' },
  { ...reenganchar, busca: 'permiso(req, ', cambia: 'permiso(null, ' },
];
