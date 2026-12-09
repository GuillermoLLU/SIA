// Las reglas de los escalados (dominio puro): crear uno, unirla o vincularla al de su grupo, y lo que se hace cuando su
// Jira se resuelve (el diagnóstico, o reabrirlo). Si una incidencia de su grupo de recurrencia ya está escalada (su número
// de proveedor lleva una clave de Jira), no se vuelve a escalar: se vincula a ese Jira.
import { descartado, jiraKeys } from '../../shared/jira.js';
import { carta, idiomaDe } from './ayudantes-carta.js';
import { conEtiqueta } from './ayudantes-etiquetas.js';
import { AVISO, BUG_DEL_SISTEMA, CLAVE_DE_JIRA, DE_PROVEEDOR, ETIQUETA_N3, INCIDENCIA_DE_REMEDY, LINEA_DE_JIRA, MAX_PROVEEDOR, NIVEL_N3, NOMBRE_ABIERTO, NOMBRE_DE_PRODUCTO_SIMULADO, PENDIENTE, TIPOS_DE_PETICION,
  PREFIJO_DEL_TICKET, REABRIR } from './constantes-escalados.js';

// Solo se vincula a un escalado vivo: uno en estado final (de la categoría terminada de Jira, con fecha de resolución,
// o descartado o cancelado) no recibe más incidencias; si el problema sigue, se escala de nuevo. jira: su detalle
export const esFinal = (jira) => Boolean(jira) && (jira.done || Boolean(jira.resolved) || descartado(jira.status));
export const textoDeFinal = (clave, estado) => `${clave} está en un estado final (${estado || 'cerrado'}): solo se vincula a un escalado vivo. Si el problema sigue, escala de nuevo.`;

// ¿Ya lleva esa clave en su número de proveedor?
export const lleva = (issue, clave) => jiraKeys(issue?.vendorTicket).includes(clave);

// Los escalados de su grupo: los Jira de las demás del grupo (las que se conocen, con su número de proveedor)
// → [{ key, from: [{ id, status }], linked }], por orden de aparición
export const escaladosDelGrupo = (issue, miembros) => {
  const porClave = new Map();
  for (const m of miembros) {
    if (m.id === issue.id) continue;
    for (const clave of jiraKeys(m.vendorTicket)) {
      if (!porClave.has(clave)) porClave.set(clave, { key: clave, from: [], linked: lleva(issue, clave) });
      porClave.get(clave).from.push({ id: m.id, status: m.status });
    }
  }
  return [...porClave.values()];
};

// El número de proveedor con la clave delante; si con lo que tenía no cabe, solo la clave
export const numeroDeProveedorCon = (actual, clave) => {
  const antes = String(actual ?? '').trim();
  if (!antes) return clave;
  const los2 = `${clave}; ${antes}`;
  return los2.length <= MAX_PROVEEDOR ? los2 : clave;
};

// Unirla a un escalado, en Remedy: la clave en su número de proveedor y Pendiente de proveedor. Una Resuelta (unida
// por la causa raíz, desde Escalar) se queda como está: solo cambia su número de proveedor
export const valoresDeVincular = (issue, clave) => ({ 'Vendor Ticket Number': numeroDeProveedorCon(issue.vendorTicket, clave),
  ...(issue.status === 'RESOLVED' ? {} : { Status: PENDIENTE, Status_Reason: DE_PROVEEDOR }) });
// Crear un escalado: Pendiente de proveedor (una Resuelta, escalada por la causa raíz, sigue Resuelta: null)
export const valoresDeEscalar = (issue) => (issue.status === 'RESOLVED' ? null : { Status: PENDIENTE, Status_Reason: DE_PROVEEDOR });

// El ticket al que se une desde Escalar, como lo escribe el técnico (con prefijos como «ITD:») → { key, jira: si es de
// Jira } o null si no es uno solo y válido: de Jira (PROYECTO-número) o una incidencia de Remedy, que no se comenta
export const ticketDe = (escrito) => {
  const partes = String(escrito ?? '').toUpperCase().replace(PREFIJO_DEL_TICKET, ' ').split(/[\s,;|]+/).filter(Boolean);
  if (partes.length !== 1) return null;
  const [clave] = partes;
  const jira = CLAVE_DE_JIRA.test(clave);
  return jira || INCIDENCIA_DE_REMEDY.test(clave) ? { key: clave, jira } : null;
};

// La nota [ACTUALIZAR ESCALADO] al vincularla al de su grupo: a qué Jira, por qué incidencias del grupo y, si lo que
// tenía no cabe junto a la clave, lo que tenía
export const notaDeVincular = (escalado, antes = '') => {
  const ids = escalado.from.map((f) => f.id);
  const tenia = String(antes).trim();
  const guardado = tenia && numeroDeProveedorCon(tenia, escalado.key) === escalado.key ? ` Número de proveedor anterior: ${tenia}.` : '';
  return `Vinculada al escalado ${escalado.key}, el de su grupo de recurrencia (${ids.length === 1 ? 'lo lleva' : 'lo llevan'} ${ids.join(', ')}): no se vuelve a escalar.${guardado}`;
};

