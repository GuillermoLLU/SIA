import { numero } from '../compartido/ayudantes-formato.js';

const cifras = (cuentas) => (cuentas.inserted || cuentas.updated
  ? `Informe actualizado: ${numero(cuentas.inserted)} nuevas y ${numero(cuentas.updated)} actualizadas.`
  : 'Informe actualizado: sin cambios desde la última vez.');

export const avisoDeLaActualizacion = (cuentas, datos) => `${cifras(cuentas)}${datos?.meta.jira?.message ? ` Jira: ${datos.meta.jira.message}` : ''}`;
