import { MARKDOWN } from '../compartido/markdown.js';
import { loQueSeVe } from './ayudantes-reglas.js';
import { MARGEN_MS, PENSANDO_MS } from './constantes.js';

const pintar = (e) => {
  const { ocupado, etiqueta, sePuedeParar } = loQueSeVe(e.estado, Date.now());
  e.puntos.hidden = !ocupado;
  e.etiqueta.textContent = etiqueta;
  e.alPintar({ sePuedeParar, preguntando: e.estado.preguntando });
};

const pintarLoEscrito = ({ escribiendo, texto, estado }) => {
  escribiendo.hidden = !estado.escrito;
  texto.innerHTML = MARKDOWN.parse(estado.escrito);
};

export const cambiar = (e, cambio) => {
  const antes = e.estado;
  e.estado = { ...antes, ...cambio };
  if (e.estado.escrito !== antes.escrito) pintarLoEscrito(e);
  pintar(e);
};

export const pensar = (e) => {
  cambiar(e, { pensoEn: Date.now(), dicho: '' });
  clearTimeout(e.reloj);
  e.reloj = setTimeout(pintar, PENSANDO_MS + MARGEN_MS, e);
};
