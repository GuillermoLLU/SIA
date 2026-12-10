import { CON_ACCESO, SOLO, USO } from './constantes.js';

export const opcionesDe = (argumentos) => {
  const ajeno = argumentos.find((argumento) => argumento !== CON_ACCESO && !argumento.startsWith(SOLO));
  if (ajeno !== undefined) throw new Error(`no se entiende «${ajeno}». Uso: ${USO}`);
  const solo = argumentos.filter((argumento) => argumento.startsWith(SOLO)).flatMap((argumento) => argumento.slice(SOLO.length).split(',')).map((nombre) => nombre.trim());
  if (solo.includes('')) throw new Error(`falta el nombre de un proyecto en ${SOLO}`);
  return { conAcceso: argumentos.includes(CON_ACCESO), solo };
};
