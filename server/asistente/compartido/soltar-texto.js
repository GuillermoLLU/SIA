export const soltarTexto = (chat) => {
  const { tanda, texto } = chat;
  clearTimeout(tanda);
  Object.assign(chat, { tanda: null, texto: '' });
  if (texto) chat.mandar({ type: 'typing', text: texto });
};
