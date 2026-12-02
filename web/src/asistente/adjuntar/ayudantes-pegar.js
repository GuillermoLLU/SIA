import { subirTodos } from './ayudantes-subida.js';

export const alPegar = (e, panel, evento) => {
  const { files } = evento.clipboardData;
  if (!files.length || !panel.getClientRects().length || !e.destino()) return;
  evento.preventDefault();
  subirTodos(e, files);
};
