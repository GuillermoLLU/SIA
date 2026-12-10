export const crearCerrarChat = (abiertos) => (conexion, { sessionId }) => {
  const abierto = conexion.abierto ?? abiertos.chats.get(sessionId);
  if (!abierto) return;
  abiertos.chats.delete(abierto.id);
  abierto.corte.abort();
  abiertos.contarLista();
};
