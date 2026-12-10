import './adjuntar.css';
import { elegir } from './ayudantes-elegir.js';
import { escuchar } from './ayudantes-escuchar.js';

export const crearAdjuntar = ({ api, destino, dialogos }) => {
  const e = { api, destino, dialogos, eligiendo: false };
  return { elegir: () => elegir(e), escuchar: (panel) => escuchar(e, panel) };
};
