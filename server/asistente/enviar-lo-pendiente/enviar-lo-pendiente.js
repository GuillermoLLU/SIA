export const crearEnviarLoPendiente = (enviar) => (chat) => {
  const { pendiente, plazo } = chat;
  clearTimeout(plazo);
  Object.assign(chat, { pendiente: null, plazo: null });
  if (pendiente) enviar(chat, pendiente);
};
