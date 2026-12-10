// El Remedy falso: los formularios de Helix ITSM que usa SIA, con lo que cada
// persona puede leer y escribir. Dominio puro: trabaja sobre `data`
// ({ seq, incidents, worklogs, audit }) y quien lo usa la guarda.
//
// - Incidencias (HPD:IncidentInterface): se leen y se cambian el estado y su
//   motivo, el asignado, el nº de ticket de proveedor y la resolución. SIA nunca
//   crea una incidencia de cero.
// - Notas de trabajo (HPD:WorkLog): se leen y se añaden, internas o públicas.
// - Historial (HPD:HelpDesk_AuditLogSystem): solo lectura; cada cambio de un
//   campo deja una entrada con quién y cuándo, como en Remedy.
// - Catálogos de categorización, de producto y operacional: solo lectura; la
//   categorización de una incidencia tiene que ser una de sus combinaciones. Los
//   nombres de sus formularios están por confirmar con la API real.
// - Relaciones (HPD:Associations): la recurrencia, una incidencia hija de su
//   padre («Duplicate of»). Se leen y se añaden; una hija tiene una sola padre,
//   y la padre no es a su vez hija de otra (la padre es la primera que nació).
//   Su formulario y sus campos, por confirmar con la API real.
//
// Permisos por persona (access): 'write' lee y escribe, 'read' solo lee y
// 'none' no ve nada. Un rechazo sale como lo daría Remedy (errors.js).
import { remedyError } from './errors.js';
import { compile, sorter, equalsAny } from './qualification.js';
import { OPERATIONAL_CATEGORIES } from './catalog.js';

export const INCIDENT = 'HPD:IncidentInterface';
export const WORKLOG = 'HPD:WorkLog';
export const AUDIT = 'HPD:HelpDesk_AuditLogSystem';
export const PRODUCT_CATALOG = 'PCT:Product Catalog';
export const OPERATIONAL_CATALOG = 'CFG:Operational Catalog';
export const ASSOCIATION = 'HPD:Associations';
export const DUPLICATE_OF = 'Duplicate of';   // la hija (Request ID01) es recurrencia de su padre (Request ID02)
const ASSOCIATION_FIELDS = new Set(['Request ID01', 'Request ID02', 'Association Type01']);
export const PRODUCT_FIELDS = ['Product Categorization Tier 1', 'Product Categorization Tier 2', 'Product Categorization Tier 3', 'Product Name'];
// la categorización operacional es una sola categoría; Remedy la guarda en su nivel 3
export const OPERATIONAL_FIELDS = ['Categorization Tier 3'];

export const STATUSES = ['New', 'Assigned', 'In Progress', 'Pending', 'Resolved', 'Closed', 'Cancelled'];
// Los motivos con los que una incidencia queda Pendiente (los de Métricas:
// del centro o cliente y de un tercero). «Acc. de proveedor externo» es
// Third Party Vendor Action Reqd.
export const PENDING_REASONS = [
  'Client Action Required', 'Client Hold', 'Customer Follow-Up Required', 'Local Site Action Required', 'Request Information',
  'Third Party Vendor Action Reqd', 'Supplier Delivery', 'Purchase Order Approval', 'Escalated according to procedure',
  'Request SSGG', 'Infrastructure Change',
];
// Los de resolución que traen las exportaciones (Power BI, la consulta)
export const RESOLUTION_REASONS = [
  'No Further Action Required', 'Resolved by Original Incident', 'Temporary Corrective Action', 'Automated Resolution Reported',
  'No Longer a Causal CI', 'Future Enhancement', 'Monitoring Incident', 'Infrastructure Change Created',
];
// Un motivo como lo guarda Remedy: las exportaciones lo traen como código («THIRD_PARTY_VENDOR_ACTION_REQD»); si es uno
// de los conocidos, su nombre en Remedy («Third Party Vendor Action Reqd»); si no, tal cual
const reasonKey = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]+/g, '_');
const KNOWN_REASONS = new Map([...PENDING_REASONS, ...RESOLUTION_REASONS].map((r) => [reasonKey(r), r]));
export const reasonLabel = (s) => (s == null ? s : KNOWN_REASONS.get(reasonKey(s)) ?? s);
// los datos con los motivos como los guarda Remedy (los cargados antes de esto los traían como código) → cuántos cambian
export const withReasonLabels = (data) => {
  let changed = 0;
  for (const i of data.incidents) {
    const label = reasonLabel(i.Status_Reason);
    if (label !== i.Status_Reason) { i.Status_Reason = label; changed += 1; }
  }
  return changed;
};
export const VIEW_ACCESS = ['Internal', 'Public'];
const ENUMS = { Status: STATUSES };
// (TAGS, Service Type y Assigned Group: los traspasos a otro equipo)
const EDITABLE = new Set(['Status', 'Status_Reason', 'Assignee', 'Vendor Ticket Number', 'Resolution', 'Description', 'TAGS', 'Service Type', 'Assigned Group', ...PRODUCT_FIELDS, ...OPERATIONAL_FIELDS]);
const NOTE_FIELDS = new Set(['Incident Number', 'Description', 'Detailed Description', 'View Access', 'Work Log Type']);
const VENDOR_MAX = 50;   // lo que admite el campo en Remedy
export const SUMMARY_MAX = 100;   // el resumen (Description), como en Helix

