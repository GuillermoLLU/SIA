import { soltarConexion, vistaDe } from './ayudantes-conversacion.js';
import { admiteOrdenes } from './ayudantes-reglas.js';
import { enfocar } from './ayudantes.js';

const enfocarSiSePuede = (p) => {
  const vista = vistaDe(p);
  if (p.lanzado && vista) enfocar(vista);
};

export const enfocarConversacion = (p) => requestAnimationFrame(() => enfocarSiSePuede(p));

export const mostrar = (p, visible) => {
  p.raiz.hidden = !visible;
  if (visible) enfocarConversacion(p);
};

export const admiteMas = (p) => admiteOrdenes({ hayConversacion: Boolean(vistaDe(p)), muerto: p.muerto, abierta: Boolean(p.conexion?.abierta()) });

export const ordenar = (p, texto) => {
  if (!admiteMas(p)) return false;
  const mandada = vistaDe(p).decir(texto);
  vistaDe(p).enfocar();
  return mandada;
};

const adjuntarA = (p, adjunto) => {
  if (!p.muerto) vistaDe(p)?.adjuntar(adjunto);
};

export const destinoDe = (p) => (admiteMas(p) ? { adjuntar: (adjunto) => adjuntarA(p, adjunto) } : null);

export const matar = ({ lanzado, conexion }) => lanzado && conexion.mandar({ type: 'kill' });

export const quitar = (p) => {
  soltarConexion(p);
  p.raiz.remove();
};
