import { revelar, revelarLaMesa, seguirElRaton } from './ayudantes-fases.js';

export const arrancar = () => {
  document.body.classList.add('booting');
  seguirElRaton();
  return { revelar, revelarLaMesa };
};
