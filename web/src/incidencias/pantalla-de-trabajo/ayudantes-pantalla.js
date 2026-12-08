import { avisarAlEnsenar } from './ayudantes-aviso.js';
import { ampliarElChat, devolverElChat } from './ayudantes-chat.js';
import { entrar } from './ayudantes-entrada.js';
import { ensenarPestana } from './ayudantes-pestanas.js';
import { pestanaAlAbrir } from './ayudantes-reglas.js';
import { pantallaHtml } from './ayudantes-vista.js';
import { AMPLIADO, PAGINA } from './constantes.js';

export const abrir = (p, partes) => {
  p.estado.pestana = pestanaAlAbrir(p.estado, partes.issue.id);
  p.estado.abierta = partes.issue.id;
  p.raiz.innerHTML = pantallaHtml({ ...partes, pestana: p.estado.pestana });
  entrar(p.raiz);
  avisarAlEnsenar(p, p.estado.pestana);
};

export const alPulsarPestana = (p, e) => {
  const boton = e.target.closest('[data-wtab]');
  if (boton) ensenarPestana(p, boton.dataset.wtab);
};

export const alPulsarAmpliar = (p, e) => {
  if (!e.target.closest('[data-chat-expand]') || e.detail > 1) return;
  const pagina = p.raiz.querySelector(PAGINA);
  if (pagina.classList.contains(AMPLIADO)) devolverElChat(pagina);
  else ampliarElChat(pagina);
};

export const alPulsarVolver = (p, e) => {
  if (e.target.closest('[data-back]')) p.alVolver();
};