// El comentario para el Jira: que hay una incidencia más esperando
export const comentarioParaJira = (issue, nombreDelCentro = '') => {
  const centro = nombreDelCentro ? ` (${nombreDelCentro})` : issue.center ? ` (centro ${issue.center})` : '';
  return `Se vincula ${issue.id}${centro}: mismo problema, del mismo grupo de recurrencia en Remedy. ${issue.text ?? ''}`.trim();
};

// El aviso al centro, como nota pública en forma de carta, en el idioma de su nota de apertura: al crear el escalado
// (como: 'nuevo', a: a quién) o al unirla a uno que ya existe (como: 'actualizar', clave). Una Resuelta, escalada por la
// causa raíz, no queda pendiente: null
export const avisoAlCentro = (issue, { como, a = '', clave = '' }) => {
  if (issue.status === 'RESOLVED') return null;
  const idioma = idiomaDe(issue.notes);
  return carta(idioma, AVISO[idioma][como](issue.id, como === 'nuevo' ? a : clave));
};

// La nota [NUEVO ESCALADO]: a quién, la prioridad del Jira y el motivo. f: lo confirmado en Escalar
export const notaDeNuevoEscalado = (f) => {
  const a = f.target.trim() || (f.dest === 'other' ? f.destOther.trim() : f.dest.trim());
  return `Escalada a ${a}${f.jiraPriority.trim() ? ` (prioridad del Jira: ${f.jiraPriority.trim()})` : ''}. ${f.reason.trim()}`;
};

// Al crear un escalado nuevo, la nota [ANTECEDENTES] se completa con lo buscado en Jira al escalar: los escalados
// parecidos que encontró (ninguno del mismo problema: por eso se escala de nuevo) o ninguno. claves: separadas por comas
export const lineaDeJira = (claves) => {
  const lista = [...new Set(String(claves ?? '').split(',').map((k) => k.trim()).filter(Boolean))];
  if (!lista.length) return `${LINEA_DE_JIRA} ningún escalado del mismo problema.`;
  return `${LINEA_DE_JIRA} ${lista.length === 1 ? 'un escalado parecido' : `${lista.length} escalados parecidos`} (${lista.join(', ')}), ninguno del mismo problema: se crea uno nuevo.`;
};
// el texto de la nota con esa línea (si ya la tenía, de otro escalado, se cambia)
export const conLineaDeJira = (texto, linea) => {
  const resto = String(texto ?? '').split('\n').filter((l) => !l.startsWith(LINEA_DE_JIRA)).join('\n').trim();
  return resto ? `${resto}\n${linea}` : linea;
};

// Escalada a un N3 (desarrollo), o unida a un escalado de un N3: la etiqueta ITD y, si no es una petición, bug del
// sistema, con el nombre de producto simulado → los valores para Remedy, o null si no es un N3
export const valoresDeN3 = (nivel, peticion, etiquetas) => (String(nivel ?? '').trim() === NIVEL_N3
  ? { TAGS: conEtiqueta(etiquetas, ETIQUETA_N3), ...(peticion ? {} : { 'Categorization Tier 3': BUG_DEL_SISTEMA, 'Product Name': NOMBRE_DE_PRODUCTO_SIMULADO }) }
  : null);

// Reabrir un escalado resuelto: la transición que se llama «Reabrir»/«Reopen»; si no, la que va a uno por hacer (mejor
// uno de los de siempre: abierto, backlog…); si no, a uno en curso; o null
export const transicionDeReabrir = (transiciones) => transiciones.find((t) => REABRIR.test(t.name))
  || transiciones.find((t) => t.to.category === 'new' && NOMBRE_ABIERTO.test(t.to.name))
  || transiciones.find((t) => t.to.category === 'new')
  || transiciones.find((t) => t.to.category === 'indeterminate') || null;

// El comentario de cierre: el último comentario del Jira (en el detalle, el más reciente primero), o null
export const comentarioDeCierre = (jira) => jira?.comments?.[0] ?? null;
// El diagnóstico de un escalado empieza «Diagnóstico del escalado de <Jira>: »; se pone si no lo lleva
const prefijo = (clave) => `Diagnóstico del escalado de ${clave}: `;
export const conPrefijo = (clave, texto) => {
  const t = String(texto ?? '').trim();
  return t.toLowerCase().startsWith(prefijo(clave).trim().toLowerCase()) ? t : `${prefijo(clave)}${t}`;
};
// El que se propone, para retocarlo: con el comentario de cierre del Jira
export const diagnosticoDelJira = (jira, clave = jira?.key) => (jira ? `${prefijo(clave)}${comentarioDeCierre(jira)?.text ?? ''}` : '');

// si es un ticket de petición de servicio, por su tipo tal cual
export const esPeticion = (tipo) => TIPOS_DE_PETICION.has(tipo?.trim());
