import { ponerTexto } from './ayudantes-editor.js';

export const sincronizarRestaurar = (f) => {
  const marca = f.querySelector('[data-restore-note]');
  if (!marca) return;
  const cambiada = f.elements.note.value !== marca.dataset.original;
  marca.classList.toggle('changed', cambiada);
  marca.disabled = !cambiada;
};

export const restaurarNota = (f) => {
  const editor = f.querySelector('[data-ed="note"]');
  ponerTexto(editor, f.querySelector('[data-restore-note]').dataset.original);
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  editor.focus();
};
