import { prefersReducedMotion } from '../../ui/dom.js';
import { BIENVENIDA_MS } from './constantes.js';

const subirFirma = (corp) => {
  const caja = corp.getBoundingClientRect();
  const dy = Math.round(window.innerHeight / 2 - 22 - (caja.top + caja.height / 2));
  corp.getAnimations().forEach((animacion) => animacion.finish());
  corp.animate(
    [{ transform: 'translate(-50%, 0) scale(1)' }, { transform: `translate(-50%, ${dy}px) scale(1.7)` }],
    { duration: BIENVENIDA_MS.subida, delay: BIENVENIDA_MS.fuera / 2, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' },
  );
};

const saludo = (usuario) => {
  const texto = document.createElement('p');
  texto.className = 'lock-welcome';
  const nombre = document.createElement('b');
  nombre.textContent = usuario.name || '';
  texto.append('Te damos la bienvenida, ', nombre);
  return texto;
};

const mostrarSaludo = (el, usuario) => {
  const texto = saludo(usuario);
  el.append(texto);
  texto.animate(
    [{ opacity: 0, transform: 'translate(-50%, 8px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'translate(-50%, 0)', filter: 'blur(0)' }],
    { duration: BIENVENIDA_MS.texto, delay: BIENVENIDA_MS.fuera / 2 + BIENVENIDA_MS.subida - 150, easing: 'ease-out', fill: 'both' },
  );
};

export const bienvenida = (el, usuario) => new Promise((resolver) => {
  if (prefersReducedMotion()) return resolver();
  el.classList.add('welcome');
  subirFirma(el.querySelector('.lock-corp'));
  mostrarSaludo(el, usuario);
  setTimeout(resolver, BIENVENIDA_MS.fuera / 2 + BIENVENIDA_MS.subida + BIENVENIDA_MS.pausa);
});
