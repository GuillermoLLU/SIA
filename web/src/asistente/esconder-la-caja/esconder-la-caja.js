import './esconder-la-caja.css';
import { alDesplazar, alEnfocar, alMover, medir, mostrar } from './ayudantes-gestos.js';
import { A_LA_VISTA } from './constantes.js';

export const esconderLaCaja = ({ casa, muelle, hilo, alFinal }) => {
  const e = { casa, muelle, hilo, alFinal, estado: A_LA_VISTA, desde: hilo.scrollTop };
  new ResizeObserver(() => medir(e)).observe(muelle);
  hilo.addEventListener('scroll', () => alDesplazar(e), { passive: true });
  casa.addEventListener('pointermove', (evento) => alMover(e, evento));
  casa.addEventListener('keydown', () => mostrar(e), true);
  casa.addEventListener('focusin', (evento) => alEnfocar(e, evento));
};
