import { subirTodos } from './ayudantes-subida.js';

export const elegir = (e) => {
  if (e.eligiendo) return;
  const selector = document.createElement('input');
  selector.type = 'file';
  selector.multiple = true;
  const acabar = () => {
    e.eligiendo = false;
    subirTodos(e, selector.files);
  };
  selector.addEventListener('change', acabar);
  selector.addEventListener('cancel', acabar);
  e.eligiendo = true;
  selector.click();
};
