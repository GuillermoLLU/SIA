import { abrirRevision, salirCon } from './ayudantes-revision.js';
import { fila } from './ayudantes.js';
import { puertoDe } from './revision-helpers.js';
import { EMAIL, ESPERA_JIRA_REVISION_MS, ESPERA_REVISION_MS, FILAS_REVISION, PUERTO_VALIDO } from './constantes.js';

const puerto = puertoDe(process.argv[2]);
if (puerto === null) {
  console.error(`Uso: npm run revision -- <puerto>, de ${PUERTO_VALIDO.desde} a ${PUERTO_VALIDO.hasta}.`);
  process.exit(2);
}

const revision = await abrirRevision({ siempre: ESPERA_REVISION_MS, jira: ESPERA_JIRA_REVISION_MS, filas: FILAS_REVISION.map(fila) }, puerto).catch((e) => {
  console.error(`No se pudo abrir la revisión en el puerto ${puerto}: ${e.message}`);
  process.exit(2);
});

console.log(`SIA en revisión: ${revision.url}
Cuenta: ${EMAIL} · contraseña: ${revision.clave}
Métricas trae de un Snowflake simulado ${FILAS_REVISION.length} incidencias; cada conexión tarda ${ESPERA_REVISION_MS / 1000} s, sin abrir el SSO.
Jira también es simulado: cada consulta tarda ${ESPERA_JIRA_REVISION_MS / 1000} s, para ver su fase.
Ctrl+C para cerrar.`);

const salir = salirCon(revision);
process.once('SIGINT', salir);
process.once('SIGTERM', salir);
if (process.connected) process.once('disconnect', salir);
