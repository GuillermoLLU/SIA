import { emptyState } from '../../ui/dom.js';
import { esc } from '../../ui/html.js';
import { abrirBorrador, abrirPublicada, crearSkill } from './ayudantes-abrir.js';
import { etiqueta } from './ayudantes-reglas.js';
import { ACTUALIZADO, ACTUALIZANDO, CLAVE_DE_LA_COPIA, DURA_EL_AVISO_MS, EN_CURSO, ICONO_SKILLS, NUEVA, SIN_ACCESO, SIN_CONEXION, SIN_COPIA, SIN_SKILLS } from './constantes.js';

const tarjeta = (clase, datos, html, alPulsar) => {
  const caja = document.createElement('div');
  caja.className = clase;
  Object.assign(caja.dataset, datos);
  caja.innerHTML = html;
  caja.addEventListener('click', alPulsar);
  return caja;
};

const ficha = ({ titulo, etiquetas, descripcion, pie }) => `
      <div class="lab-card-title" data-marca="titulo-de-skill">${esc(titulo)}</div>
      <div class="lab-card-tags" data-marca="etiquetas-de-skill">${etiquetas.map(([texto, clase]) => `<span class="badge ${clase}" data-marca="etiqueta" title="${esc(texto)}">${esc(texto)}</span>`).join('')}</div>
      <div class="lab-card-desc" data-marca="descripcion-de-skill">${esc(descripcion)}</div>
      <div class="lab-card-meta" data-marca="pie-de-skill">${esc(pie)}</div>`;

const deBorrador = (e, id) => tarjeta('lab-card', { borrador: id }, ficha({ titulo: id, etiquetas: [['borrador', 'draft']], descripcion: EN_CURSO, pie: id }), () => abrirBorrador(e, id));

const deSkill = (e, skill) => {
  const etiquetas = [...(skill.enabled ? [] : [['off', 'off']]), ...(skill.category ? [[skill.category, '']] : []), [etiqueta(e.visibilidades, skill), 'scope']];
  return tarjeta('lab-card', { skill: skill.id }, ficha({ titulo: skill.label, etiquetas, descripcion: skill.description, pie: `${skill.id} · v${skill.version}` }), () => abrirPublicada(e, skill.id));
};

const pintar = (e, { skills, drafts: borradores }) => {
  const nueva = tarjeta('lab-card new', { marca: 'crear-skill' }, NUEVA, () => crearSkill(e));
  const hechas = [...borradores.map((id) => deBorrador(e, id)), ...skills.map((skill) => deSkill(e, skill))];
  e.ids = new Set([...borradores, ...skills.map((skill) => skill.id)]);
  e.tarjetas.replaceChildren(...(hechas.length ? [nueva, ...hechas] : [emptyState(ICONO_SKILLS, SIN_SKILLS, nueva)]));
};

const copiaGuardada = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_DE_LA_COPIA));
  } catch {
    return null;
  }
};

const bloquear = (e) => {
  e.actualizar.hidden = true;
  e.tarjetas.innerHTML = SIN_ACCESO;
};

const alNoPoderLeer = (e, error) => {
  e.aviso.textContent = '';
  if (error.status === 403) bloquear(e);
  else if (copiaGuardada() !== null) e.aviso.textContent = SIN_CONEXION;
  else e.tarjetas.innerHTML = `<div class="lab-card-desc" data-marca="error-del-catalogo">Error cargando el catálogo: ${esc(error.message)}</div>`;
};

const refrescar = async (e) => {
  e.aviso.textContent = ACTUALIZANDO;
  try {
    const [skills, drafts, visibilidades] = await Promise.all([e.api('/skills'), e.api('/drafts'), e.api('/groups')]);
    e.visibilidades = visibilidades;
    e.actualizar.hidden = false;
    pintar(e, { skills, drafts });
    localStorage.setItem(CLAVE_DE_LA_COPIA, JSON.stringify({ skills, drafts }));
    e.aviso.textContent = '';
  } catch (error) {
    alNoPoderLeer(e, error);
  }
};

export const alRevisarPermisos = async (e, { quiet, changed, lab }) => {
  if (quiet && changed && lab) await refrescar(e);
};

export const mostrar = async (e) => {
  const copia = copiaGuardada();
  if (copia !== null) pintar(e, { ...SIN_COPIA, ...copia });
  await refrescar(e);
};

const avisarUnRato = (e) => {
  e.aviso.textContent = ACTUALIZADO;
  setTimeout(() => {
    if (e.aviso.textContent === ACTUALIZADO) e.aviso.textContent = '';
  }, DURA_EL_AVISO_MS);
};

const traer = async (e) => {
  e.aviso.textContent = ACTUALIZANDO;
  try {
    const { skills } = await e.api('/skills/refresh', { method: 'POST' });
    e.alActualizar(skills);
    await refrescar(e);
    avisarUnRato(e);
  } catch (error) {
    e.aviso.textContent = `error: ${error.message}`;
  }
};

export const actualizar = async (e) => {
  e.actualizar.disabled = true;
  e.actualizar.classList.add('loading');
  await traer(e);
  e.actualizar.disabled = false;
  e.actualizar.classList.remove('loading');
};
