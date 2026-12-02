import { enfocar } from './ayudantes.js';
import { SALUDO } from './constantes.js';

export const vistaDe = ({ conexion }) => conexion?.vista();

const montar = (p) => {
  const vista = p.conexion.mostrar({ casa: p.raiz, saludo: SALUDO, alEntrar: p.alEntrar, alAdjuntar: p.alAdjuntar, alPedirSkills: p.alPedirSkills, alCerrar: p.alCerrar });
  if (p.borrador) vista.reponer(p.borrador);
  requestAnimationFrame(() => enfocar(vista));
};

export const mostrarConversacion = (p) => {
  p.lanzado = true;
  if (!vistaDe(p)) montar(p);
};

export const soltarConexion = (p) => {
  p.borrador = vistaDe(p)?.borrador() ?? p.borrador;
  p.conexion?.soltar();
  p.conexion = null;
};
