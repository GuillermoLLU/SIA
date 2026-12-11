import { FORMS } from '../../remedy/client.js';
import { consultaDeLaFoto, cuentaEnLaFoto, desdeLaSemana, familiaDe, filaDe, porNumero, porNumeros, trozos } from './ayudantes-remedy.js';
import { TROZO } from './constantes-remedy.js';
import { issueDe } from './issue.js';

const porIncidencia = async (remedy, formulario, numeros, campo = 'Incident Number') => {
  const entradas = [];
  for (const trozo of trozos(numeros, TROZO)) entradas.push(...await remedy.search(formulario, porNumeros(trozo, campo)));
  return porNumero(numeros, entradas, campo);
};

const familias = async (remedy, numeros) => {
  const [comoHija, comoPadre] = await Promise.all([porIncidencia(remedy, FORMS.ASSOCIATION, numeros, 'Request ID01'), porIncidencia(remedy, FORMS.ASSOCIATION, numeros, 'Request ID02')]);
  return new Map(numeros.map((numero) => [numero, familiaDe(comoHija.get(numero), comoPadre.get(numero))]));
};

// La foto de Remedy ahora: las del grupo abiertas y las resueltas o cerradas de la última semana, con sus notas, su
// historial y su recurrencia. Remedy está al día: la hora de la foto es la de la lectura.
export const fotoDeRemedy = async (remedy, ahora) => {
  const incidencias = await remedy.search(FORMS.INCIDENT, consultaDeLaFoto(desdeLaSemana(ahora)));
  const numeros = incidencias.map((incidencia) => incidencia['Incident Number']);
  const [notas, auditoria, familia] = await Promise.all([porIncidencia(remedy, FORMS.WORKLOG, numeros), porIncidencia(remedy, FORMS.AUDIT, numeros), familias(remedy, numeros)]);
  const issues = incidencias.map((incidencia, n) => issueDe(filaDe(incidencia, notas.get(numeros[n]), auditoria.get(numeros[n]), familia.get(numeros[n]))));
  return { taken: ahora.toISOString(), issues: issues.filter(cuentaEnLaFoto) };
};

// Escribir en Remedy: cambiar los campos de una incidencia o añadirle una nota de trabajo; después, la foto caduca,
// para que lo escrito se vea ya. Sin conexión no se escribe nada y da false: con el CSV, lo hecho en SIA se queda en SIA.
export const escrituraEnRemedy = (remedy, foto) => {
  const escribir = async (hacer) => {
    if (!remedy.connection()) return false;
    await hacer();
    foto.caducar();
    return true;
  };
  return {
    cambiar: (id, valores) => escribir(() => remedy.updateIncident(id, valores)),
    anotar: (id, valores) => escribir(() => remedy.addWorklog(id, valores)),
  };
};
