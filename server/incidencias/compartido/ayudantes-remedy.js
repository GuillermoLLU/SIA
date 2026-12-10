import { textoDe } from './ayudantes-issue.js';
import { CADA_MS, DIA_MS } from './constantes-remedy.js';
import { ABIERTAS, DIAS_DE_RESUELTAS, GRUPO, HECHAS } from './constantes.js';

const conCeros = (numero, cifras = 2) => String(numero).padStart(cifras, '0');

// la fecha ISO de la API, en la hora local de la consulta («2026-12-01 09:00:00.000»)
export const horaLocal = (iso) => {
  const fecha = new Date(iso || '');
  if (Number.isNaN(fecha.getTime())) return '';
  return `${fecha.getFullYear()}-${conCeros(fecha.getMonth() + 1)}-${conCeros(fecha.getDate())} ${conCeros(fecha.getHours())}:${conCeros(fecha.getMinutes())}:${conCeros(fecha.getSeconds())}.${conCeros(fecha.getMilliseconds(), 3)}`;
};

// «In Progress» → IN_PROGRESS, como en la consulta
export const comoEnLaConsulta = (valor) => textoDe(valor).toUpperCase().replaceAll(' ', '_');

// un motivo de estado de Remedy («Third Party Vendor Action Reqd», «Customer Follow-Up Required») como en la consulta
// («THIRD_PARTY_VENDOR_ACTION_REQD», «CUSTOMER_FOLLOW_UP_REQUIRED»): lo que no es letra ni número, un guion bajo
export const motivoComoEnLaConsulta = (valor) => textoDe(valor).toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');

// «fecha - quién - texto | …», como WORKLOG_DETAIL (de la más reciente a la más antigua) y AUDIT_DETAIL (al revés)
export const detalle = (entradas, recientesPrimero) => entradas
  .filter((entrada) => entrada.at)
  .sort((a, b) => (recientesPrimero ? b.at.localeCompare(a.at) : a.at.localeCompare(b.at)))
  .map((entrada) => `${horaLocal(entrada.at)} - ${textoDe(entrada.who)} - ${textoDe(entrada.text)}`)
  .join(' | ');

// desde el principio del día de hace una semana, como las resueltas que guarda la foto del CSV
export const desdeLaSemana = (ahora) => {
  const dia = new Date(ahora);
  dia.setDate(dia.getDate() - DIAS_DE_RESUELTAS);
  dia.setHours(0, 0, 0, 0);
  return dia.toISOString();
};

// desde hace unos días, contados desde ahora (en milisegundos)
export const desdeHace = (ahora, dias) => new Date(ahora - dias * DIA_MS).toISOString();

// las del grupo resueltas o cerradas desde una fecha: los antecedentes que se pueden buscar
export const consultaDeResueltas = (desde) => `'Assigned Group' = "${GRUPO}" AND ('Status' = "Resolved" OR 'Status' = "Closed") AND 'Last Resolved Date' >= "${desde}"`;

export const consultaDeLaFoto = (desde) => `'Assigned Group' = "${GRUPO}" AND ('Status' < "Resolved" OR 'Last Resolved Date' >= "${desde}")`;

export const porNumeros = (numeros, campo) => numeros.map((numero) => `'${campo}' = "${numero.replaceAll('"', '""')}"`).join(' OR ');

export const trozos = (lista, tamano) => Array.from({ length: Math.ceil(lista.length / tamano) }, (_, n) => lista.slice(n * tamano, (n + 1) * tamano));

// las entradas de cada número, por el campo que lo lleva; los que no tienen ninguna, también
export const porNumero = (numeros, entradas, campo) => {
  const de = new Map(numeros.map((numero) => [numero, []]));
  for (const entrada of entradas) de.get(entrada[campo])?.push(entrada);
  return de;
};

// la recurrencia en Remedy: la hija (Request ID01) lo es de su padre (Request ID02)
export const familiaDe = (comoHija, comoPadre) => ({ parent: comoHija[0]?.['Request ID02'] || '', children: comoPadre.map((asociacion) => asociacion['Request ID01']) });

// De Remedy (su API REST de Helix) a la fila de la consulta que ya entiende SIA, para que su foto se mida igual que la del
// CSV. La categoría de la consulta es la de producto; además van su nombre y la operacional, que Remedy guarda en su nivel 3.
export const filaDe = (incidencia, notas, auditoria, familia) => {
  const campo = (nombre) => textoDe(incidencia[nombre]);
  const producto = (nivel) => campo(`Product Categorization Tier ${nivel}`);
  return {
    INCIDENTNUMBER: campo('Incident Number'),
    SUMMARY: campo('Description'),
    NOTES: campo('Detailed Decription'),
    TAGS: campo('TAGS'),
    PRIORITY: comoEnLaConsulta(incidencia.Priority),
    STATUS: comoEnLaConsulta(incidencia.Status),
    STATUSREASON: motivoComoEnLaConsulta(incidencia.Status_Reason),
    ASSIGNEE: campo('Assignee'),
    ASSIGNEDGROUP: campo('Assigned Group'),
    REPORTEDDATE: horaLocal(incidencia['Reported Date']),
    LASTMODIFIEDDATE: horaLocal(incidencia['Last Modified Date']),
    LASTRESOLUTIONDATE: horaLocal(incidencia['Last Resolved Date']),
    CATEGORIZATIONTIER1: producto(1),
    CATEGORIZATIONTIER2: producto(2),
    CATEGORIZATIONTIER3: producto(3),
    PRODUCTTIER1: producto(1),
    PRODUCTTIER2: producto(2),
    PRODUCTTIER3: producto(3),
    PRODUCTNAME: campo('Product Name'),
    OPERATIONAL: campo('Categorization Tier 3'),
    SERVICETYPE: campo('Service Type'),
    PARENT: familia.parent,
    CHILDREN: familia.children.join('|'),
    RESOLUTION: campo('Resolution'),
    VENDORTICKETNUMBER: campo('Vendor Ticket Number'),
    CHILDREQUEST: campo('Child Request'),
    LINKREMEDY: '',
    AUDIT_DETAIL: detalle(auditoria.map((cambio) => ({ at: cambio['Create Date'], who: cambio.User, text: cambio.Log })), false),
    WORKLOG_DETAIL: detalle(notas.map((nota) => ({ at: nota['Submit Date'], who: nota['Work Log Submitter'], text: nota['Detailed Description'] })), true),
  };
};

// como en la del CSV: las abiertas y las resueltas o cerradas
export const cuentaEnLaFoto = (issue) => ABIERTAS.has(issue.status) || HECHAS.has(issue.status);

export const vigente = (leida, clave, ahora) => leida?.clave === clave && ahora - leida.at < CADA_MS;
