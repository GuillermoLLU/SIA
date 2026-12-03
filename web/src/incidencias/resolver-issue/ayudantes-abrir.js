import { onEscape } from '../../ui/dialog.js';
import { abrirEnElBridge } from './ayudantes-bridge.js';
import { guardarLoPendiente } from './ayudantes-borrador.js';
import { formulario } from './ayudantes-formulario.js';
import { cargarMiniaturas } from './ayudantes-imagenes.js';
import { bloquearMarcas, enfocarEn, irAlPaso } from './ayudantes-pasos.js';
import { pasoDondeSeguir } from './ayudantes-reglas.js';
import { bloqueadoHtml, formularioHtml } from './ayudantes-vista.js';
import { CON_AYUDA } from './constantes.js';

const entrar = (r, f, paso) => {
  if (paso > 1) return irAlPaso(r, f, paso);
  bloquearMarcas(f);
  enfocarEn(f, 1);
};

const empezar = (r, { check, draft }) => {
  const f = formulario(r);
  entrar(r, f, pasoDondeSeguir(check, draft));
  cargarMiniaturas(r, f);
};

const ventanaHtml = (id, enlace, { check, categories, draft }) => (check.missing.length
  ? bloqueadoHtml(id, check)
  : formularioHtml({ id, comprobado: check, categorias: categories, guardado: draft, enlace }));

export const abrir = async (r, id, enlace, alCerrar) => {
  await r.guardando;
  const inicio = await abrirEnElBridge(r.api, id);
  Object.assign(r, { abierta: id, categorias: inicio.categories, imagenes: (inicio.draft?.images ?? []).map((imagen) => ({ ...imagen, url: null })), extras: [] });
  r.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal">${ventanaHtml(id, enlace, inicio)}</div>`);
  r.alEscape = onEscape(alCerrar);
  if (inicio.check.missing.length) return r.raiz.querySelector('[data-resolve-chat]').focus();
  empezar(r, inicio);
};

export const cerrar = (r) => {
  guardarLoPendiente(r);
  clearTimeout(r.generando);
  r.generando = null;
  r.alEscape?.();
  Object.assign(r, { alEscape: null, abierta: null });
};

export const alPedirAyuda = (r, evento) => {
  if (!evento.target.closest('[data-resolve-chat]')) return;
  cerrar(r);
  r.raiz.querySelector('.iss-modal').remove();
  r.avisar(CON_AYUDA);
};

export const soltar = (r, ignorar) => {
  cerrar(r);
  document.removeEventListener('dragover', ignorar);
  document.removeEventListener('drop', ignorar);
  r.cursor.remove();
};
