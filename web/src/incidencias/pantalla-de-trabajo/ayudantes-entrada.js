import { ENTRANDO, DURA_LA_ENTRADA_MS, PAGINA } from './constantes.js';

export const entrar = (raiz) => {
  const pagina = raiz.querySelector(PAGINA);
  pagina.classList.add(ENTRANDO);
  setTimeout(() => pagina.classList.remove(ENTRANDO), DURA_LA_ENTRADA_MS);
};
