import { planDe } from './ayudantes-reglas.js';
import { acabadoHtml, ofertaHtml } from './ayudantes-vista.js';
import { ESPERA, SIN_CONEXION, SIN_PROYECTOS } from './constantes.js';

const apagar = ({ inicio }, problema) => {
  inicio.innerHTML = ofertaHtml(problema);
};

const pedirOtra = (i, boton) => {
  boton.disabled = true;
  i.empezar();
};

export const acabar = (i, texto) => {
  i.lanzando = false;
  i.conexion.soltar();
  i.hueco.hidden = true;
  i.inicio.hidden = false;
  i.inicio.classList.remove('leaving');
  i.inicio.innerHTML = acabadoHtml(texto);
  const otra = i.inicio.querySelector('button');
  otra.addEventListener('click', () => pedirOtra(i, otra), { once: true });
};

const decirQueArranca = ({ inicio }) => {
  inicio.innerHTML = ESPERA;
};

const arrancar = (i, proyectos) => {
  i.lanzando = i.conexion.mandar({ type: 'start', knowledge: 'auto', projects: proyectos, issue: i.issue });
  if (i.lanzando) decirQueArranca(i);
  else acabar(i, SIN_CONEXION);
};

const lanzar = async (i, copilot) => {
  const proyectos = await i.api('/access/projects');
  const plan = planDe({ copilot, proyectos, origen: i.origen });
  if (plan.problema) apagar(i, plan.problema);
  else arrancar(i, plan.proyectos);
};

const alPedirla = (i, boton, copilot) => {
  boton.disabled = true;
  lanzar(i, copilot).catch(() => apagar(i, SIN_PROYECTOS));
};

export const ofrecer = (i, copilot) => {
  i.inicio.innerHTML = ofertaHtml('');
  const boton = i.inicio.querySelector('button');
  boton.addEventListener('click', () => alPedirla(i, boton, copilot));
};
