import { FORMS } from '../../remedy/client.js';
import { consultaDeLaFoto, consultaDeResueltas, cuentaEnLaFoto, desdeHace, desdeLaSemana, familiaDe, filaDe, porNumero, porNumeros, trozos, vigente } from './ayudantes-remedy.js';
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

// Escribir en Remedy: cambiar los campos de una incidencia, añadirle una nota de trabajo o relacionarla como hija de su
// padre (la recurrencia, «Duplicate of»); después, la foto caduca,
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
    relacionar: (hija, padre) => escribir(() => remedy.relate(hija, padre)),
  };
};

// Lo que se lee de Remedy al momento, sin la foto: las relaciones de unas incidencias (Map id → { parent, children }, o
// null sin conexión: antes de relacionar hay que verlas al día); unas incidencias por su número, con sus notas y su
// familia (Map id → issue, sin las que no existen; vacío sin conexión), las de un grupo que la foto no tiene; y las
// resueltas o cerradas del grupo de los últimos días, con su familia (null sin conexión), los antecedentes que se pueden
// buscar: la foto solo guarda las de la última semana. Las resueltas valen 5 minutos por conexión y periodo.
export const lecturaDeRemedy = (remedy, ahora = Date.now) => {
  let resueltas = null;
  return {
    relaciones: async (numeros) => (remedy.connection() ? familias(remedy, numeros) : null),
    async incidencias(numeros) {
      if (!remedy.connection()) return new Map();
      const [incidencias, notas, familia] = await Promise.all([porIncidencia(remedy, FORMS.INCIDENT, numeros), porIncidencia(remedy, FORMS.WORKLOG, numeros), familias(remedy, numeros)]);
      return new Map(numeros.filter((numero) => incidencias.get(numero).length)
        .map((numero) => [numero, issueDe(filaDe(incidencias.get(numero)[0], notas.get(numero), [], familia.get(numero)))]));
    },
    async resueltas(dias) {
      const clave = remedy.connection();
      if (!remedy.connection()) return null;
      if (resueltas?.dias !== dias || !vigente(resueltas, clave, ahora())) {
        const halladas = await remedy.search(FORMS.INCIDENT, consultaDeResueltas(desdeHace(ahora(), dias)));
        const familia = await familias(remedy, halladas.map((incidencia) => incidencia['Incident Number']));
        resueltas = { clave, dias, at: ahora(), issues: halladas.map((incidencia) => issueDe(filaDe(incidencia, [], [], familia.get(incidencia['Incident Number'])))) };
      }
      return resueltas.issues;
    },
  };
};