const ID = { [INCIDENT]: 'Request ID', [WORKLOG]: 'Work Log ID', [AUDIT]: 'Request ID', [PRODUCT_CATALOG]: 'Request ID', [OPERATIONAL_CATALOG]: 'Request ID', [ASSOCIATION]: 'Association ID' };
const PREFIX = { [INCIDENT]: '', [WORKLOG]: 'WLG', [AUDIT]: 'AUD', [PRODUCT_CATALOG]: 'PCT', [OPERATIONAL_CATALOG]: 'OPC', [ASSOCIATION]: 'ASC' };

// sin catálogos: los monta la carga (seed.js) o, si faltan, createRemedy con lo que haya
export const emptyData = () => ({ seq: 0, incidents: [], worklogs: [], audit: [] });

// el siguiente id de un formulario, de 15 caracteres como los de Remedy
export const nextId = (data, form) => `${PREFIX[form]}${String(++data.seq).padStart(15 - PREFIX[form].length, '0')}`;

const blank = (v) => v === undefined || v === null || String(v).trim() === '';
// el nombre de producto simulado que pone SIA al escalar a un N3 (server/issues/escalate.js N3_CATEGORIZATION)
export const MOCK_PRODUCT_NAME = 'GESTION';
const combo = (row, fields) => fields.map((f) => (blank(row[f]) ? null : String(row[f]).trim()));
const sameCombo = (a, b) => a.every((v, i) => v === b[i]);

// Un catálogo con las combinaciones que hay en las incidencias (sin repetir ni vacías):
// el falso no tiene otro de dónde sacarlo
export const catalogOf = (data, form, fields) => {
  const seen = [];
  for (const i of data.incidents) {
    const c = combo(i, fields);
    if (c.some((v) => v !== null) && !seen.some((x) => sameCombo(x, c))) seen.push(c);
  }
  return seen.map((c) => ({ 'Request ID': nextId(data, form), ...Object.fromEntries(fields.map((f, k) => [f, c[k]])), Status: 'Enabled' }));
};

// El catálogo operacional lleva además las categorías de Remedy que no use ninguna incidencia (catalog.js)
export const withOperationalCategories = (data, catalog) => {
  const known = new Set(catalog.map((e) => e['Categorization Tier 3']));
  return [...catalog, ...OPERATIONAL_CATEGORIES.filter((c) => !known.has(c)).map((c) => ({
    'Request ID': nextId(data, OPERATIONAL_CATALOG), 'Categorization Tier 3': c, Status: 'Enabled',
  }))];
};
const pick = (values, fields) => (fields ? Object.fromEntries(fields.map((f) => [f, values[f] ?? null])) : { ...values });

