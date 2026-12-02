import { decir, pintarCuenta } from './ayudantes-vista.js';
import { CONFIRMAR_SALIR, COPIADO, COPIADO_MS, CUENTA, SALIR, SIN_BRIDGE, SIN_COPIAR, SIN_SALIR } from './constantes.js';

export const recargar = async (vista) => {
  vista.recargas += 1;
  const { recargas, dichos } = vista;
  const cuenta = await vista.api(CUENTA).catch(() => SIN_BRIDGE);
  if (recargas === vista.recargas) pintarCuenta(vista, cuenta, dichos);
};

export const salir = async (vista) => {
  if (!await vista.dialogs.confirm(...CONFIRMAR_SALIR)) return;
  vista.salir.disabled = true;
  const { ok, error } = await vista.api(SALIR, { method: 'POST' }).catch(({ message }) => ({ ok: false, error: message }));
  vista.salir.disabled = false;
  const recarga = recargar(vista);
  if (!ok) decir(vista, error || SIN_SALIR, 'bad');
  await recarga;
};

export const copiarCodigo = async (vista) => {
  try {
    await navigator.clipboard.writeText(vista.codigo.textContent);
    vista.toast(COPIADO, COPIADO_MS);
  } catch {
    vista.toast.error(SIN_COPIAR);
  }
};
