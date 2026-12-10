import { esc } from '../../ui/html.js';
import { pasarAPasivo } from './ayudantes-pasivo.js';
import { apagarPortada } from './ayudantes-portada.js';
import { alCaerQueda, estaEchado, seQuedaSinChat } from './ayudantes-reglas.js';
import { ERROR, SIN_CONEXION, SIN_RED } from './constantes.js';

const ofrecerEntrar = async ({ dialogos, alEntrar }, motivo) => {
  const entra = await dialogos.open({ title: 'Copilot no tiene sesión iniciada', bodyHTML: `<p class="dlg-lead">${esc(motivo)}</p>`, okLabel: 'Ir a Proveedores IA', centered: true });
  if (entra) alEntrar();
};

const decirElFallo = (p, { auth, message }) => {
  if (auth) ofrecerEntrar(p, message);
  else p.dialogos.alert(ERROR, esc(message));
};

const sobrarSiSeQuedaSinChat = (p) => {
  if (seQuedaSinChat(p)) p.alSobrar();
};

export const alFallar = (p, fallo) => {
  decirElFallo(p, fallo);
  sobrarSiSeQuedaSinChat(p);
};

const quedarseSinArrancar = (p) => {
  p.dialogos.alert(...SIN_CONEXION);
  p.alSobrar();
};

const quedarCaido = (p) => {
  p.caido = true;
  apagarPortada(p, SIN_RED);
};

const quedarPerdido = (p) => {
  p.perdido = true;
};

const queHacer = (p, codigo) => ({ caido: quedarCaido, perdido: quedarPerdido, tomado: pasarAPasivo, 'sin-arrancar': quedarseSinArrancar })[alCaerQueda(p, codigo)];

export const alCaer = (p, codigo) => {
  p.alCaer();
  if (estaEchado(codigo)) p.alBloquear();
  queHacer(p, codigo)?.(p);
};
