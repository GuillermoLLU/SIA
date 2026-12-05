import { soltarConexion } from './ayudantes-conversacion.js';
import { EN_OTRA } from './constantes.js';

const avisoDe = ({ raiz, alPedirTraer }) => {
  const aviso = document.createElement('div');
  aviso.className = 'handoff';
  aviso.innerHTML = EN_OTRA;
  aviso.querySelector('button').addEventListener('click', alPedirTraer);
  raiz.append(aviso);
  return aviso;
};

export const avisarDeOtra = (p) => {
  p.portada?.esconder();
  p.aviso ??= avisoDe(p);
  p.aviso.hidden = false;
};

export const pasarAPasivo = (p) => {
  Object.assign(p, { pasivo: true, lanzado: false, perdido: false, pregunta: null });
  soltarConexion(p);
  avisarDeOtra(p);
};