export const createRemedy = (data, { now = () => new Date() } = {}) => {
  // sin catálogos (datos de antes, o de prueba): se montan con lo que hay
  data.productCatalog ??= catalogOf(data, PRODUCT_CATALOG, PRODUCT_FIELDS);
  data.operationalCatalog = withOperationalCategories(data, data.operationalCatalog ?? catalogOf(data, OPERATIONAL_CATALOG, OPERATIONAL_FIELDS));
  data.associations ??= [];   // los datos de antes de las relaciones
  const rows = (form) => {
    const all = { [INCIDENT]: data.incidents, [WORKLOG]: data.worklogs, [AUDIT]: data.audit,
      [PRODUCT_CATALOG]: data.productCatalog, [OPERATIONAL_CATALOG]: data.operationalCatalog, [ASSOCIATION]: data.associations }[form];
    if (!all) throw remedyError('NO_FORM', form);
    return all;
  };
  const readable = (user, form) => {
    const all = rows(form);
    if (user.access !== 'read' && user.access !== 'write') throw remedyError('NO_READ', form);
    return all;
  };
  const writable = (user, form) => {
    const all = readable(user, form);
    if (user.access !== 'write') throw remedyError('NO_WRITE', form);
    return all;
  };
  const find = (form, all, id) => {
    const row = all.find((r) => r[ID[form]] === id);
    if (!row) throw remedyError('NOT_FOUND', id);
    return row;
  };

  // Cómo queda una incidencia con values, o el rechazo de Remedy
  const validate = (before, values) => {
    const after = { ...before, ...values };
    // Un cambio de estado sin motivo deja el motivo vacío: el anterior era del estado de antes
    if ('Status' in values && values.Status !== before.Status && !('Status_Reason' in values)) after.Status_Reason = null;
    if (!STATUSES.includes(after.Status)) throw remedyError('BAD_VALUE', 'Status');
    if (after.Status === 'Pending') {
      if (blank(after.Status_Reason)) throw remedyError('REQUIRED', 'Status_Reason');
      if (!PENDING_REASONS.includes(after.Status_Reason)) throw remedyError('BAD_VALUE', 'Status_Reason');
    }
    // En curso, como en Helix, es de alguien
    if (after.Status === 'In Progress' && blank(after.Assignee)) throw remedyError('REQUIRED', 'Assignee');
    if (after.Status === 'Resolved' && blank(after.Resolution)) throw remedyError('REQUIRED', 'Resolution');
    if (String(after['Vendor Ticket Number'] ?? '').length > VENDOR_MAX) throw remedyError('BAD_VALUE', 'Vendor Ticket Number');
    if ('Description' in values) {
      if (blank(after.Description)) throw remedyError('REQUIRED', 'Description');
      if (String(after.Description).length > SUMMARY_MAX) throw remedyError('BAD_VALUE', 'Description');
    }
    // la categorización que se cambia tiene que estar en su catálogo. Simulación: el nombre de producto GESTION (el que
    // pone SIA al escalar a N3 hasta leerlo de Remedy) vale con cualquier producto del catálogo
    const mockName = after['Product Name'] === MOCK_PRODUCT_NAME;
    for (const [fields, catalog, name] of [[PRODUCT_FIELDS, data.productCatalog, 'Product Categorization'], [OPERATIONAL_FIELDS, data.operationalCatalog, 'Operational Categorization']]) {
      const checked = mockName && fields === PRODUCT_FIELDS ? fields.slice(0, -1) : fields;
      if (fields.some((f) => f in values) && !catalog.some((e) => sameCombo(combo(e, checked), combo(after, checked)))) throw remedyError('BAD_VALUE', name);
    }
    return after;
  };

  // La recurrencia: child (Request ID01) es hija de parent (Request ID02). La hija no tiene
  // ya padre ni hijas, y la padre no es hija de otra; queda en el historial de la hija.
  const incident = (number) => data.incidents.find((i) => i['Incident Number'] === number);
  const parentOf = (number) => data.associations.find((a) => a['Request ID01'] === number && a['Association Type01'] === DUPLICATE_OF);
  const relate = (user, all, values) => {
    const denied = Object.keys(values).find((f) => !ASSOCIATION_FIELDS.has(f));
    if (denied) throw remedyError('NO_WRITE', denied);
    const { 'Request ID01': child, 'Request ID02': parent, 'Association Type01': type = DUPLICATE_OF } = values;
    if (type !== DUPLICATE_OF) throw remedyError('BAD_VALUE', 'Association Type01');
    for (const [f, v] of [['Request ID01', child], ['Request ID02', parent]]) {
      if (blank(v)) throw remedyError('REQUIRED', f);
      if (!incident(v)) throw remedyError('BAD_VALUE', f);
    }
    if (child === parent || parentOf(child) || data.associations.some((a) => a['Request ID02'] === child)) throw remedyError('BAD_VALUE', 'Request ID01');
    if (parentOf(parent)) throw remedyError('BAD_VALUE', 'Request ID02');
    const id = nextId(data, ASSOCIATION);
    const at = now().toISOString();
    all.push({ 'Association ID': id, 'Request ID01': child, 'Request ID02': parent, 'Association Type01': type, Submitter: user.login, 'Create Date': at });
    const row = incident(child);
    data.audit.push({
      'Request ID': nextId(data, AUDIT), 'Original Request ID': row['Request ID'], 'Incident Number': child,
      'Fields Changed': type, Log: `${type}:  → ${parent}`, User: user.login, 'Create Date': at,
    });
    return id;
  };

  return {
    // → [values] de las que cumplen q, ordenadas y paginadas; fields: solo esos campos
    search(user, form, { q, fields, sort, offset = 0, limit } = {}) {
      let found = readable(user, form);
      const any = q && equalsAny(q);
      if (any) found = found.filter((r) => any.values.has(r[any.field]));
      else if (q) found = found.filter(compile(q, ENUMS));
      if (sort) found = [...found].sort(sorter(sort, ENUMS));
      return found.slice(offset, limit === undefined ? undefined : offset + limit).map((v) => pick(v, fields));
    },
    get: (user, form, id, fields) => pick(find(form, readable(user, form), id), fields),

    // Cambiar campos de una incidencia; cada campo que cambia queda en el historial
    update(user, form, id, values) {
      const all = writable(user, form);
      if (form !== INCIDENT) throw remedyError('NO_WRITE', form);
      const row = find(form, all, id);
      const denied = Object.keys(values).find((f) => !EDITABLE.has(f));
      if (denied) throw remedyError('NO_WRITE', denied);
      const after = validate(row, values);
      const at = now().toISOString();
      const changed = Object.keys(after).filter((f) => (after[f] ?? null) !== (row[f] ?? null));
      for (const f of changed) {
        data.audit.push({
          'Request ID': nextId(data, AUDIT), 'Original Request ID': row['Request ID'], 'Incident Number': row['Incident Number'],
          'Fields Changed': f, Log: `${f}: ${row[f] ?? ''} → ${after[f] ?? ''}`, User: user.login, 'Create Date': at,
        });
      }
      if (!changed.length) return;
      Object.assign(row, after, { 'Last Modified Date': at, 'Last Modified By': user.login });
      if (changed.includes('Status') && row.Status === 'Resolved') row['Last Resolved Date'] = at;
    },

    // Añadir una nota de trabajo o una relación a una incidencia → su id
    create(user, form, values) {
      const all = writable(user, form);
      if (form === ASSOCIATION) return relate(user, all, values);
      if (form !== WORKLOG) throw remedyError('NO_WRITE', form);
      const denied = Object.keys(values).find((f) => !NOTE_FIELDS.has(f));
      if (denied) throw remedyError('NO_WRITE', denied);
      if (blank(values['Incident Number'])) throw remedyError('REQUIRED', 'Incident Number');
      if (!data.incidents.some((i) => i['Incident Number'] === values['Incident Number'])) throw remedyError('BAD_VALUE', 'Incident Number');
      if (blank(values['Detailed Description'])) throw remedyError('REQUIRED', 'Detailed Description');
      const access = values['View Access'] ?? 'Internal';
      if (!VIEW_ACCESS.includes(access)) throw remedyError('BAD_VALUE', 'View Access');
      const id = nextId(data, WORKLOG);
      all.push({
        'Work Log ID': id, 'Work Log Type': 'General Information', Description: null, ...values, 'View Access': access,
        'Work Log Submitter': user.login, 'Submit Date': now().toISOString(),
      });
      return id;
    },
  };
};
