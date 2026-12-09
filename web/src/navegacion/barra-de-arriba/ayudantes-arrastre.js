import { arrastrando, bloqueaAlSoltar, bloqueaYa, desplazado, veloDe } from './ayudantes.js';
import { VUELVE_MS } from './constantes.js';

const volver = (ini, pista) => {
  pista.classList.remove('sliding');
  ini.style.transform = '';
  pista.style.removeProperty('--slide');
  document.body.style.removeProperty('--veil');
  document.body.classList.remove('slide-lock');
};

const pintarElArrastre = (ini, pista, dx, recorrido) => {
  ini.style.transform = `translateX(${dx}px)`;
  pista.style.setProperty('--slide', dx / recorrido);
  document.body.style.setProperty('--veil', veloDe(dx, recorrido));
};

export const cablearElArrastre = (ini, pista, alBloquear) => {
  const recorrido = () => pista.clientWidth - ini.offsetWidth;
  const estado = { inicio: null, dx: 0, arrastrada: false };
  const bloquear = () => {
    estado.inicio = null;
    document.body.classList.add('slide-lock');
    alBloquear();
    setTimeout(() => volver(ini, pista), VUELVE_MS);
  };
  ini.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    Object.assign(estado, { inicio: e.clientX, dx: 0, arrastrada: false });
    ini.setPointerCapture(e.pointerId);
  });
  ini.addEventListener('pointermove', (e) => {
    if (estado.inicio === null) return;
    estado.dx = desplazado(e.clientX - estado.inicio, recorrido());
    if (!estado.arrastrada && arrastrando(estado.dx)) { estado.arrastrada = true; pista.classList.add('sliding'); }
    if (!estado.arrastrada) return;
    pintarElArrastre(ini, pista, estado.dx, recorrido());
    if (bloqueaYa(estado.dx, recorrido())) bloquear();
  });
  const soltar = (e) => {
    if (estado.inicio === null) return;
    if (estado.arrastrada && e.type === 'pointerup' && bloqueaAlSoltar(estado.dx, recorrido())) return bloquear();
    estado.inicio = null;
    volver(ini, pista);
  };
  ini.addEventListener('pointerup', soltar);
  ini.addEventListener('pointercancel', soltar);
  return { recienArrastrada: () => { const era = estado.arrastrada; estado.arrastrada = false; return era; } };
};
