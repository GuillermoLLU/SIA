import { esc } from '../../ui/html.js';
import { saludoA } from './ayudantes-reglas.js';

export const portadaHtml = (nombre) => `<div class="ai-hero">
    <div class="ai-hero-bg" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="ai-hero-box">
      <h1 class="ai-hero-hi" data-marca="saludo">${esc(saludoA(nombre))}</h1>
      <form class="ai-ask" novalidate>
        <textarea name="ask" data-marca="preguntar" rows="1" placeholder="¿En qué te puedo ayudar hoy?" aria-label="Tu pregunta"></textarea>
      </form>
      <div class="ai-wait" data-marca="iniciando-agente" hidden><i class="ai-wait-spin"></i><span>Iniciando agente…</span></div>
      <p class="ai-hero-err" data-marca="problema-de-la-portada" hidden></p>
    </div></div>`;
