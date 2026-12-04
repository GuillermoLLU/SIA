import { COPIADA, SIN_COPIAR } from './constantes.js';
import { consultaDelBridge } from './ayudantes-bridge.js';
import { modeloDelCalendario } from './ayudantes-calendario.js';
import { montarElPanel } from './ayudantes-eventos.js';

const piezasDe = (fondo) => ({
  calendario: fondo.querySelector('[data-cal]'),
  error: fondo.querySelector('[data-err]'),
  consulta: fondo.querySelector('[data-out]'),
  copiar: fondo.querySelector('[data-copy]'),
  construir: fondo.querySelector('[data-build]'),
});

const ocultarLaConsulta = (piezas) => {
  piezas.consulta.hidden = true;
  piezas.copiar.hidden = true;
  piezas.error.hidden = true;
};

const ensenar = (piezas, consulta) => {
  piezas.consulta.textContent = consulta;
  piezas.consulta.hidden = false;
  piezas.copiar.hidden = false;
};

const fallar = (piezas, error) => {
  piezas.error.textContent = error.message;
  piezas.error.hidden = false;
};

const construir = async (evento, piezas, api, periodo) => {
  if (evento.detail > 1) return;
  piezas.error.hidden = true;
  const { desde, hasta } = periodo();
  piezas.construir.disabled = true;
  try {
    ensenar(piezas, await consultaDelBridge(api, desde, hasta));
  } catch (error) {
    fallar(piezas, error);
  } finally {
    piezas.construir.disabled = false;
  }
};

const copiar = async (evento, piezas, avisar) => {
  if (evento.detail > 1) return;
  try {
    await navigator.clipboard.writeText(piezas.consulta.textContent);
    avisar(COPIADA);
  } catch {
    avisar(SIN_COPIAR);
  }
};

export const prepararLaConsulta = (fondo, { api, avisar, ahora }) => {
  const piezas = piezasDe(fondo);
  const periodo = montarElPanel(piezas.calendario, modeloDelCalendario(ahora()), () => ocultarLaConsulta(piezas));
  piezas.construir.addEventListener('click', (evento) => construir(evento, piezas, api, periodo));
  piezas.copiar.addEventListener('click', (evento) => copiar(evento, piezas, avisar));
};
