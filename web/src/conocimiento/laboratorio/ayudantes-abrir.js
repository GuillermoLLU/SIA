import { esc } from '../../ui/html.js';
import { sinPendientes } from './ayudantes-acciones.js';
import { abrirEditor } from './ayudantes-editor.js';
import { idLimpio, listaDeFicheros, plantilla } from './ayudantes-reglas.js';
import { enSuTurno } from './ayudantes-turnos.js';
import { FALTA_EL_ID, ID_NO_VALIDO, SKILL_MD } from './constantes.js';

const sePuedeSustituir = async (e) => {
  const libre = await sinPendientes(e, `<strong>${esc(e.abierta?.id)}</strong> tiene cambios sin guardar y los perderás. ¿Abrir otra igualmente?`, 'Abrir sin guardar');
  if (!libre) e.alAbrir();
  return libre;
};

const loEscrito = (e) => e.abierta && JSON.stringify(listaDeFicheros(e.abierta.ficheros));

const deUnaEnUna = async (e, abrir) => {
  if (e.abriendo) return;
  e.abriendo = true;
  await enSuTurno(e, abrir);
  e.abriendo = false;
};

const pedirYAbrir = async (e, pedir, alFallar) => {
  if (!await sePuedeSustituir(e)) return;
  const antes = loEscrito(e);
  try {
    const nueva = await pedir();
    if (loEscrito(e) === antes) abrirEditor(e, nueva);
  } catch (error) {
    await e.dialogs.alert(alFallar, esc(error.message));
  }
};

export const abrirBorrador = (e, id) => deUnaEnUna(e, () => pedirYAbrir(e, async () => {
  const { files } = await e.api(`/drafts/${encodeURIComponent(id)}`);
  return { id, ficheros: files, esBorrador: true, scope: null, sucia: false, estado: 'borrador' };
}, 'No se pudo abrir el borrador'));

export const abrirPublicada = (e, id) => deUnaEnUna(e, () => pedirYAbrir(e, async () => {
  const { files, scope } = await e.api(`/skills/${encodeURIComponent(id)}`);
  return { id, ficheros: files, esBorrador: false, scope, sucia: false, estado: 'publicada' };
}, 'No se pudo abrir la skill'));

export const crearSkill = (e) => deUnaEnUna(e, async () => {
  const escrito = await e.dialogs.prompt('Nueva skill', 'knowledge-faq', 'Identificador en kebab-case (será la carpeta y el nombre técnico):');
  if (escrito === null) return;
  const id = idLimpio(escrito);
  if (!escrito) await e.dialogs.alert('Falta el identificador', FALTA_EL_ID);
  else if (!id) await e.dialogs.alert('Identificador inválido', ID_NO_VALIDO);
  else if (e.ids.has(id)) await e.dialogs.alert('Ya existe', `Ya hay una skill o un borrador <code>${esc(id)}</code>.`);
  else if (await sePuedeSustituir(e)) abrirEditor(e, { id, ficheros: [{ path: SKILL_MD, content: plantilla(id) }], esBorrador: true, scope: null, sucia: true, estado: 'borrador nuevo (sin guardar)' });
});
