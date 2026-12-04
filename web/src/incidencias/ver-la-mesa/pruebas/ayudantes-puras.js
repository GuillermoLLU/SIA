import { DATOS } from './constantes.js';

export const idsDe = (issues) => issues.map((i) => i.id);

export const datos = (cambios) => ({ ...DATOS, ...cambios });

export const piezasQueApuntan = () => {
  const llamadas = [];
  const pieza = (nombre) => (...args) => { llamadas.push([nombre, ...args]); return `<i class="iss-items" data-marca="${nombre}"></i>`; };
  return { llamadas, piezas: Object.fromEntries(['cifras', 'enCurso', 'seguimiento', 'resueltas', 'dia', 'fecha', 'boton', 'llamada', 'historico', 'cargar'].map((n) => [n, pieza(n)])) };
};

export const argumentosDe = (llamadas, nombre) => llamadas.find(([pieza]) => pieza === nombre).slice(1);
