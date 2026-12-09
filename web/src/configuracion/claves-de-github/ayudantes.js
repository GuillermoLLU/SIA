import { APLICA, MAXIMO_DEL_NOMBRE } from './constantes.js';

export const tapar = (t) => (t.length > 12 ? `${t.slice(0, 7)}…${t.slice(-4)}` : '••••');

export const clavesDe = (configuracion) => ({ keys: Array.isArray(configuracion.github?.keys) ? configuracion.github.keys : [], activeId: configuracion.github?.activeId || null });

export const anadirClave = ({ keys, activeId }, { name, token, id }) => {
  const tok = token.trim();
  if (!tok) return { error: 'pega el token' };
  if (keys.some((k) => k.token === tok)) return { error: 'esa clave ya está guardada' };
  if (name.trim().length > MAXIMO_DEL_NOMBRE) return { error: `el nombre admite como mucho ${MAXIMO_DEL_NOMBRE} caracteres` };
  const nombre = name.trim() || `Clave ${keys.length + 1}`, primera = !activeId;
  return { keys: [...keys, { id, name: nombre, token: tok }], activeId: primera ? id : activeId, message: `añadida: ${nombre}${primera ? ` (activa) — ${APLICA}` : ''}` };
};

export const quitarClave = ({ keys, activeId }, id) => {
  const k = keys.find((x) => x.id === id), eraLaActiva = activeId === id;
  return { keys: keys.filter((x) => x.id !== id), activeId: eraLaActiva ? null : activeId, message: eraLaActiva ? `quitada: ${k.name} — no queda ninguna activa` : `quitada: ${k.name}` };
};

export const alternarClave = ({ keys, activeId }, id) => {
  const k = keys.find((x) => x.id === id), activar = activeId !== id;
  return { keys, activeId: activar ? id : null, message: activar ? `activa: ${k.name} — ${APLICA}` : `sin clave activa — ${APLICA}` };
};
