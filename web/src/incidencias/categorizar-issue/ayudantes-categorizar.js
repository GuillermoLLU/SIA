import { pickClick } from '../../ui/picker.js';
import { guardarEnElBridge, verEnElBridge } from './ayudantes-bridge.js';
import { campoDe, elegir, valoresDe } from './ayudantes-reglas.js';
import { falloHtml, formularioHtml } from './ayudantes-vista.js';
import { FORMULARIO, GUARDADA, PANEL } from './constantes.js';

const formulario = (c) => c.raiz.querySelector(FORMULARIO);

// los desplegables del formulario son suyos: su clic no sigue hacia la mesa
const alPulsarDentro = (evento) => {
  if (pickClick(evento.currentTarget, evento.target)) evento.stopPropagation();
};

const pintar = (c) => {
  c.raiz.querySelector(PANEL).innerHTML = formularioHtml(c);
  formulario(c).addEventListener('click', alPulsarDentro);
};

// el título escrito no se pierde al repintar
const conElTitulo = (c) => {
  c.valores = { ...c.valores, title: formulario(c).elements.title.value };
};

// Cargar la de la issue abierta; si no se puede (sin Remedy), se ve la que tiene y por qué no se edita. Lo que llega
// cuando ya hay otra abierta no se pinta
export const cargar = async (c) => {
  const issue = c.issueAbierta();
  Object.assign(c, { issue, datos: null, error: '' });
  try {
    const datos = await verEnElBridge(c.api, issue.id);
    if (c.issueAbierta() !== issue) return;
    Object.assign(c, { datos, valores: valoresDe(issue, datos.title) });
    pintar(c);
  } catch (error) {
    if (c.issueAbierta() === issue) c.raiz.querySelector(PANEL).innerHTML = falloHtml(issue, error.message);
  }
};

// Elegir en un desplegable (ui/picker.js lanza «input» en su campo oculto): en cascada
export const alElegir = (c, evento) => {
  const campo = evento.target.closest(FORMULARIO) && campoDe(evento.target.name);
  if (!campo) return;
  conElTitulo(c);
  c.valores = { ...c.valores, [campo.grupo]: elegir(c.datos.catalog[campo.grupo], c.valores[campo.grupo], campo.k, evento.target.value) };
  c.error = '';
  pintar(c);
};

const guardar = async (c) => {
  const { id } = c.issue;
  try {
    await guardarEnElBridge(c.api, id, c.valores);
  } catch (error) {
    Object.assign(c, { guardando: false, error: error.message });
    return pintar(c);
  }
  c.guardando = false;
  c.avisar(GUARDADA);
  return c.alGuardar(id);
};

export const alGuardar = (c, evento) => {
  if (!evento.target.matches(FORMULARIO)) return null;
  evento.preventDefault();
  if (c.guardando) return null;
  conElTitulo(c);
  Object.assign(c, { guardando: true, error: '' });
  pintar(c);
  return guardar(c);
};
