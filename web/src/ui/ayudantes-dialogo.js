import { PAUSA_ENTRE_DIALOGOS_MS } from './constantes-dialogo.js';

export const reposar = () => new Promise((listo) => { setTimeout(listo, PAUSA_ENTRE_DIALOGOS_MS); });

export const taparHasta = async (overlay, onEscape, fin) => {
  const caja = overlay.firstElementChild;
  const soltarEscape = onEscape(() => {});
  caja.hidden = true;
  overlay.hidden = false;
  await fin;
  soltarEscape();
  caja.hidden = false;
};

const campoDe = (body, { placeholder }) => {
  const campo = document.createElement('input');
  campo.className = 'settings-input';
  campo.placeholder = placeholder;
  campo.spellcheck = false;
  campo.dataset.marca = 'respuesta';
  body.appendChild(campo);
  return campo;
};

const boton = (marca, clase, texto, alPulsar) => {
  const elemento = document.createElement('button');
  elemento.dataset.marca = marca;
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
      if (!evento.repeat) aceptar();
    };
    const dejarDeEscucharEscape = onEscape(cancelar);
    overlay.addEventListener('keydown', alTeclear);
    const ok = boton('aceptar', 'lab-btn primary', okLabel, aceptar);
    overlay.querySelector('#dialog-actions').replaceChildren(...(alertOnly ? [] : [boton('cancelar', 'lab-btn', cancelLabel, cancelar)]), ok);
    overlay.hidden = false;
    (body.querySelector('input') ?? ok).focus();
  });
};
