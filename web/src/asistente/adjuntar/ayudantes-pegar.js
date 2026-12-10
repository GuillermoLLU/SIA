import { subirTodos } from './ayudantes-subida.js';

export const alPegar = (e, panel, evento) => {
  const { files } = evento.clipboardData;
  const chat = e.destino();
  if (!files.length || !panel.getClientRects().length || !chat) return;
  evento.preventDefault();
  subirTodos(e, chat, files);
};
