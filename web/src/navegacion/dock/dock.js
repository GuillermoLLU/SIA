import './dock.css';
import { destinos } from '../compartido/ayudantes-vistas.js';
import { llevaDock } from './ayudantes.js';
import { atenuarAlDesplazar } from './ayudantes-atenuar.js';
import { ICONOS } from './constantes.js';

export const montarElDock = ({ dock, botones, persona, irA }) => {
  for (const boton of Object.values(botones)) boton.hidden = true;
  for (const vista of destinos(persona)) {
    Object.assign(botones[vista], { innerHTML: ICONOS[vista], hidden: false });
    botones[vista].addEventListener('click', () => irA(vista));
  }
  if (llevaDock(persona)) atenuarAlDesplazar(dock);
  else document.body.classList.add('no-dock');
};
