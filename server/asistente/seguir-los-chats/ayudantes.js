export const cuandoListo = async (abierto, accion) => {
  const chat = await abierto.listo;
  if (chat) accion(chat);
};
