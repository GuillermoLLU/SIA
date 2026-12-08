import { FORMS } from '../../remedy/client.js';
import { filasDelCatalogo } from './ayudantes-categorizacion.js';
import { consultaDeLaFoto, cuentaEnLaFoto, desdeLaSemana, familiaDe, filaDe, porNumero, porNumeros, trozos } from './ayudantes-remedy.js';
import { CAMPOS_DE_PRODUCTO, CAMPOS_OPERACIONALES, CATALOGOS_CADA_MS } from './constantes-categorizacion.js';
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

// Los catálogos de categorización de Remedy → () => { product, operational } (sus filas, con '' en lo vacío), o null sin
// conexión. Apenas cambian: se leen una vez por hora y conexión.
export const catalogosDeRemedy = (remedy, ahora = Date.now) => {
  let leidos = null;
  return async () => {
    const clave = remedy.connection();
    if (!clave) return null;
    if (leidos?.clave !== clave || ahora() - leidos.at >= CATALOGOS_CADA_MS) {
      const [producto, operacional] = await Promise.all([remedy.search(FORMS.PRODUCT_CATALOG), remedy.search(FORMS.OPERATIONAL_CATALOG)]);
      leidos = { clave, at: ahora(), catalogo: { product: filasDelCatalogo(producto, CAMPOS_DE_PRODUCTO), operational: filasDelCatalogo(operacional, CAMPOS_OPERACIONALES) } };
    }
    return leidos.catalogo;
  };
};
