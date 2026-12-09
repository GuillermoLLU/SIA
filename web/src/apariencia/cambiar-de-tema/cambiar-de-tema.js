import './cambiar-de-tema.css';
import { esUnClicDeMas } from '../../ui/doble-clic.js';
import { elOtroTema, temaDe } from '../compartido/ayudantes-temas.js';
import { CLAVE_DE_LOS_COLORES, CLAVE_DEL_TEMA } from '../compartido/constantes.js';
import { etiquetaDelBoton, modoDe } from './ayudantes.js';
import { pintarLasVariables } from './ayudantes-pintar.js';

export const montarElCambioDeTema = ({ boton }) => {
  const actual = { id: temaDe(localStorage.getItem(CLAVE_DEL_TEMA)).id };
  const aplicar = (id) => {
    const tema = temaDe(id);
    actual.id = tema.id;
    pintarLasVariables(tema.ui);
    document.documentElement.dataset.mode = modoDe(tema);
    localStorage.setItem(CLAVE_DEL_TEMA, tema.id);
    localStorage.setItem(CLAVE_DE_LOS_COLORES, JSON.stringify(tema.ui));
    boton.title = etiquetaDelBoton(tema);
    boton.setAttribute('aria-label', etiquetaDelBoton(tema));
    boton.dataset.dark = String(!!tema.dark);
  };
  boton.addEventListener('click', (e) => { if (!esUnClicDeMas(e)) aplicar(elOtroTema(actual.id).id); });
  aplicar(actual.id);
};
