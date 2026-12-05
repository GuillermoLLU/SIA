import { subirTodos } from './ayudantes-subida.js';
import { SIN_CHAT } from './constantes.js';

const pedirFicheros = (e, chat) => {
  const selector = document.createElement('input');
  selector.type = 'file';
  selector.multiple = true;
  const acabar = () => {
    e.eligiendo = false;
    subirTodos(e, chat, selector.files);
  };
  selector.addEventListener('change', acabar);
  selector.addEventListener('cancel', acabar);
  e.eligiendo = true;
  selector.click();
};

export const elegir = (e) => {
  if (e.eligiendo) return;
  const chat = e.destino();
  if (chat) pedirFicheros(e, chat);
  else e.dialogos.alert(...SIN_CHAT);
};
