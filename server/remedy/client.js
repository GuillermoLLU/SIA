// Remedy (E/S): SIA habla con él por su API REST de Helix, con el usuario y la
// contraseña de cada persona (⚙️ Configuración → Conexiones → Remedy). Esos datos
// dan un token (POST /api/jwt/login) que se guarda en memoria y se reutiliza
// hasta que Remedy lo rechaza; entonces se vuelve a entrar una vez.
//
// Elegir el real o el falso (server/entorno-falso/remedy, npm run entorno-falso) es
// solo la URL: los dos hablan igual. Los rechazos de Remedy llegan a la persona
// con su texto, para que sepa qué le falta (un permiso, un campo…).
//
// config: () => { baseUrl, user, password } (shared/personal-config.js: cleanRemedy).
// fetch: el de Node (se inyecta para las pruebas).

// Los formularios de Helix que usa SIA: las incidencias, sus notas de trabajo, su historial y los
// catálogos de categorización (sus nombres, por confirmar con la API real)
export const FORMS = {
  INCIDENT: 'HPD:IncidentInterface', WORKLOG: 'HPD:WorkLog', AUDIT: 'HPD:HelpDesk_AuditLogSystem',
  PRODUCT_CATALOG: 'PCT:Product Catalog', OPERATIONAL_CATALOG: 'CFG:Operational Catalog',
  ASSOCIATION: 'HPD:Associations',   // las relaciones: la recurrencia, hija (Request ID01) de su padre (Request ID02)
};
const DUPLICATE_OF = 'Duplicate of';

const fail = (message, status = 503) => Object.assign(new Error(message), { status });

// El texto de un rechazo de Remedy: [{ messageText, messageAppendedText, messageNumber }]
const remedyText = (body) => {
  const m = Array.isArray(body) ? body[0] : null;
  if (!m?.messageText) return '';
  return `${m.messageText}${m.messageAppendedText ? ` (${m.messageAppendedText})` : ''}${m.messageNumber ? ` · ARERR ${m.messageNumber}` : ''}`;
};

// Un rechazo o un fallo de red, en lo que la persona puede hacer
export const explain = (e, baseUrl) => {
  if (e.remedy) {
    if (e.status === 401) return fail(`Remedy no acepta el usuario o la contraseña: revísalos en ⚙️ Configuración → Conexiones → Remedy. (${e.remedy})`, 401);
    if (e.status === 403) return fail(`Remedy dice que no tienes permiso: ${e.remedy}`, 403);
    return fail(`Remedy: ${e.remedy}`, e.status >= 500 ? 503 : e.status);
  }
  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|fetch failed|CERT|certificate/i.test(`${e?.code} ${e?.message} ${e?.cause?.code}`)) {
    return fail(`No se llega a Remedy en ${baseUrl}: comprueba la URL y la VPN (o que el Remedy falso esté arrancado).`);
  }
  return fail(`Remedy: ${e?.message || 'error desconocido'}`);
};

export const createRemedyClient = ({ config, fetch = globalThis.fetch }) => {
  let session = null;   // { key, token }: el token de esa URL y ese usuario

  const settings = () => {
    const c = config();
    if (!c.baseUrl || !c.user || !c.password) throw fail('Falta configurar Remedy en ⚙️ Configuración → Conexiones → Remedy.', 400);
    return c;
  };
  const answer = async (res) => {
    const text = await res.text();
    if (res.ok) return text;
    let body = null;
    try { body = JSON.parse(text); } catch { /* sin cuerpo de Remedy */ }
    throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status, remedy: remedyText(body) || `HTTP ${res.status}` });
  };

  const login = async ({ baseUrl, user, password }) => {
    const res = await fetch(`${baseUrl}/api/jwt/login`, { method: 'POST', body: new URLSearchParams({ username: user, password }) });
    return answer(res);
  };
  const tokenFor = async (c) => {
    const key = `${c.baseUrl}\n${c.user}\n${c.password}`;
    if (session?.key !== key) session = { key, token: await login(c) };
    return session.token;
  };

  // una petición a la API con el token (y values, si escribe); si Remedy lo da por caducado, se entra otra vez
  const request = async (method, route, values) => {
    const c = settings();
    const body = values && JSON.stringify({ values });
    try {
      const send = async () => fetch(`${c.baseUrl}/api/arsys/v1/${route}`, {
        method, body, headers: { Authorization: `AR-JWT ${await tokenFor(c)}`, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      });
      let res = await send();
      if (res.status === 401) { session = null; res = await send(); }
      const text = await answer(res);
      return text ? JSON.parse(text) : null;
    } catch (e) {
      if (e.status === 401) session = null;
      throw explain(e, c.baseUrl);
    }
  };

  // sin q, todas las entradas; fields: solo esos campos (Helix da todos los del formulario, que son cientos)
  const search = async (form, q, { fields } = {}) => {
    const params = [q && `q=${encodeURIComponent(q)}`, fields?.length && `fields=${encodeURIComponent(`values(${fields.join(',')})`)}`].filter(Boolean);
    const body = await request('GET', `entry/${encodeURIComponent(form)}${params.length ? `?${params.join('&')}` : ''}`);
    return (body?.entries || []).map((e) => e.values);
  };

  return {
    // la conexión configurada (URL y usuario) o null si falta algo: cambiarla es otra foto
    connection() {
      const { baseUrl, user, password } = config();
      return baseUrl && user && password ? `${baseUrl} · ${user}` : null;
    },
    // Probar la conexión: entrar y leer una incidencia → { ok, user, url }
    async check() {
      const { baseUrl, user } = settings();
      await request('GET', `entry/${encodeURIComponent(FORMS.INCIDENT)}?limit=1&fields=values(Incident Number)`);
      return { ok: true, user, url: baseUrl };
    },
    // Las entradas de un formulario que cumplen q (la qualification de AR System) → [values]
    search,
    // Añadir una nota de trabajo a una incidencia (INC…) → values: { 'Detailed Description', 'View Access' }
    async addWorklog(number, values) {
      await request('POST', `entry/${encodeURIComponent(FORMS.WORKLOG)}`, { ...values, 'Incident Number': number });
    },
    // La recurrencia: relacionar la incidencia child como hija de parent (sus números, INC…)
    async relate(child, parent) {
      await request('POST', `entry/${encodeURIComponent(FORMS.ASSOCIATION)}`, { 'Request ID01': child, 'Request ID02': parent, 'Association Type01': DUPLICATE_OF });
    },
    // Cambiar campos de una incidencia por su número (INC…): Remedy la escribe por su Request ID
    async updateIncident(number, values) {
      const [found] = await search(FORMS.INCIDENT, `'Incident Number' = "${number.replace(/"/g, '""')}"`);
      if (!found) throw fail(`Remedy no tiene la incidencia ${number}.`, 404);
      await request('PUT', `entry/${encodeURIComponent(FORMS.INCIDENT)}/${encodeURIComponent(found['Request ID'])}`, values);
    },
  };
};
