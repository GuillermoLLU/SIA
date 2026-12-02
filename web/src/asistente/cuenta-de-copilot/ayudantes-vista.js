import { tarjetaDe, textoDelUso } from './ayudantes-reglas.js';
import { USO_ALTO } from './constantes.js';

const conClase = (base, clase) => [base, clase].filter(Boolean).join(' ');

const escribir = (vista, texto, clase) => {
  vista.estado.textContent = texto;
  vista.estado.className = conClase('conn-sub', clase);
};

const pintarUso = (vista, uso) => {
  vista.uso.hidden = !uso;
  if (!uso) return;
  vista.barra.style.setProperty('--used', `${uso.usedPercent}%`);
  vista.barra.classList.toggle('high', uso.usedPercent >= USO_ALTO);
  vista.gastado.textContent = textoDelUso(uso, Date.now());
};

export const piezas = () => {
  const por = (id) => document.getElementById(id);
  const uso = por('copilot-auth-usage');
  return {
    estado: por('copilot-auth-status'),
    insignia: por('copilot-auth-badge'),
    uso,
    barra: uso.querySelector('.conn-bar'),
    gastado: uso.querySelector('span'),
    entrar: por('copilot-login'),
    salir: por('copilot-logout'),
    pasos: por('copilot-login-flow'),
    codigo: por('copilot-login-code'),
    copiar: por('copilot-login-copy'),
    github: por('copilot-login-url'),
    cancelar: por('copilot-login-cancel'),
  };
};

export const decir = (vista, texto, clase = '') => {
  vista.dichos += 1;
  escribir(vista, texto, clase);
};

export const pintarCuenta = (vista, cuenta, dichos) => {
  const tarjeta = tarjetaDe(cuenta);
  if (dichos === vista.dichos && !vista.entrar.disabled) escribir(vista, tarjeta.texto, tarjeta.clase);
  vista.insignia.textContent = tarjeta.insignia;
  vista.insignia.className = conClase('conn-badge', tarjeta.deInsignia);
  vista.entrar.textContent = tarjeta.boton;
  vista.salir.hidden = !cuenta.loggedIn;
  pintarUso(vista, cuenta.usage);
};
