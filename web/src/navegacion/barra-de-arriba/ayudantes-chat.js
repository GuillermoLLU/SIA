import { ICONO_DE_LA_IA } from './constantes.js';

export const pintarElBotonDelChat = (boton, chat, volver) => {
  const etiqueta = volver ? volver.titulo : chat.title;
  boton.title = etiqueta;
  boton.setAttribute('aria-label', etiqueta);
  boton.innerHTML = volver ? volver.icono : ICONO_DE_LA_IA;
};
