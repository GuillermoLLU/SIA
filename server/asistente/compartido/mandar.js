export const mandar = (ws, mensaje) => {
  if (ws && ws.readyState === ws.OPEN) ws.send(JSON.stringify(mensaje));
};
