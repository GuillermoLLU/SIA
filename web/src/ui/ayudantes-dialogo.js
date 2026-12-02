import { PAUSA_ENTRE_DIALOGOS_MS } from './constantes-dialogo.js';

export const taparDuranteLaPausa = (overlay, onEscape) => {
  const caja = overlay.firstElementChild;
  const soltarEscape = onEscape(() => {});
  caja.hidden = true;
  overlay.hidden = false;
  return new Promise((listo) => {
    setTimeout(() => {
      soltarEscape();
      caja.hidden = false;
      listo();
    }, PAUSA_ENTRE_DIALOGOS_MS);
  });
};

const campoDe = (body, { placeholder }) => {
  const campo = document.createElement('input');
  campo.className = 'settings-input';
  campo.placeholder = placeholder;
  campo.spellcheck = false;
  body.appendChild(campo);
  return campo;
};

const boton = (clase, texto, alPulsar) => {
  const elemento = document.createElement('button');
  elemento.className = clase;
  elemento.textContent = texto;
  elemento.addEventListener('click', alPulsar);
  return elemento;
};

export const abrirDialogo = (overlay, onEscape, { title, bodyHTML, input = null, okLabel = 'Aceptar', cancelLabel = 'Cancelar', alertOnly = false, centered = false }) => {
  const body = overlay.querySelector('#dialog-body');
  overlay.querySelector('#dialog-title').textContent = title;
  body.innerHTML = bodyHTML;
  overlay.classList.toggle('centered', centered);
  const campo = input && campoDe(body, input);
  return new Promise((resolve) => {
    const cerrar = (valor) => {
      overlay.hidden = true;
      dejarDeEscucharEscape();
      overlay.removeEventListener('keydown', alTeclear);
      resolve(valor);
    };
    const cancelar = () => cerrar(campo ? null : false);
    const aceptar = () => cerrar(campo ? campo.value.trim() : true);
    const alTeclear = (evento) => {
      if (evento.key !== 'Enter') return;
      evento.preventDefault();
      evento.stopPropagation();
      aceptar();
    };
    const dejarDeEscucharEscape = onEscape(cancelar);
    overlay.addEventListener('keydown', alTeclear);
    const ok = boton('lab-btn primary', okLabel, aceptar);
    overlay.querySelector('#dialog-actions').replaceChildren(...(alertOnly ? [] : [boton('lab-btn', cancelLabel, cancelar)]), ok);
    overlay.hidden = false;
    (body.querySelector('input') ?? ok).focus();
  });
};
