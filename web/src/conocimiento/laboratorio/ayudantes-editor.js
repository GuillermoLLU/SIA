import { esc } from '../../ui/html.js';
import { pickerHtml } from '../../ui/picker.js';
import { opcionesDeVisibilidad } from './ayudantes-reglas.js';
import { siEstaLibre } from './ayudantes-turnos.js';
import { FALTA_LA_RUTA, SIN_GUARDAR, SKILL_MD, SOLO_LECTURA } from './constantes.js';

export const pintarEstado = (e, texto) => {
  e.estado.textContent = texto;
  e.estado.className = `lab-state ${e.abierta.sucia ? 'dirty' : ''}`;
};

const ensuciar = (e) => {
  e.abierta.sucia = true;
  pintarEstado(e, SIN_GUARDAR);
};

const ensenar = (e, ruta) => {
  e.abierta.activo = ruta;
  e.texto.value = e.abierta.ficheros.get(ruta) ?? '';
  pintarPestanas(e);
};

const quitarFichero = async (e, ruta) => {
  if (!await e.dialogs.confirm('Eliminar fichero', `Se eliminará <code>${esc(ruta)}</code> de la skill (al publicar desaparecerá también del catálogo).`, 'Eliminar')) return;
  e.abierta.ficheros.delete(ruta);
  ensuciar(e);
  ensenar(e, e.abierta.activo === ruta ? SKILL_MD : e.abierta.activo);
};

const anadirFichero = async (e) => {
  const escrita = await e.dialogs.prompt('Nuevo fichero', 'phases/01-captura.md', 'Ruta relativa dentro de la skill:');
  if (escrita === null) return;
  const ruta = escrita.replace(/^\/+/, '');
  if (!ruta) {
    await e.dialogs.alert('Falta la ruta', FALTA_LA_RUTA);
    return;
  }
  if (e.abierta.ficheros.has(ruta)) {
    await e.dialogs.alert('Ya existe', `La skill ya tiene un fichero <code>${esc(ruta)}</code>.`);
    return;
  }
  e.abierta.ficheros.set(ruta, `# ${ruta}\n\n`);
  ensuciar(e);
  ensenar(e, ruta);
};

const pestana = (e, ruta) => {
  const boton = document.createElement('button');
  boton.className = `lab-file-tab ${ruta === e.abierta.activo ? 'active' : ''}`;
  boton.dataset.fichero = ruta;
  boton.innerHTML = `<span>${esc(ruta)}</span>${ruta === SKILL_MD ? '' : '<span class="rm" data-marca="quitar-fichero" title="Eliminar fichero">×</span>'}`;
  boton.addEventListener('click', (evento) => (evento.target.classList.contains('rm') ? siEstaLibre(e, () => quitarFichero(e, ruta)) : ensenar(e, ruta)));
  return boton;
};

const pestanaDeAnadir = (e) => {
  const boton = document.createElement('button');
  boton.className = 'lab-file-tab';
  boton.dataset.marca = 'anadir-fichero';
  boton.textContent = '+ fichero';
  boton.addEventListener('click', () => siEstaLibre(e, () => anadirFichero(e)));
  return boton;
};

const pintarPestanas = (e) => e.pestanas.replaceChildren(...[...e.abierta.ficheros.keys()].sort().map((ruta) => pestana(e, ruta)), pestanaDeAnadir(e));

const pintarVisibilidad = (e) => {
  const { opciones, elegida } = opcionesDeVisibilidad(e.visibilidades, e.abierta.scope, Boolean(e.permisos()?.owner));
  e.visibilidad.innerHTML = pickerHtml({ id: 'lab-scope-btn', name: 'scope', value: elegida, inline: true, disabled: e.abierta.soloLectura, groups: [{ options: opciones }] });
};

export const abrirEditor = (e, { id, ficheros, esBorrador, scope, sucia, estado }) => {
  const soloLectura = !esBorrador && !scope && !e.permisos()?.owner;
  e.abierta = { id, ficheros: new Map(ficheros.map(({ path, content }) => [path, content])), activo: SKILL_MD, sucia, esBorrador, scope, soloLectura };
  e.nombre.textContent = id;
  e.publicar.disabled = soloLectura;
  e.eliminar.disabled = soloLectura;
  e.texto.readOnly = soloLectura;
  pintarVisibilidad(e);
  pintarEstado(e, soloLectura ? SOLO_LECTURA : estado);
  e.trabajo.hidden = false;
  e.alAbrir();
  ensenar(e, e.abierta.ficheros.has(SKILL_MD) ? SKILL_MD : ficheros[0]?.path ?? SKILL_MD);
};

export const alEscribir = (e) => {
  e.abierta.ficheros.set(e.abierta.activo, e.texto.value);
  ensuciar(e);
};
