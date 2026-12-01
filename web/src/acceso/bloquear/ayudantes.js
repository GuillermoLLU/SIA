import { esc } from '../../ui/html.js';
import { digitos } from '../compartido/digitos.js';
import { SIN_CANDADO } from './constantes.js';

export const soloDigitos = (campo, largo) => campo.addEventListener('input', () => { campo.value = digitos(campo.value, largo); });

export const problemaPin = (pin, repetido, largo) => {
  if (pin.length !== largo || /\D/.test(pin)) return `El PIN son ${largo} dígitos.`;
  return pin === repetido ? '' : 'Los dos PIN no coinciden.';
};

export const cuerpoElegirPin = (largo, error) => `<p>Aún no tienes PIN. Es el que pedirá SIA para volver a mostrar la pantalla.</p>
        <input class="settings-input" id="lock-dlg-1" type="password" inputmode="numeric" maxlength="${esc(largo)}" placeholder="PIN (${esc(largo)} dígitos)" autocomplete="new-password" />
        <input class="settings-input" id="lock-dlg-2" type="password" inputmode="numeric" maxlength="${esc(largo)}" placeholder="repite el PIN" autocomplete="new-password" />
        <p class="dialog-note">Podrás cambiarlo en Configuración → Seguridad.</p>
        ${error ? `<div class="link-form-err">${esc(error)}</div>` : ''}`;

export const elegirPin = async (dialogs, largo) => {
  let error = '';
  for (;;) {
    const elegido = dialogs.open({ title: 'Elige tu PIN de bloqueo', okLabel: 'Guardar y bloquear', centered: true, bodyHTML: cuerpoElegirPin(largo, error) });
    const pin = document.getElementById('lock-dlg-1');
    const repetido = document.getElementById('lock-dlg-2');
    soloDigitos(pin, largo);
    soloDigitos(repetido, largo);
    pin.focus();
    if (!(await elegido)) return null;
    error = problemaPin(pin.value, repetido.value, largo);
    if (!error) return pin.value;
  }
};

const leerEstado = async (api, dialogs) => {
  try {
    return await api('/lock');
  } catch (error) {
    dialogs.alert('No se puede bloquear', error.status === 404 ? SIN_CANDADO : esc(error.message));
    return null;
  }
};

const echarCandado = async (api, dialogs, estado) => {
  const pin = estado.hasKey ? null : await elegirPin(dialogs, estado.len);
  if (!estado.hasKey && !pin) return false;
  try {
    await api('/lock/on', { method: 'POST', ...(pin ? { body: { key: pin } } : {}) });
    return true;
  } catch (error) {
    dialogs.alert('No se pudo bloquear', esc(error.message));
    return false;
  }
};

export const bloquear = async ({ api, dialogs, puerta, alDesbloquear }) => {
  const estado = await leerEstado(api, dialogs);
  if (!estado || !(await echarCandado(api, dialogs, estado))) return;
  await puerta.abrir({ largo: estado.len });
  alDesbloquear();
};

export const sinRepetir = (accion) => {
  let enCurso = null;
  return () => {
    enCurso ??= accion().finally(() => { enCurso = null; });
  };
};
