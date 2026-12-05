import { COPIADO_MS, NO_SE_COPIA } from './constantes.js';

const devolverElTexto = (boton, texto) => {
  boton.textContent = texto;
};

export const copiar = (e, boton) => navigator.clipboard.writeText(boton.dataset.copy).then(() => {
  const texto = boton.textContent;
  boton.textContent = 'Copiado';
  setTimeout(() => devolverElTexto(boton, texto), COPIADO_MS);
}, () => e.avisar(NO_SE_COPIA));
