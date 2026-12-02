import { setStatus } from '../../ui/dom.js';
import { SIN_ESTADO } from './constantes.js';
import { problemaPin } from './ayudantes-pin.js';

export const camposDe = (panel) => ({
  actual: panel.querySelector('#lock-current'),
  nuevo: panel.querySelector('#lock-new'),
  repetido: panel.querySelector('#lock-new2'),
  guardar: panel.querySelector('#lock-save'),
  estado: panel.querySelector('#lock-status'),
});

export const alPulsarIntro = (campo, accion) => campo.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter') accion();
});

export const refrescar = async (api, campos, forma) => {
  for (const campo of [campos.actual, campos.nuevo, campos.repetido]) campo.value = '';
  setStatus(campos.estado, '');
  try {
    const estado = await api('/lock');
    forma.largo = estado.len;
    campos.actual.hidden = !estado.hasKey;
    campos.nuevo.placeholder = estado.hasKey ? `PIN nuevo (${estado.len} dígitos)` : `PIN (${estado.len} dígitos)`;
    campos.guardar.textContent = estado.hasKey ? 'Cambiar PIN' : 'Guardar';
  } catch {
    setStatus(campos.estado, SIN_ESTADO, 'bad');
  }
};

export const guardarPin = async ({ api, toast, campos, forma }) => {
  const problema = problemaPin({ actual: campos.actual.hidden ? null : campos.actual.value, nuevo: campos.nuevo.value, repetido: campos.repetido.value }, forma.largo);
  if (problema) return setStatus(campos.estado, problema, 'bad');
  try {
    await api('/lock/key', { method: 'PUT', body: { key: campos.nuevo.value, current: campos.actual.value } });
    await refrescar(api, campos, forma);
    return toast('PIN de bloqueo guardado');
  } catch (error) {
    return setStatus(campos.estado, error.message, 'bad');
  }
};
