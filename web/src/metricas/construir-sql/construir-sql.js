import './construir-sql.css';
import { onEscape } from '../../ui/dialog.js';
import { VENTANA } from './constantes.js';
import { prepararLaConsulta } from './ayudantes-pantalla.js';

export const abrirConstruirSql = (dependencias) => {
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
  prepararLaConsulta(fondo, dependencias);
  fondo.querySelector('.mt-modal').focus();
};
