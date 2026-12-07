// Arranca el Jira falso (solo 127.0.0.1) con lo guardado en dir. Sin tickets aún, arranca vacío y
// avisa de cómo copiarlos (--copiar-jira). copyFromReal: la copia del Jira real (copy.js) de las
// claves del número de proveedor de las incidencias del Remedy falso.
import http from 'node:http';
import { createJiraFiles } from './files.js';
import { createJira } from './jira.js';
import { createHandler } from './http.js';
import { copyJira, keysOf } from './copy.js';

export const copyFromReal = async ({ dir, incidents, jira }) => {
  if (!jira?.baseUrl || !jira?.token) throw new Error('Para copiar Jira, configura el Jira real en SIA (⚙️ Credenciales → Jira) o en ~/.sia/config.json.');
  if (/127\.0\.0\.1|localhost/.test(jira.baseUrl)) throw new Error(`Las credenciales de Jira apuntan al Jira falso (${jira.baseUrl}): para copiar, pon las del real (el Jira falso se usa con el Sandbox de SIA).`);
  const keys = keysOf(incidents.map((i) => i['Vendor Ticket Number']));
  console.log(`[jira-falso] copiando ${keys.length} tickets de ${jira.baseUrl}…`);
  const { data, missing } = await copyJira({ keys, baseUrl: jira.baseUrl, token: jira.token, onProgress: (n, all) => process.stdout.write(`\r[jira-falso] ${n}/${all}`) });
  process.stdout.write('\n');
  const files = createJiraFiles(dir);
  files.writeData(data);
  files.writeOriginal(data);
  const moved = Object.entries(data.aliases);
  console.log(`[jira-falso] ${data.issues.length} tickets copiados${moved.length ? ` (${moved.length} movidos de proyecto: ${moved.map(([a, b]) => `${a} → ${b}`).join(', ')})` : ''}`
    + `${missing.length ? ` · no están o no se pueden ver: ${missing.join(', ')}` : ''}`);
  return data;
};

export const startJira = async ({ dir, port }) => {
  const files = createJiraFiles(dir);
  const data = files.readData() || { issues: [], aliases: {}, names: {} };
  const tokens = files.readTokens();
  const server = http.createServer(createHandler({ jira: createJira(data), tokens, save: () => files.writeData(data) }));
  await new Promise((ok, ko) => server.once('error', ko).listen(Number(port), '127.0.0.1', ok));
  console.log(`[jira-falso] http://127.0.0.1:${port} · ${data.issues.length} tickets · datos en ${dir}`);
  if (!data.issues.length) console.log('[jira-falso] sin tickets: cópialos del Jira real con  npm run entorno-falso -- --copiar-jira  (con la VPN)');
  console.log(`[jira-falso] tokens: ${Object.entries(tokens).map(([t, { access }]) => `${t} (${access})`).join(', ')}`);
  return { data, server };
};
