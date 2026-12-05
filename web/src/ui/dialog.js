import { abrirDialogo, reposar, taparHasta } from './ayudantes-dialogo.js';
import { enFila } from './en-fila.js';

const stack = [];
let listening = false;
const onKey = (e) => {
  if (e.key !== 'Escape' || !stack.length) return;
  e.preventDefault();
  e.stopPropagation();
  stack.at(-1)();
};
// Lo que acaba de abrirse registra su cierre. Devuelve cómo darse de baja (al
// cerrarse por otro camino). El listener se pone la primera vez que hace falta.
export const onEscape = (close) => {
  if (!listening) { document.addEventListener('keydown', onKey, true); listening = true; }
  stack.push(close);
  return () => { const i = stack.lastIndexOf(close); if (i >= 0) stack.splice(i, 1); };
};

export const createDialogs = (overlay) => {
  const open = enFila((opciones) => abrirDialogo(overlay, onEscape, opciones), { reposar, tapar: (fin) => taparHasta(overlay, onEscape, fin) });
  return {
    open,
    prompt: (text, placeholder, bodyHTML = '') => open({ title: text, bodyHTML, input: { placeholder } }),
    confirm: (text, bodyHTML = '', okLabel = 'Confirmar') => open({ title: text, bodyHTML, okLabel }),
    alert: (text, bodyHTML = '') => open({ title: text, bodyHTML, alertOnly: true, okLabel: 'Entendido' }),
  };
};
