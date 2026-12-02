import { deChat, reconciliar, sePuedeTraer } from './ayudantes-reglas.js';
import { NUEVO_CHAT } from './constantes.js';

export const activoDe = ({ paneles, activo }) => paneles.get(activo);

const activar = (c, id) => {
  c.activo = id;
  for (const [otro, panel] of c.paneles) panel.mostrar(otro === id);
};

const activarOtro = (c) => {
  const ultimo = [...c.paneles.keys()].at(-1);
  if (ultimo) activar(c, ultimo);
  else abrir(c, {});
};

const retirar = (c, id) => {
  c.paneles.get(id).quitar();
  c.paneles.delete(id);
  if (c.activo === id) activarOtro(c);
};

const olvidar = (c, remoto, matado) => {
  c.cerrados.add(remoto);
  if (!matado) c.control.matar(remoto);
};

const cerrar = (c, id) => {
  const panel = c.paneles.get(id);
  const { remoto } = panel.estado();
  const matado = panel.matar();
  if (remoto) olvidar(c, remoto, matado);
  retirar(c, id);
};

const confirmado = ({ dialogos }, panel) => panel.estado().muerto || dialogos.open(NUEVO_CHAT);

const cerrarActivo = async (c) => {
  const { activo } = c;
  const seCierra = await confirmado(c, activoDe(c));
  if (seCierra && c.paneles.has(activo)) cerrar(c, activo);
};

const traerTodos = ({ paneles }) => {
  for (const panel of paneles.values()) if (sePuedeTraer(panel.estado())) panel.reenganchar();
};

const abrirLosDeAntes = (c, propios) => {
  for (const { id: remoto, starting: abriendo, attached: pasivo } of propios) abrir(c, { remoto, abriendo, pasivo });
};

const arrancar = (c, id, propios) => {
  c.arrancado = true;
  abrirLosDeAntes(c, propios);
  if (propios.length) retirar(c, id);
  c.alPintarPrimero(propios.length ? 'chat' : 'hero');
};

const alSaludar = (c, id, { skills, sessions }) => {
  c.alTenerSkills(skills);
  if (!c.arrancado) arrancar(c, id, deChat(sessions));
};

const hacerle = (c, { id, hacer }) => (hacer === 'quitar' ? retirar(c, id) : c.paneles.get(id)[hacer]());

const abrirPasivos = (c, nuevos) => {
  const { activo } = c;
  for (const { id: remoto, starting: abriendo } of nuevos) abrir(c, { remoto, abriendo, pasivo: true });
  if (c.paneles.has(activo)) activar(c, activo);
};

const repasar = (c) => {
  const locales = [...c.paneles].map(([id, panel]) => ({ id, ...panel.estado() }));
  const { acciones, nuevos, cerrados } = reconciliar(locales, c.lista, c.cerrados);
  c.cerrados = cerrados;
  for (const remoto of cerrados) c.control.matar(remoto);
  for (const accion of acciones) hacerle(c, accion);
  if (nuevos.length) abrirPasivos(c, nuevos);
};

const repasarLoSabido = (c) => {
  if (c.lista) repasar(c);
};

const reconectarCaidos = ({ paneles }) => {
  for (const panel of paneles.values()) if (panel.estado().caido) panel.conectar();
};

export const alSaber = (c, lista) => {
  c.lista = lista;
  if (c.arrancado) repasar(c);
  else reconectarCaidos(c);
};

const alCaer = (c) => {
  if (!c.arrancado) c.alPintarPrimero('chat');
};

const queHaceConSuPanel = (c, id) => ({
  alSaludar: (saludo) => alSaludar(c, id, saludo),
  alCambiar: () => repasarLoSabido(c),
  alCaer: () => alCaer(c),
  alSobrar: () => retirar(c, id),
  alFaltar: () => cerrar(c, id),
  alCerrar: () => cerrarActivo(c),
  alPedirTraer: () => traerTodos(c),
});

export const abrir = (c, { remoto = null, abriendo = false, pasivo = false }) => {
  c.turno += 1;
  const { turno: id, pila, nombre, dialogos, hablar, crearPortada, alBloquear, alEntrar, alPedirSkills, alAdjuntar } = c;
  c.paneles.set(id, c.crearPanel({ pila, nombre, dialogos, hablar, crearPortada, alBloquear, alEntrar, alPedirSkills, alAdjuntar, remoto, abriendo, pasivo, inicial: !c.arrancado, ...queHaceConSuPanel(c, id) }));
  activar(c, id);
};
