import { entries } from '../../shared/remedy-entries.js';
import { MOVIMIENTO, ORDEN_DEL_INSTANTE } from './constantes-issue.js';

export const alMinuto = (fecha) => fecha.slice(0, 16);

export const textoDe = (valor) => String(valor ?? '').trim();

export const hijasDe = (texto) => textoDe(texto).split('|').map(textoDe).filter(Boolean);

const tresNiveles = (fila, prefijo) => [1, 2, 3].map((nivel) => textoDe(fila[`${prefijo}${nivel}`]));

// De Remedy llega entera; la consulta del CSV solo trae tres niveles, que son los de producto
export const categorizacionDe = (fila) => ('PRODUCTTIER1' in fila
  ? { product: tresNiveles(fila, 'PRODUCTTIER'), productName: textoDe(fila.PRODUCTNAME), operational: textoDe(fila.OPERATIONAL) }
  : { product: tresNiveles(fila, 'CATEGORIZATIONTIER'), productName: '', operational: '' });

export const movimientosDe = (auditoria) => entries(auditoria)
  .map((entrada) => ({ completa: entrada.at.trim(), encaje: entrada.text.trim().match(MOVIMIENTO) }))
  .filter(({ encaje }) => encaje)
  .sort((a, b) => a.completa.localeCompare(b.completa) || ORDEN_DEL_INSTANTE[a.encaje[1]] - ORDEN_DEL_INSTANTE[b.encaje[1]])
  .map(({ completa, encaje: [, campo, antes, despues] }) => ({ completa, campo, antes: antes.trim(), despues: despues.trim() }));

export const primero = (movimientos, campo, actual) => movimientos.find((movimiento) => movimiento.campo === campo)?.antes ?? actual;

// salir de un estado le quita su motivo
export const tras = (actual, campo, despues) => (campo === 'Status'
  ? { ...actual, status: despues, reason: actual.status === despues ? actual.reason : '' }
  : { ...actual, who: despues });

// Cada cambio de estado o de responsable, con cómo estaba y cómo queda, reconstruido hacia delante desde el primer
// valor conocido de cada campo. Sin ningún cambio de responsable no se sabe de quién era: who va null. El motivo
// (Status_Reason) no es un paso aparte: va con el cambio de estado del mismo instante.
export const historialDeEstado = (auditoria, estado) => {
  const movimientos = movimientosDe(auditoria);
  const conResponsable = movimientos.some((movimiento) => movimiento.campo === 'Assignee');
  let actual = { status: primero(movimientos, 'Status', estado), who: conResponsable ? primero(movimientos, 'Assignee') : null, reason: primero(movimientos, 'Status_Reason', '') };
  const pasos = [];
  for (const { completa, campo, despues } of movimientos) {
    const desde = actual;
    actual = campo === 'Status_Reason' ? { ...actual, reason: despues } : tras(actual, campo, despues);
    if (campo !== 'Status_Reason') pasos.push({ completa, at: alMinuto(completa), from: desde, to: actual });
    else if (pasos.at(-1)?.completa === completa) pasos.at(-1).to = actual;
  }
  return pasos.map(({ completa, ...paso }) => paso);
};
