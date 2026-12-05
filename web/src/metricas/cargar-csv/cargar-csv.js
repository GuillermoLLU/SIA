import './cargar-csv.css';
import { onEscape } from '../../ui/dialog.js';
import { VENTANA } from './constantes.js';
import { prepararElFichero } from './ayudantes-fichero.js';

export const abrirCargarCsv = (dependencias) => {
  const fondo = document.createElement('div');
  fondo.className = 'mt-modal-back';
  fondo.innerHTML = VENTANA;
  document.body.append(fondo);
  const quitarEscape = onEscape(() => cerrar());
  const cerrar = () => {
    quitarEscape();
    fondo.remove();
  };
  fondo.addEventListener('mousedown', (evento) => { if (evento.target === fondo) cerrar(); });
  fondo.addEventListener('click', (evento) => { if (evento.target.closest('[data-close]')) cerrar(); });
  prepararElFichero(fondo, cerrar, dependencias);
  fondo.querySelector('.mt-modal').focus();
};
