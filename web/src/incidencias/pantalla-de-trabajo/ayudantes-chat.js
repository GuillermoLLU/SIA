import { AMPLIADO, AMPLIAR, BOTON_DE_AMPLIAR, DATOS, DEVOLVER } from './constantes.js';

export const ampliarElChat = (pagina) => {
  const datos = pagina.querySelector(DATOS);
  datos.style.maxHeight = `${datos.offsetHeight}px`;
  requestAnimationFrame(() => { datos.style.maxHeight = '0px'; });
  pagina.classList.add(AMPLIADO);
  const boton = pagina.querySelector(BOTON_DE_AMPLIAR);
  boton.title = DEVOLVER;
  boton.setAttribute('aria-label', DEVOLVER);
};

export const devolverElChat = (pagina) => {
  const datos = pagina.querySelector(DATOS);
  datos.style.maxHeight = `${datos.scrollHeight}px`;
  datos.addEventListener('transitionend', function alAcabar(e) {
    if (e.propertyName !== 'max-height') return;
    datos.style.maxHeight = '';
    datos.removeEventListener('transitionend', alAcabar);
  });
  pagina.classList.remove(AMPLIADO);
  const boton = pagina.querySelector(BOTON_DE_AMPLIAR);
  boton.title = AMPLIAR;
  boton.setAttribute('aria-label', AMPLIAR);
};
