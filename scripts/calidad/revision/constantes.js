import { fileURLToPath, pathToFileURL } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
export const WEB = fileURLToPath(new URL('../../../web/', import.meta.url));
export const VITE = pathToFileURL(fileURLToPath(new URL('../../../web/node_modules/vite/dist/node/index.js', import.meta.url))).href;
export const INSTANCIA = fileURLToPath(new URL('../../../sia-instance.json', import.meta.url));
export const SUPABASE_FALSO = new URL('./supabase-falso.js', import.meta.url).href;
export const COPILOT_FALSO = new URL('./copilot-falso.js', import.meta.url);
export const CODIGO_FALSO = 'Entrada de prueba de la revisión, sin GitHub: https://revision.invalid/copilot y REVI-SION\n';
export const CUERPO_DE_TRAMA = /\r\n\r\n(\{.*?\})(?=Content-Length|$)/g;
export const FORMA_PUERTO = /^\d{4,5}$/;
export const PUERTO_MINIMO = 1024;
export const PUERTO_MAXIMO = 65535;
export const USO = 'Di el puerto donde servir SIA, entre 1024 y 65535: npm run revision -- <puerto>.';
export const PUERTOS_BRIDGE = { desde: 30_000, hasta: 39_998 };
export const SONDEOS_BRIDGE = 150;
export const SONDEO_MS = 100;
export const SIN_BRIDGE = 'El bridge de revisión no arrancó.';
export const AUN_NO = 'ECONNREFUSED';
export const PLATAFORMA = 'https://revision.supabase.co';
export const TODAS_LAS_VISTAS = ['chat', 'issues', 'backlog', 'metrics', 'links', 'lab', 'admin', 'people'];
export const SENALES = ['SIGTERM', 'SIGINT'];
export const IP_VPN = [{ address: '10.0.0.1', family: 4 }];
export const CREDENCIALES_MALAS = { statusCode: 400, data: { error_code: 'invalid_credentials' } };
export const REFRESCO_MALO = { statusCode: 400, data: { error_code: 'refresh_token_not_found' } };
export const JWT_MALO = { statusCode: 401, data: { message: 'JWT inválido' } };
export const VACIO = { statusCode: 200, data: {} };
export const VIDA_JWT_S = 3600;
export const PREFIJO_JWT = 'Bearer ';
export const ROL_ADMIN = '00000000-0000-4000-8000-000000000001';
export const ROL_AGENTE = '00000000-0000-4000-8000-000000000002';
export const ROLES_DE_SERIE = [
  { id: ROL_ADMIN, name: 'Administrador', views: TODAS_LAS_VISTAS, rule_id: null, builtin: 'admin' },
  { id: ROL_AGENTE, name: 'Agente', views: ['chat', 'issues'], rule_id: null, builtin: 'agent' },
];
export const BASE_DE_REVISION = { id: '00000000-0000-4000-8000-0000000000c1', name: 'Base de revisión' };
export const ACCESO_DE_REVISION = { id: BASE_DE_REVISION.id, url: 'https://revisionsiaconocimie.supabase.co', publishable_key: 'sb_publishable_revision0123456789', power_key: 'del-dueno-de-revision' };
export const TABLAS_DE_REVISION = {
  projects: [{ id: 1, name: 'SGA', description: 'Conocimiento de SGA' }, { id: 2, name: 'SISU', description: 'Conocimiento de SISU' }],
  access_groups: [{ token: 'proyecto-sga', name: 'SGA' }, { token: 'proyecto-sisu', name: 'SISU' }],
  access_grants: [{ token: 'proyecto-sga', project_id: 1 }, { token: 'proyecto-sisu', project_id: 2 }],
  contexts: [{ id: 10, project_id: 1, name: 'SGA' }, { id: 20, project_id: 2, name: 'SISU' }],
  context_entries: [{ id: 100, context_id: 10 }, { id: 101, context_id: 10 }, { id: 102, context_id: 20 }],
  project_links: [
    { id: 1, project_id: 1, title: 'Jira del SGA', url: 'https://jira.sga.test', image: null, notes: '**Entrar** con la cuenta del equipo.', created_at: '2026-12-01T09:00:00.000Z', updated_at: '2026-12-01T09:00:00.000Z' },
    { id: 2, project_id: 2, title: 'Confluence de SISU', url: 'https://confluence.sisu.test', image: null, notes: null, created_at: '2026-12-01T09:00:00.000Z', updated_at: '2026-12-01T09:00:00.000Z' },
  ],
};
export const PROYECTOS_DE_ELENA = [{ name: 'SGA', token: 'proyecto-sga' }, { name: 'SISU', token: 'proyecto-sisu' }];
export const SIN_PROYECTOS_ASIGNADOS = [{ name: null, token: null }];
export const DUENO = { version: 2, owner: false, me: { name: 'Dueña', owner: true } };
export const REGLA_DE_SERIE = { id: '00000000-0000-4000-8000-0000000000b1', name: 'Regla básica', criteria: ['recent', 'prio', 'month', 'severity', 'age'], builtin: true };
export const EMAIL_REPETIDO = { statusCode: 409, data: { error: 'Ya hay un usuario con ese email.' } };
export const NO_TE_BORRES = { statusCode: 403, data: { error: 'No puedes borrar tu propio usuario.' } };
export const PERSONA_INEXISTENTE = { statusCode: 404, data: { error: 'Ese usuario no existe.' } };
export const NO_TE_CAMBIES = { statusCode: 403, data: { code: '42501', message: 'No puedes cambiar tu propio rol, tus vistas ni tu regla, ni desactivarte.' } };
export const HECHO = { statusCode: 200, data: { ok: true } };
export const ROL_REPETIDO = { statusCode: 409, data: { code: '23505', message: 'Ya hay un rol con ese nombre.' } };
export const ROL_INEXISTENTE = { statusCode: 404, data: { code: 'P0002', message: 'Ese rol no existe.' } };
export const ADMIN_FIJO = { statusCode: 403, data: { code: '42501', message: 'Administrador tiene todas las vistas y no se cambia.' } };
export const DE_SERIE_FIJOS = { statusCode: 403, data: { code: '42501', message: 'Administrador y Agente no se borran.' } };
export const BORRADO = { statusCode: 204 };
export const DEL_BRIDGE = new URL('../../../server/index.js', import.meta.url);
export const MARTA = { id: '00000000-0000-4000-8000-0000000000e3', name: 'Marta', groups: ['SGA', 'SISU'] };
export const PAULA = { id: '00000000-0000-4000-8000-0000000000e4', name: 'Paula', groups: ['SGA'] };
export const ORIGENES_DE_LAS_CUENTAS = ['SGA', 'SISU'];
export const FOTOS = 'issues';
export const NOTAS_DEL_METODO = ['[SITUACION INICIAL] El centro no puede leer etiquetas en el muelle 3.', '[RECURRENCIA] Ninguna abierta con el mismo síntoma.', '[ANTECEDENTES] Sin antecedentes ni Jira abierto.', '[ANALISIS] La PDA pierde la red al pasar por el túnel RFID.', '[DIAGNOSTICO] El punto de acceso del túnel se reinicia cada 10 minutos.'];
export const ISSUES_DE_REVISION = [
  { id: 'INC000027680001', center: '100537', text: 'PDA sin red en el muelle 3', priority: 'HIGH', status: 'ASSIGNED', sisu: false, prio: true, dias: 0, notes: 'Las PDA del muelle 3 pierden la red.' },
  { id: 'INC000027680002', center: '101020', text: 'Sorter parado en la salida 2', priority: 'CRITICAL', status: 'ASSIGNED', sisu: true, prio: false, dias: 0, notes: 'El sorter no arranca tras el corte de luz.' },
  { id: 'INC000027680003', center: '100998', text: 'Una PO no se cierra', priority: 'MEDIUM', status: 'ASSIGNED', sisu: false, prio: false, dias: 35, notes: 'La PO 4500123 sigue abierta.' },
  { id: 'INC000027680004', center: '100537', text: 'Etiquetas sin imprimir', priority: 'LOW', status: 'ASSIGNED', sisu: false, prio: false, dias: 70, notes: 'La impresora 2 no saca etiquetas.' },
  { id: 'INC000027680005', center: '100537', text: 'Túnel RFID sin lecturas', priority: 'HIGH', status: 'IN_PROGRESS', sisu: false, prio: false, dias: 1, notes: 'El túnel no lee las cajas.', metodo: true },
  { id: 'INC000027680006', center: '101117', text: 'Error al confirmar el envío', priority: 'MEDIUM', status: 'PENDING', sisu: true, prio: false, dias: 3, notes: 'Error 500 al confirmar.', vendorTicket: 'TEC: SISUPAC-9211' },
  { id: 'INC000027680007', center: '100813', text: 'Báscula descalibrada', priority: 'LOW', status: 'RESOLVED', sisu: false, prio: false, dias: 0, notes: 'La báscula marca 200 g de más.' },
  { id: 'INC000027680008', center: '101020', text: 'Lentitud al consultar stock', priority: 'MEDIUM', status: 'IN_PROGRESS', sisu: true, prio: false, dias: 2, notes: 'La consulta de stock tarda un minuto.' },
  { id: 'INC000027680009', center: '100537', text: 'Las PDA no sincronizan el inventario', priority: 'MEDIUM', status: 'PENDING', sisu: false, prio: false, dias: 4, notes: 'Las PDA no sincronizan desde la última versión.', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', vendorTicket: 'TEC: SGAEWMSAP-4410' },
  { id: 'INC000027680010', center: '101020', text: 'Etiqueta de envío duplicada', priority: 'HIGH', status: 'PENDING', sisu: false, prio: false, dias: 6, notes: 'La etiqueta de envío sale dos veces.', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', vendorTicket: 'TEC: WOSPAC-2087', related: 'INC000027680006' },
  { id: 'INC000027680011', center: '101117', text: 'Pistola de radiofrecuencia sin batería', priority: 'MEDIUM', status: 'IN_PROGRESS', sisu: true, prio: false, dias: 1, notes: 'La pistola 4 no carga.', related: 'INC000027680008 | INC000027680013 | INC000027680014', metodo: true },
  { id: 'INC000027680012', center: '100998', text: 'Ubicación bloqueada en el pasillo 7', priority: 'LOW', status: 'ASSIGNED', sisu: false, prio: false, dias: 2, notes: 'La ubicación 07-12-3 sale bloqueada.' },
  { id: 'INC000027680013', center: '101020', text: 'Pedido sin sincronizar con la central', priority: 'HIGH', status: 'PENDING', sisu: true, prio: false, dias: 5, notes: 'El pedido 88123 no llega a la central.', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', metodo: true },
  { id: 'INC000027680014', center: '100813', text: 'Albarán con bultos de más', priority: 'MEDIUM', status: 'PENDING', sisu: false, prio: false, dias: 3, notes: 'El albarán suma dos bultos de más.', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', metodo: true },
  { id: 'INC000027680015', center: '100813', text: 'Escáner del muelle 1 sin conexión', priority: 'MEDIUM', status: 'IN_PROGRESS', sisu: false, prio: false, dias: 2, notes: 'El escáner 1 no conecta con el SGA.', assignee: 'JAVIER VARELA GONZALEZ' },
  { id: 'INC000027680016', center: '101117', text: 'Tarifa de envío mal calculada', priority: 'HIGH', status: 'PENDING', sisu: true, prio: false, dias: 4, notes: 'La tarifa de envío sale el doble.', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', vendorTicket: 'TEC: WOSPAC-2101', assignee: 'JAVIER VARELA GONZALEZ' },
  { id: 'INC000027680017', center: '100998', text: 'Pedido duplicado en el SGA', priority: 'LOW', status: 'RESOLVED', sisu: false, prio: false, dias: 0, notes: 'El pedido 77120 sale dos veces.', assignee: 'JAVIER VARELA PRIETO' },
  { id: 'INC000027680018', center: '100998', text: 'Pistolas sin red tras la actualización', priority: 'HIGH', status: 'CLOSED', sisu: true, prio: false, dias: 20, notes: 'Las pistolas pierden la red tras actualizar.', related: 'INC000027680019' },
  { id: 'INC000027680019', center: '100998', text: 'Pistola 2 sin red', priority: 'MEDIUM', status: 'CLOSED', sisu: true, prio: false, dias: 19, notes: 'La pistola 2 no conecta.' },
];
export const TRASPASOS_DE_REVISION = [['INC000027680005', 'marta', 'elena', 'Es de su centro: lo lleva ella.']];
export const COGIDAS_DE_REVISION = [['INC000027680005', 'elena'], ['INC000027680006', 'marta'], ['INC000027680007', 'elena'], ['INC000027680008', 'marta'], ['INC000027680009', 'elena'], ['INC000027680010', 'marta'], ['INC000027680011', 'elena'], ['INC000027680012', 'elena'], ['INC000027680013', 'elena'], ['INC000027680014', 'elena']];
export const REGLA_REPETIDA = { statusCode: 409, data: { code: '23505', message: 'Ya hay una regla con ese nombre.' } };
export const REGLA_INEXISTENTE = { statusCode: 404, data: { code: 'P0002', message: 'Esa regla no existe.' } };
export const BASICA_FIJA = { statusCode: 403, data: { code: '42501', message: 'La regla básica no se borra.' } };
export const NO_ES_TUYA = { statusCode: 403, data: { code: '42501', message: 'Esa issue no es tuya.' } };
export const YA_EN_UNA_FAMILIA = { statusCode: 400, data: { code: '22023', message: 'Esa incidencia ya está en una familia.' } };
export const RELACION_INEXISTENTE = { statusCode: 404, data: { code: 'P0002', message: 'Esa relación no existe.' } };
export const ANTECEDENTE_INEXISTENTE = { statusCode: 404, data: { code: 'P0002', message: 'Ese antecedente no está en el grupo.' } };
export const NOTA_AJENA = { statusCode: 403, data: { code: '42501', message: 'Solo puedes editar tus propias notas.' } };
export const MARCA_DE_SESION = 'copilot-de-la-revision.sesion';
export const USUARIO_DE_REVISION = 'revision';
export const ESPERA_DE_LA_ENTRADA_MS = 3000;
export const PREGUNTA = 70;
export const OPCIONES = ['Sí', 'No'];
export const LO_QUE_PREGUNTA = '¿Sigo con la revisión?';
export const LO_QUE_DICE = 'Miro dos cosas más.';
export const ACABADO = ['session.idle', {}];
