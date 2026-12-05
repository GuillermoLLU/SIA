import { onEscape } from '../../ui/dialog.js';

export const abrirVentana = (html) => {
  const fondo = document.createElement('div');
  fondo.className = 'mt-modal-back';
  fondo.innerHTML = html;
  document.body.append(fondo);
  const quitarEscape = onEscape(() => cerrar());
  const cerrar = () => {
    quitarEscape();
    fondo.remove();
  };
  fondo.addEventListener('mousedown', (evento) => { if (evento.target === fondo && evento.detail < 2) cerrar(); });
  fondo.addEventListener('click', (evento) => { if (evento.target.closest('[data-close]')) cerrar(); });
  fondo.querySelector('.mt-modal').focus();
  return { fondo, cerrar };
};
