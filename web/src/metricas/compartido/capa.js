import { seguirElAvance } from './ayudantes-capa.js';

export const ponerLaCapa = ({ raiz, api }, tarjeta) => {
  const tapadas = [...raiz.children];
  raiz.scrollTop = 0;
  raiz.classList.add('mt-updating');
  for (const hijo of tapadas) hijo.inert = true;
  raiz.append(tarjeta.el);
  tarjeta.tick();
  const parar = seguirElAvance(api, tarjeta);
  return {
    parar,
    quitar: () => {
      parar();
      tarjeta.el.remove();
      for (const hijo of tapadas) hijo.inert = false;
      raiz.classList.remove('mt-updating');
    },
  };
};
