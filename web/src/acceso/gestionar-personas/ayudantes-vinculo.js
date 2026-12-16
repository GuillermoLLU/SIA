import { conApellido, estadoDelVinculo } from './ayudantes-reglas-vinculo.js';
import { BUSCANDO_EN_REMEDY, ESPERA_DEL_VINCULO_MS, NO_SE_COMPROBO, SIN_APELLIDO } from './constantes.js';

const pintarVinculo = (e, estado) => {
  e.alta.vinculo = estado;
  const aviso = e.ficha.querySelector('[data-marca="vinculo-con-remedy"]');
  aviso.dataset.tono = estado.tono;
  aviso.querySelector('.pp-remedy-txt').textContent = estado.texto;
  aviso.title = estado.texto;
};

const pedirVinculo = async (e, nombre, pedida, alta) => {
  const estado = await e.api(`/users/remedy?name=${encodeURIComponent(nombre)}`).then(estadoDelVinculo, (error) => ({ tono: 'aviso', texto: `${NO_SE_COMPROBO}${error.message}` }));
  if (pedida === e.pedidasDelVinculo && alta === e.alta) pintarVinculo(e, estado);
};

export const enMayusculas = (campo) => {
  if (campo.dataset.new !== 'name') return;
  const { selectionStart, selectionEnd } = campo;
  campo.value = campo.value.toUpperCase();
  campo.setSelectionRange(selectionStart, selectionEnd);
};

export const comprobarElVinculo = (e, campo) => {
  if (campo.dataset.new !== 'name') return;
  clearTimeout(e.esperaDelVinculo);
  e.pedidasDelVinculo += 1;
  const nombre = campo.value.trim();
  if (!conApellido(nombre)) {
    pintarVinculo(e, { tono: '', texto: SIN_APELLIDO });
    return;
  }
  pintarVinculo(e, { tono: '', texto: BUSCANDO_EN_REMEDY });
  const pedida = e.pedidasDelVinculo;
  const { alta } = e;
  e.esperaDelVinculo = setTimeout(() => pedirVinculo(e, nombre, pedida, alta), ESPERA_DEL_VINCULO_MS);
};
