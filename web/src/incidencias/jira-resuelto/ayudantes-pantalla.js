import { onEscape } from '../../ui/dialog.js';
import { deLaIssue } from '../compartido/ayudantes-bridge.js';
import { esconderError, mostrarError } from '../compartido/ayudantes-ventana.js';
import { avisoDe } from './ayudantes-reglas.js';
import { formularioHtml, introHtml } from './ayudantes-vista.js';
import { FORMULARIO, MODOS, NO_SE_HIZO } from './constantes.js';

const formulario = (j) => j.raiz.querySelector(FORMULARIO);

// Lo que dice su Jira ahora: arriba de la ventana y, al diagnosticar, el diagnóstico que propone (si aún no se ha
// escrito nada). Lo que llega con la ventana ya cerrada, o con otra, no se pinta
const leerSuJira = async (j, f) => {
  let suJira;
  try {
    suJira = await j.api(`${deLaIssue(j.issue.id)}/jira`);
  } catch (error) {
    suJira = { jira: null, jiraError: error.message };
  }
  if (!f.isConnected) return;
  f.querySelector('[data-marca="lo-del-jira"]').innerHTML = introHtml(suJira);
  const texto = f.querySelector('textarea');
  if (f.dataset.modo === 'diagnose' && !texto.value && suJira.diagnosis) texto.value = suJira.diagnosis;
};

// abrir la ventana de un modo (diagnose | reopen) para esa issue
export const abrir = (j, modo, issue, alCerrar) => {
  Object.assign(j, { issue, alCerrar });
  j.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-del-jira-resuelto">${formularioHtml(modo, issue.id)}</div>`);
  const f = formulario(j);
  f.querySelector('textarea').focus();
  j.alEscape = onEscape(alCerrar);
  return leerSuJira(j, f);
};

export const cerrar = (j) => {
  j.alEscape?.();
  Object.assign(j, { issue: null, alCerrar: null, alEscape: null });
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) esconderError(f);
};

const fallido = (j, f, boton, error) => {
  if (!f.isConnected) return j.avisar(`${NO_SE_HIZO}${error.message}`);
  boton.disabled = false;
  return mostrarError(f, error.message);
};

const hacer = async (j, f, modo, texto) => {
  const { issue, alCerrar } = j;
  const m = MODOS[modo];
  const boton = f.querySelector('[type=submit]');
  boton.disabled = true;
  let hecho;
  try {
    hecho = await j.api(`${deLaIssue(issue.id)}/${m.ruta}`, { method: 'POST', body: { [m.campo]: texto } });
  } catch (error) {
    return fallido(j, f, boton, error);
  }
  if (f.isConnected) alCerrar();
  await j.alHacer(issue.id);
  return j.avisar(avisoDe(modo, hecho));
};

export const alEnviar = (j, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  const modo = f.dataset.modo;
  const texto = f.querySelector('textarea').value.trim();
  if (!texto) return mostrarError(f, MODOS[modo].falta);
  return hacer(j, f, modo, texto);
};
