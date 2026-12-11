import { conEstado } from '../../shared/con-estado.js';
import { csvReader } from '../../shared/csv.js';
import { ABIERTAS, DIAS_DE_RESUELTAS, GRUPO, HECHAS } from '../compartido/constantes.js';
import { issueDe } from '../compartido/issue.js';
import { COLUMNAS, DIAS_DE_LECTURA } from './constantes.js';

export const diaAntes = (fecha, dias) => {
  const dia = new Date(fecha);
  dia.setDate(dia.getDate() - dias);
  return `${dia.getFullYear()}-${String(dia.getMonth() + 1).padStart(2, '0')}-${String(dia.getDate()).padStart(2, '0')}`;
};

export const comprobarColumnas = (fila) => {
  const faltan = COLUMNAS.filter((columna) => !(columna in fila));
  if (faltan.length) throw conEstado(400, `Ese CSV no es el de la consulta de incidencias: le falta ${faltan.join(', ')}.`);
};

export const masReciente = (ultimo, issue) => [ultimo, issue.reported, issue.modified, issue.resolved].sort().at(-1);

export const cuenta = (issue, desde) => ABIERTAS.has(issue.status) || (HECHAS.has(issue.status) && issue.resolved >= desde);

export const crearFotoDelCsv = (ahora) => {
  const issues = [];
  const desde = diaAntes(ahora, DIAS_DE_LECTURA);
  const leido = { ultimo: '' };
  const anadir = (fila) => {
    comprobarColumnas(fila);
    if (fila.ASSIGNEDGROUP.trim() !== GRUPO) return;
    const issue = issueDe(fila);
    leido.ultimo = masReciente(leido.ultimo, issue);
    if (cuenta(issue, desde)) issues.push(issue);
  };
  const cerrar = () => {
    if (!leido.ultimo) throw conEstado(400, `Ese CSV no tiene incidencias del grupo ${GRUPO}.`);
    const hora = leido.ultimo.replaceAll(' ', 'T');
    const resueltasDesde = diaAntes(hora, DIAS_DE_RESUELTAS);
    return { taken: new Date(hora).toISOString(), issues: issues.filter((issue) => ABIERTAS.has(issue.status) || issue.resolved >= resueltasDesde) };
  };
  return { anadir, cerrar };
};

export const intentar = (hacer) => {
  try {
    hacer();
    return null;
  } catch (error) {
    return error;
  }
};

export const fotoDelCsv = async (trozos, ahora) => {
  const foto = crearFotoDelCsv(ahora);
  const lector = csvReader(foto.anadir);
  let fallo;
  for await (const trozo of trozos) fallo ??= intentar(() => lector.push(trozo));
  fallo ??= intentar(() => lector.end());
  if (fallo) throw fallo;
  return foto.cerrar();
};
