import { ESPERA_DEL_MARCO_MS } from './constantes.js';

export const marcoCon = (html, listo) => {
  const marco = document.createElement('iframe');
  marco.addEventListener('load', () => setTimeout(() => listo(marco), ESPERA_DEL_MARCO_MS), { once: true });
  marco.srcdoc = html;
  return marco;
};
