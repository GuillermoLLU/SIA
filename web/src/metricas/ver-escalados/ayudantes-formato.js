import { duracion } from '../compartido/ayudantes-formato.js';

export const mediaORaya = ({ avg }) => (avg == null ? '—' : duracion(avg));

export const duracionORaya = (v) => (v >= 0 ? duracion(v) : '—');
