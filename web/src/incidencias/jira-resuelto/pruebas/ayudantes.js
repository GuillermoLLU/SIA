import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearJiraResuelto } from '../jira-resuelto.js';
import { API_BASE, HTML, ISSUE } from './constantes.js';

export const DEL_JIRA = 'GET /api/issues/INC1/jira';

// la funcionalidad montada, con la ventana de ese modo abierta (y lo de su Jira ya llegado)
export const montar = async (t, modo, rutas = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, rutas);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const jiraResuelto = crearJiraResuelto(raiz, { api: createApi(API_BASE, () => ({})), avisar: (texto) => sucesos.push(['aviso', texto]), alHacer: async (id) => { sucesos.push(['hecho', id]); } });
  const alCerrar = () => {
    sucesos.push(['cerrada']);
    jiraResuelto.cerrar();
    raiz.querySelector(conMarca('ventana-del-jira-resuelto')).remove();
  };
  (modo === 'diagnose' ? jiraResuelto.diagnosticar : jiraResuelto.reabrir)(ISSUE, alCerrar);
  await asentar();
  return { raiz, jiraResuelto, llamadas, sucesos, cerrarLaVentana: alCerrar, f: () => raiz.querySelector('[data-act-form="jira-resuelto"]') };
};

export const escribir = (f, valor) => {
  const caja = f.querySelector(conMarca('lo-que-se-escribe'));
  caja.value = valor;
  caja.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const enviar = async (f) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  f.dispatchEvent(evento);
  await asentar();
  return evento;
};

export const error = (f) => {
  const caja = f.querySelector(conMarca('error-del-jira-resuelto'));
  return caja.hidden ? null : caja.textContent;
};
