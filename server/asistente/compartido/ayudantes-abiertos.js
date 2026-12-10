const fichaDe = ({ id, meta, ws }) => ({ id, ...meta, attached: Boolean(ws) });

export const listaDe = (chats) => [...chats.values()].map(fichaDe);
