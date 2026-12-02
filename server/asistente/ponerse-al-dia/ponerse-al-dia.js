export const ponerseAlDia = (chat, mandar) => {
  mandar({ type: 'transcript', reset: true, items: chat.piezas });
  for (const pregunta of chat.preguntas.values()) mandar(pregunta);
};
