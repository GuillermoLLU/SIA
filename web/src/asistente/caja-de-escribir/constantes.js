export const MAX_ALTO_PX = 200;
export const DOS_ESCAPES_MS = 600;
export const ESCRIBE = 'Escribe a Copilot…';
export const CONTESTA = 'Elige una opción o escribe aquí tu respuesta…';
const CLIP = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>';
const DETENER = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="6" width="12" height="12"/></svg>';
const ENVIAR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
export const TERMINADO = 'Este chat ha terminado. Empieza otro con «Nuevo chat».';
const FALTA = 'Escribe un mensaje o adjunta un fichero antes de enviar.';
export const MARCADO = `<div class="cp-files" hidden></div>
    <div class="cp-row">
      <textarea rows="1" data-marca="caja-del-chat" placeholder="${ESCRIBE}" aria-label="Mensaje para Copilot" enterkeyhint="send"></textarea>
      <button type="button" class="cp-clip" data-marca="adjuntar" aria-label="Adjuntar imagen o archivo" title="Adjuntar imagen o archivo (también pegando o arrastrando)">${CLIP}</button>
      <button type="button" class="cp-stop" data-marca="detener" aria-label="Detener" title="Detener" hidden>${DETENER}</button>
      <button type="submit" class="cp-send" data-marca="enviar" aria-label="Enviar" title="Enviar (Enter)">${ENVIAR}</button>
    </div>
    <p class="cp-problema" data-marca="problema-de-la-caja" hidden>${FALTA}</p>`;
