// SIA: el bridge local. Sirve la API y, por WebSocket, los chats: cada
// conexión es una sesión y el bridge lanza Copilot por el protocolo de su SDK
// y le vuelca la conversación al navegador. Aquí solo se montan
// las piezas (cada funcionalidad vive en su carpeta) y se arrancan los
// servidores; nada ocurre al importar: startBridge() lo pone todo en marcha.
//
//   node server/index.js            (o `node dev.mjs` desde la raíz)
//   import { startBridge } ...      (la app Electron: electron/main.js)

import { WebSocketServer, WebSocket as WSClient } from 'ws';
import { createClient } from '@supabase/supabase-js';
import { fetch as undiciFetch, Agent as UndiciAgent } from 'undici';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import tls from 'node:tls';
import { lookup } from 'node:dns/promises';
import { execFile, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { isLoopback, json } from './shared/http.js';
import { choosePair } from './shared/ports.js';
import { trustSystemCerts, readSystemCerts } from './shared/certs.js';
import { onVpn } from './shared/vpn.js';
import { createRouter } from './router.js';
import { rutaPorForma } from './ayudantes-composicion.js';
import { createConfigStore } from './shared/personal-store.js';
import { userEnv, cleanEnv, cleanSnowflake, cleanJira, remedyOf, jiraOf } from './shared/personal-config.js';
import { createRemedyClient } from './remedy/client.js';
import { rutaVerConfiguracion } from './configuracion/ver-configuracion/rutas.js';
import { rutaGuardarConfiguracion } from './configuracion/guardar-configuracion/rutas.js';
import { rutaProbarRemedy } from './configuracion/probar-remedy/rutas.js';
import { crearCandado } from './acceso/compartido/candado.js';
import { rutaEstado } from './acceso/compartido/estado.js';
import { rutaBloquear } from './acceso/bloquear/rutas.js';
import { rutaCambiarPin } from './acceso/cambiar-pin/rutas.js';
import { rutaDesbloquear } from './acceso/desbloquear/rutas.js';
import { loadPlatformConfig, loadCertsConfig, loadVpnConfig } from './shared/instance-config.js';
import { createPlatformClient } from './shared/platform-client.js';
import { crearAutenticacion } from './acceso/compartido/autenticacion.js';
import { rutaSesionGuardada } from './acceso/sesion-guardada/rutas.js';
import { rutaEntrar } from './acceso/iniciar-sesion/rutas.js';
import { rutaComprobarEquipo } from './acceso/comprobar-equipo/rutas.js';
import { rutaElegirContrasena } from './acceso/elegir-contrasena/rutas.js';
import { rutaCerrarSesion } from './acceso/cerrar-sesion/rutas.js';
import { rutaListarPersonas } from './acceso/listar-personas/rutas.js';
import { rutaDarDeAlta } from './acceso/dar-de-alta/rutas.js';
import { rutaEditarPersona } from './acceso/editar-persona/rutas.js';
import { rutaBorrarPersona } from './acceso/borrar-persona/rutas.js';
import { rutaListarRoles } from './acceso/listar-roles/rutas.js';
import { rutaCrearRol } from './acceso/crear-rol/rutas.js';
import { rutaEditarRol } from './acceso/editar-rol/rutas.js';
import { rutaBorrarRol } from './acceso/borrar-rol/rutas.js';
import { rutaListarReglas } from './acceso/listar-reglas/rutas.js';
import { rutaVerBase } from './conocimiento/ver-base/rutas.js';
import { rutaAsignarProyectos } from './conocimiento/asignar-proyectos/rutas.js';
import { crearFijarProyectos } from './conocimiento/fijar-proyectos/fijar-proyectos.js';
import { crearPonerAlDiaClaves } from './conocimiento/poner-al-dia-claves/poner-al-dia-claves.js';
import { crearQuitarClaves } from './conocimiento/quitar-claves/quitar-claves.js';
import { crearRevisarClaves } from './conocimiento/revisar-claves/revisar-claves.js';
import { crearBaseAsignada } from './conocimiento/compartido/base-asignada.js';
import { crearCargarBaseAsignada } from './conocimiento/cargar-base-asignada/cargar-base-asignada.js';
import { crearRecargarBaseAsignada } from './conocimiento/recargar-base-asignada/recargar-base-asignada.js';
import { crearAsegurarBaseAsignada } from './conocimiento/asegurar-base-asignada/asegurar-base-asignada.js';
import { rutaVerPermisos } from './conocimiento/ver-permisos/rutas.js';
import { rutaListarProyectos } from './conocimiento/listar-proyectos/rutas.js';
import { rutaCrearProyecto } from './conocimiento/crear-proyecto/rutas.js';
import { rutaBorrarProyecto } from './conocimiento/borrar-proyecto/rutas.js';
import { rutaListarEnlaces } from './conocimiento/listar-enlaces/rutas.js';
import { rutaCrearEnlace } from './conocimiento/crear-enlace/rutas.js';
import { rutaEditarEnlace } from './conocimiento/editar-enlace/rutas.js';
import { rutaBorrarEnlace } from './conocimiento/borrar-enlace/rutas.js';
import { rutaListarVisibilidades } from './conocimiento/listar-visibilidades/rutas.js';
import { rutaListarSkills } from './conocimiento/listar-skills/rutas.js';
import { rutaVerSkill } from './conocimiento/ver-skill/rutas.js';
import { rutaPublicarSkill } from './conocimiento/publicar-skill/rutas.js';
import { rutaRefrescarSkills } from './conocimiento/refrescar-skills/rutas.js';
import { rutaBorrarSkill } from './conocimiento/borrar-skill/rutas.js';
import { crearSincronizarSkills } from './conocimiento/sincronizar-skills/sincronizar-skills.js';
import { crearPonerAlDiaSkills } from './conocimiento/poner-al-dia-skills/poner-al-dia-skills.js';
import { catalogoDeSkills } from './conocimiento/catalogo-de-skills/catalogo-de-skills.js';
import { crearAbrirBase } from './conocimiento/abrir-base/abrir-base.js';
import { crearEstadoDeLaBase } from './conocimiento/estado-de-la-base/estado-de-la-base.js';
import { crearPermisosEnLaBase } from './conocimiento/permisos-en-la-base/permisos-en-la-base.js';
import { crearNecesitaEsquema } from './conocimiento/esquema-de-la-base/esquema-de-la-base.js';
import { crearProyectosVisibles } from './conocimiento/proyectos-visibles/proyectos-visibles.js';
import { rutaListarProyectosVisibles } from './conocimiento/listar-proyectos-visibles/rutas.js';
import { leerPorTandas } from './conocimiento/leer-por-tandas/leer-por-tandas.js';
import { rutaListarBorradores } from './conocimiento/listar-borradores/rutas.js';
import { rutaVerBorrador } from './conocimiento/ver-borrador/rutas.js';
import { rutaGuardarBorrador } from './conocimiento/guardar-borrador/rutas.js';
import { rutaBorrarBorrador } from './conocimiento/borrar-borrador/rutas.js';
import { rutaSubirAdjunto } from './asistente/subir-adjunto/rutas.js';
import { rutaVerAdjunto } from './asistente/ver-adjunto/rutas.js';
import { rutaComprobarVersion } from './actualizaciones/comprobar-version/rutas.js';
import { DatabaseSync } from 'node:sqlite';
import { crearFoto } from './incidencias/compartido/foto.js';
import { escrituraEnRemedy, lecturaDeRemedy } from './incidencias/compartido/remedy.js';
import { abrirBorradores } from './incidencias/compartido/borradores.js';
import { rutaCargarFoto } from './incidencias/cargar-foto/rutas.js';
import { rutaVerMesa } from './incidencias/ver-mesa/rutas.js';
import { vigilarLosJira } from './incidencias/vigilar-los-jira/vigilar-los-jira.js';
import { rutaMirarLosJira } from './incidencias/mirar-los-jira/rutas.js';
import { rutaListarCompaneros } from './incidencias/listar-companeros/rutas.js';
import { rutaBuscarIssue } from './incidencias/buscar-issue/rutas.js';
import { rutaCogerSiguiente } from './incidencias/coger-siguiente/rutas.js';
import { rutaVerIssue } from './incidencias/ver-issue/rutas.js';
import { rutaVerSeguimiento } from './incidencias/ver-seguimiento/rutas.js';
import { rutaBuscarRecurrencia } from './incidencias/buscar-recurrencia/rutas.js';
import { rutaPrepararRecurrencia } from './incidencias/preparar-recurrencia/rutas.js';
import { rutaRelacionarRecurrencia } from './incidencias/relacionar-recurrencia/rutas.js';
import { rutaAnotarSinRecurrencia } from './incidencias/anotar-sin-recurrencia/rutas.js';
import { rutaBuscarAntecedentes } from './incidencias/buscar-antecedentes/rutas.js';
import { rutaPrepararAntecedentes } from './incidencias/preparar-antecedentes/rutas.js';
import { rutaRelacionarAntecedentes } from './incidencias/relacionar-antecedentes/rutas.js';
import { rutaRegistrarAntecedentes } from './incidencias/registrar-antecedentes/rutas.js';
import { rutaAnotarSinAntecedentes } from './incidencias/anotar-sin-antecedentes/rutas.js';
import { rutaVerIncidencia } from './incidencias/ver-incidencia/rutas.js';
import { rutaDevolverALaCola } from './incidencias/devolver-a-la-cola/rutas.js';
import { rutaPasarAMiMesa } from './incidencias/pasar-a-mi-mesa/rutas.js';
import { rutaTraspasarIssue } from './incidencias/traspasar-issue/rutas.js';
import { rutaAnotarIssue } from './incidencias/anotar-issue/rutas.js';
import { rutaEditarNota } from './incidencias/editar-nota/rutas.js';
import { rutaAbrirResolver } from './incidencias/abrir-resolver/rutas.js';
import { rutaResolverIssue } from './incidencias/resolver-issue/rutas.js';
import { rutaGuardarBorradorDeResolver } from './incidencias/guardar-borrador-de-resolver/rutas.js';
import { rutaAdjuntarImagen } from './incidencias/adjuntar-imagen/rutas.js';
import { rutaVerImagen } from './incidencias/ver-imagen/rutas.js';
import { rutaQuitarImagen } from './incidencias/quitar-imagen/rutas.js';
import { rutaAbrirEscalar } from './incidencias/abrir-escalar/rutas.js';
import { rutaEscalarIssue } from './incidencias/escalar-issue/rutas.js';
import { rutaGuardarBorradorDeEscalar } from './incidencias/guardar-borrador-de-escalar/rutas.js';
import { rutaVerBacklog } from './incidencias/ver-backlog/rutas.js';
import { rutaListarEquipoDeIssues } from './incidencias/listar-equipo-de-issues/rutas.js';
import { rutaVerIssueDelBacklog } from './incidencias/ver-issue-del-backlog/rutas.js';
import { rutaAsignarIssue } from './incidencias/asignar-issue/rutas.js';
import { rutaListarReglasDePriorizacion } from './incidencias/listar-reglas-de-priorizacion/rutas.js';
import { rutaCrearRegla } from './incidencias/crear-regla/rutas.js';
import { rutaEditarRegla } from './incidencias/editar-regla/rutas.js';
import { rutaBorrarRegla } from './incidencias/borrar-regla/rutas.js';
import { crearCarga } from './metricas/compartido/carga.js';
import { crearCopia } from './metricas/compartido/copia.js';
import { crearRepositorio } from './metricas/compartido/repositorio.js';
import { rutaVerMetricas } from './metricas/ver-metricas/rutas.js';
import { rutaComprobarSnowflake } from './metricas/comprobar-snowflake/rutas.js';
import { rutaVerAvance } from './metricas/ver-avance/rutas.js';
import { rutaActualizarMetricas } from './metricas/actualizar-metricas/rutas.js';
import { crearSnowflake } from './metricas/actualizar-metricas/snowflake.js';
import { crearJira } from './metricas/actualizar-metricas/jira.js';
import { rutaCargarCsv } from './metricas/cargar-csv/rutas.js';
import { rutaCancelarCarga } from './metricas/cancelar-carga/rutas.js';
import { rutaBorrarHistorico } from './metricas/borrar-historico/rutas.js';
import { rutaConstruirSql } from './metricas/construir-sql/rutas.js';
import { crearAbiertos } from './asistente/compartido/abiertos.js';
import { crearAceptarConexion } from './asistente/aceptar-conexion/aceptar-conexion.js';
import { crearPermisoDeChat } from './asistente/permiso-de-chat/permiso-de-chat.js';
import { crearAtenderConexion } from './asistente/atender-conexion/atender-conexion.js';
import { crearSaludar } from './asistente/saludar/saludar.js';
import { crearEmpezarChat } from './asistente/empezar-chat/empezar-chat.js';
import { crearAbrirChat } from './asistente/abrir-chat/abrir-chat.js';
import { crearAbrirChatDeIssue } from './asistente/abrir-chat-de-issue/abrir-chat-de-issue.js';
import { crearLanzarChat } from './asistente/lanzar-chat/lanzar-chat.js';
import { crearReengancharChat } from './asistente/reenganchar-chat/reenganchar-chat.js';
import { crearCerrarChat } from './asistente/cerrar-chat/cerrar-chat.js';
import { crearComprobarSesion } from './asistente/comprobar-sesion/comprobar-sesion.js';
import { crearSeguirLosChats } from './asistente/seguir-los-chats/seguir-los-chats.js';
import { crearArrancarChat } from './asistente/arrancar-chat/arrancar-chat.js';
import { contarLoQueDice } from './asistente/contar-lo-que-dice/contar-lo-que-dice.js';
import { preguntarALaPersona } from './asistente/preguntar-a-la-persona/preguntar-a-la-persona.js';
import { aceptarSinPreguntar } from './asistente/aceptar-sin-preguntar/aceptar-sin-preguntar.js';
import { crearSeguirElTurno } from './asistente/seguir-el-turno/seguir-el-turno.js';
import { crearAcabarTurno } from './asistente/acabar-turno/acabar-turno.js';
import { crearAvisarDelFallo } from './asistente/avisar-del-fallo/avisar-del-fallo.js';
import { seguirConSesion } from './asistente/seguir-con-sesion/seguir-con-sesion.js';
import { crearEnviarACopilot } from './asistente/enviar-a-copilot/enviar-a-copilot.js';
import { crearEnviarLoPendiente } from './asistente/enviar-lo-pendiente/enviar-lo-pendiente.js';
import { crearDecirAlChat } from './asistente/decir-al-chat/decir-al-chat.js';
import { cambiarModelo } from './asistente/cambiar-modelo/cambiar-modelo.js';
import { pararChat } from './asistente/parar-chat/parar-chat.js';
import { contestarAlChat } from './asistente/contestar-al-chat/contestar-al-chat.js';
import { ponerseAlDia } from './asistente/ponerse-al-dia/ponerse-al-dia.js';
import { crearEncontrarCopilot } from './asistente/encontrar-copilot/encontrar-copilot.js';
import { crearOrdenDeCopilot } from './asistente/orden-de-copilot/orden-de-copilot.js';
import { crearServidorDeConocimiento } from './asistente/servidor-de-conocimiento/servidor-de-conocimiento.js';
import { renombrarServidor } from './asistente/renombrar-servidor/renombrar-servidor.js';
import { crearClaveDeLosRepos } from './asistente/clave-de-los-repos/clave-de-los-repos.js';
import { crearRinconDeLaBase } from './asistente/rincon-de-la-base/rincon-de-la-base.js';
import { crearCarpetaDelChat } from './asistente/carpeta-del-chat/carpeta-del-chat.js';
import { crearQuitarOtrasBases } from './asistente/quitar-otras-bases/quitar-otras-bases.js';
import { crearLanzarCopilot } from './asistente/compartido/lanzar-copilot.js';
import { crearEntrada } from './asistente/compartido/entrada.js';
import { crearCuentaDeCopilot } from './asistente/cuenta-de-copilot/cuenta-de-copilot.js';
import { rutaVerCuentaDeCopilot } from './asistente/ver-cuenta-de-copilot/rutas.js';
import { rutaEntrarEnCopilot } from './asistente/entrar-en-copilot/rutas.js';
import { rutaVerEntradaEnCopilot } from './asistente/ver-entrada-en-copilot/rutas.js';
import { rutaCancelarEntradaEnCopilot } from './asistente/cancelar-entrada-en-copilot/rutas.js';
import { rutaSalirDeCopilot } from './asistente/salir-de-copilot/rutas.js';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))); // sia/

// → { ws, api }: los puertos elegidos, para que la app se los pase a la UI.
export const startBridge = async ({ env = process.env } = {}) => {
  // antes de cualquier conexión: detrás de la VPN, la base de la instancia solo se verifica con los del sistema
  if (!trustSystemCerts(tls)) console.log('[sia] sin los certificados del sistema: detrás de la VPN hace falta Node 22.19 o superior');
  const certsCfg = loadCertsConfig(ROOT);
  const vpnCfg = loadVpnConfig(ROOT);
  const version = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version; } catch { return '0.0.0'; } })();
  const ports = await choosePair(version, { forced: env.SIA_PORT });
  const isWin = os.platform() === 'win32';
  const home = os.homedir();

  // El Node embebido de Electron (v20) no trae WebSocket nativo y supabase-js lo
  // exige al construir el cliente: le damos el de `ws` (en Node 21+ no hace nada).
  if (typeof globalThis.WebSocket === 'undefined') globalThis.WebSocket = WSClient;
  // Red corporativa con proxy MITM: su CA no está en el Node embebido y el fetch
  // a la base de conocimiento falla («self signed certificate»). Agente tolerante
  // SOLO para ese tráfico; la base de la instancia va con el fetch de Node (TLS verificado).
  const insecureAgent = new UndiciAgent({ connect: { rejectUnauthorized: false } });
  const supaFetch = (url, opts = {}) => undiciFetch(url, { ...opts, dispatcher: insecureAgent });

  // lo escribible: en dev, ~/.sia/workspace; empaquetado, userData (SIA_WORKSPACE)
  const workspace = env.SIA_WORKSPACE || path.join(home, '.sia', 'workspace');
  const adjuntos = path.join(workspace, 'uploads');
  const borradores = path.join(workspace, 'lab-drafts');
  const fotos = path.join(workspace, 'issues');
  const metricas = path.join(workspace, 'metrics');
  const bases = path.join(workspace, 'bases');
  fs.rmSync(adjuntos, { recursive: true, force: true });
  fs.mkdirSync(adjuntos, { recursive: true });
  const rinconDeLaBase = crearRinconDeLaBase({ workspace, bases });
  const carpetaDeSkills = (b) => path.join(rinconDeLaBase(b), 'skills');
  const carpetaDelChat = crearCarpetaDelChat({ rinconDe: rinconDeLaBase, skillsDe: carpetaDeSkills, plantillas: path.join(ROOT, 'workspace', 'modes'), renombrar: renombrarServidor });
  const quitarOtrasBases = crearQuitarOtrasBases(bases);
  const encontrarCopilot = crearEncontrarCopilot({ isWin, env });
  const ordenDeCopilot = crearOrdenDeCopilot({ encontrar: encontrarCopilot, isWin, comspec: env.COMSPEC });
  const servidorDeConocimiento = crearServidorDeConocimiento({ execPath: process.execPath, servidor: path.join(ROOT, 'mcp', 'index.js') });
  const claveDeLosRepos = crearClaveDeLosRepos({ carpeta: workspace, isWin });
  const config = createConfigStore(path.join(home, '.sia', 'config.json'));
  // Remedy: el de las credenciales de la persona o, con el sandbox encendido, el Remedy falso (npm run sandbox)
  const remedy = createRemedyClient({ config: () => remedyOf(config.read()), fetch });
  const candado = crearCandado(config);
  const lock = { locked: candado.echado };


  // La base de la instancia (quién entra, con qué vistas y qué conocimiento ve)
  const platform = createPlatformClient({ ...(loadPlatformConfig(ROOT, env) || { url: '', key: '' }), fetch, certsHelpUrl: certsCfg.helpUrl });
  const auth = crearAutenticacion({ platform, readConfig: config.read, writeConfig: config.write });
  // la S, «Reintentar» y Snowflake: los certificados recién instalados valen sin reiniciar SIA
  const refreshCerts = async () => trustSystemCerts(tls, await readSystemCerts(execFile, process.execPath).catch(() => undefined));
  const fijarProyectos = crearFijarProyectos(platform);
  const ponerAlDiaClaves = crearPonerAlDiaClaves(platform);
  const quitarClaves = crearQuitarClaves(platform);
  const revisarClaves = crearRevisarClaves(platform);

  const baseAsignada = crearBaseAsignada((b) => applyBase(b));
  const cargarBaseAsignada = crearCargarBaseAsignada(platform, auth, baseAsignada, revisarClaves);
  const recargarBaseAsignada = crearRecargarBaseAsignada(platform, auth, baseAsignada);
  const asegurarBaseAsignada = crearAsegurarBaseAsignada(platform, auth, baseAsignada);
  const abrirBase = crearAbrirBase({ createClient, fetch: supaFetch });
  const estadosDeLaBase = new Map();
  const estadoDeLaBase = crearEstadoDeLaBase(abrirBase, estadosDeLaBase);
  const necesitaEsquema = crearNecesitaEsquema(estadoDeLaBase);
  const proyectosVisibles = crearProyectosVisibles({ abrirBase, necesitaEsquema });
  const base = { current: baseAsignada.actual, clientFor: abrirBase, permsFor: crearPermisosEnLaBase(estadoDeLaBase), accessibleProjects: proyectosVisibles };
  const ultimasDeSkills = new Map();
  const sincronizarSkills = crearSincronizarSkills({ clientePara: abrirBase, necesitaEsquema, leerTodo: leerPorTandas, renombrar: renombrarServidor, carpetaDe: carpetaDeSkills, ultimas: ultimasDeSkills });
  const ponerAlDiaSkills = crearPonerAlDiaSkills(sincronizarSkills, ultimasDeSkills);
  const skillsOf = (b) => catalogoDeSkills(carpetaDeSkills(b));
  // otra base (o ninguna): fuera lo cacheado de la anterior y la copia local de skills se rehace
  const applyBase = async (b) => {
    estadosDeLaBase.clear();
    console.log(b ? `[sia] base de conocimiento en uso: ${b.name}` : '[sia] sin base de conocimiento en uso');
    quitarOtrasBases(b);
    await sincronizarSkills(b);
  };

  const ficheroDeLaFoto = path.join(fotos, 'foto.json');
  // la foto, de Remedy (el de la persona o, con el Sandbox encendido, el falso); sin él, del CSV
  const foto = crearFoto(ficheroDeLaFoto, { remedy, registrar: console.warn });
  // los Jira de los escalados: el de la persona o, con el Sandbox encendido, el falso; sin él, los de prueba del fichero
  const jiraDeLosEscalados = () => jiraOf(config.read());
  const vigiaDeJira = vigilarLosJira({ foto, fichero: path.join(fotos, 'jira-prueba.json'), jira: crearJira({ configuracion: jiraDeLosEscalados, fetch }), configuracion: jiraDeLosEscalados, registrar: console.warn });
  const conLaFoto = { foto, platform };
  // lo que escribe en Remedy: coger una issue y sus notas
  const enRemedy = escrituraEnRemedy(remedy, foto);
  const conRemedy = { foto, platform, enRemedy };
  // las relaciones: lo que se lee de Remedy al momento (las relaciones, las de un grupo que la foto no tiene y las
  // resueltas de hasta 3 meses) y relacionar en Remedy
  const conRelaciones = { foto, platform, enRemedy, lectura: lecturaDeRemedy(remedy) };
  const conBorradores = { foto, platform, borradores: abrirBorradores(path.join(fotos, 'borradores.sqlite')) };
  // la cuenta de Copilot (Configuración → Proveedores IA): la suya, sin ninguna clave de GitHub en el entorno;
  // al iniciarla, los chats que la esperaban siguen
  const lanzarCopilot = crearLanzarCopilot({ spec: ordenDeCopilot, env: () => cleanEnv({ ...env }), spawn, isWin });
  const cuentaDeCopilot = crearCuentaDeCopilot(lanzarCopilot);
  const entradaEnCopilot = crearEntrada({ lanzar: lanzarCopilot, alEntrar: () => seguirLosChats() });
  process.once('exit', entradaEnCopilot.cancelar);
  const enviarACopilot = crearEnviarACopilot((chat, fin) => acabarTurno(chat, fin));
  const enviarLoPendiente = crearEnviarLoPendiente(enviarACopilot);
  const acabarTurno = crearAcabarTurno({ avisarDelFallo: crearAvisarDelFallo(cuentaDeCopilot), enviarLoPendiente });
  const arrancarChat = crearArrancarChat({ orden: ordenDeCopilot, spawn, atienden: [contarLoQueDice, preguntarALaPersona, aceptarSinPreguntar, crearSeguirElTurno(acabarTurno)] });
  const decirAlChat = crearDecirAlChat({ cambiarModelo, parar: pararChat, enviar: enviarACopilot, enviarLoPendiente });
  const abiertos = crearAbiertos(() => wss.clients);
  const aceptarConexion = crearAceptarConexion({ auth, deEsteEquipo: isLoopback });
  const permisoDeChat = crearPermisoDeChat(auth);
  const instalado = () => encontrarCopilot() !== null;
  const lanzarChat = crearLanzarChat({
    instalado, proyectosVisibles, ponerseAlDia, abiertos, base: baseAsignada.actual, servidor: servidorDeConocimiento, carpeta: carpetaDelChat, arrancar: arrancarChat, enviar: enviarACopilot, nuevoId: randomUUID, registrar: console.log,
    // cleanEnv poda el entorno heredado y userEnv pone encima las credenciales
    // personales, leídas frescas en cada sesión: ese orden importa.
    entorno: () => claveDeLosRepos({ ...cleanEnv({ ...env }), ...userEnv(config.read()) }),
  });
  const empezarChat = crearEmpezarChat({
    abrirChat: crearAbrirChat({ permiso: permisoDeChat, lanzar: lanzarChat }),
    abrirChatDeIssue: crearAbrirChatDeIssue({ permiso: permisoDeChat, buscar: foto.buscar, abiertos, lanzar: lanzarChat, ponerseAlDia }),
  });
  const seguirLosChats = crearSeguirLosChats({ abiertos, seguir: seguirConSesion });
  const atenderConexion = crearAtenderConexion({
    bloqueado: lock.locked, abiertos,
    saludar: crearSaludar({ base: baseAsignada.actual, ponerAlDiaSkills, instalado, skillsDe: skillsOf, abiertos }),
    delSocket: new Map([
      ['start', empezarChat],
      ['attach', crearReengancharChat({ permiso: permisoDeChat, abiertos, ponerseAlDia })],
      ['kill', crearCerrarChat(abiertos)],
    ]),
    delChat: new Map([
      ['say', decirAlChat],
      ['stop', pararChat],
      ['answer', contestarAlChat],
      ['auth-check', crearComprobarSesion({ verCuenta: cuentaDeCopilot, seguir: seguirConSesion })],
    ]),
  });

  const quienLlama = (req) => auth.context(req.headers['x-sia-auth']);
  const noEncontrado = (_, res) => json(res, 404, { error: 'no encontrado' });
  const rutasSesion = new Map([
    ['me', rutaSesionGuardada(auth, cargarBaseAsignada)],
    ['login', rutaEntrar(auth, cargarBaseAsignada)],
    ['check', rutaComprobarEquipo({ platform, refreshCerts, onVpn: (host) => onVpn(lookup, host), vpnHost: vpnCfg.probeHost })],
    ['password', rutaElegirContrasena(auth, platform)],
    ['logout', rutaCerrarSesion(auth, baseAsignada.olvidar)],
  ]);
  const rutasRoles = new Map([
    ['GET roles', rutaListarRoles(platform)],
    ['POST roles', rutaCrearRol(platform)],
    ['PUT roles/:id', rutaEditarRol(platform, revisarClaves)],
    ['DELETE roles/:id', rutaBorrarRol(platform)],
    ['GET rules', rutaListarReglas(platform)],
  ]);
  const rutasPersonas = new Map([
    ['GET', rutaListarPersonas(platform)],
    ['POST', rutaDarDeAlta(platform, fijarProyectos, ponerAlDiaClaves)],
    ['PUT :id', rutaEditarPersona(platform, ponerAlDiaClaves, auth.refreshProfile)],
    ['DELETE :id', rutaBorrarPersona(platform, quitarClaves)],
  ]);
  const rutaDeEquipo = (req, partes) => rutasRoles.get(`${req.method} ${partes[0]}${partes[1] === undefined ? '' : '/:id'}`) ?? rutasPersonas.get(`${req.method}${partes[0] === undefined ? '' : ' :id'}`) ?? noEncontrado;
  const rutasIssues = new Map([
    ['GET', rutaVerMesa({ foto, platform, visto: vigiaDeJira.visto, leerConfig: config.read })],
    ['POST csv', rutaCargarFoto(ficheroDeLaFoto, remedy)],
    ['POST escalations check', rutaMirarLosJira(vigiaDeJira.mirar)],
    ['GET teammates', rutaListarCompaneros(platform)],
    ['GET search', rutaBuscarIssue(conLaFoto)],
    ['POST next', rutaCogerSiguiente(conRemedy)],
    ['GET :id', rutaVerIssue(conRelaciones)],
    ['GET :id timeline', rutaVerSeguimiento(platform)],
    ['POST :id release', rutaDevolverALaCola(platform)],
    ['POST :id take', rutaPasarAMiMesa(conRemedy)],
    ['POST :id transfer', rutaTraspasarIssue(conLaFoto)],
    ['POST :id notes', rutaAnotarIssue(conRemedy)],
    ['PUT :id notes :n', rutaEditarNota(platform)],
    ['GET :id recurrence', rutaBuscarRecurrencia(conRelaciones)],
    ['POST :id recurrence plan', rutaPrepararRecurrencia(conRelaciones)],
    ['POST :id recurrence', rutaRelacionarRecurrencia(conRelaciones)],
    ['POST :id recurrence none', rutaAnotarSinRecurrencia(conRelaciones)],
    ['GET :id background', rutaBuscarAntecedentes(conRelaciones)],
    ['POST :id background plan', rutaPrepararAntecedentes(conRelaciones)],
    ['POST :id background', rutaRelacionarAntecedentes(conRelaciones)],
    ['POST :id background register', rutaRegistrarAntecedentes(conRelaciones)],
    ['POST :id background none', rutaAnotarSinAntecedentes(conRelaciones)],
    ['GET :id detail', rutaVerIncidencia(conRelaciones)],
    ['GET :id resolve', rutaAbrirResolver(conBorradores)],
    ['POST :id resolve', rutaResolverIssue(conBorradores)],
    ['PUT :id draft', rutaGuardarBorradorDeResolver(conBorradores)],
    ['PUT :id draft file', rutaAdjuntarImagen(conBorradores)],
    ['GET :id draft file :n', rutaVerImagen(conBorradores)],
    ['DELETE :id draft file :n', rutaQuitarImagen(conBorradores)],
    ['GET :id escalate', rutaAbrirEscalar(conBorradores)],
    ['POST :id escalate', rutaEscalarIssue(conBorradores)],
    ['PUT :id escalate draft', rutaGuardarBorradorDeEscalar(conBorradores)],
  ]);
  const rutasBacklog = new Map([
    ['GET', rutaVerBacklog(conLaFoto)],
    ['GET people', rutaListarEquipoDeIssues(platform)],
    ['GET rules', rutaListarReglasDePriorizacion(platform)],
    ['POST rules', rutaCrearRegla(platform)],
    ['PUT rules :id', rutaEditarRegla(platform)],
    ['DELETE rules :id', rutaBorrarRegla(platform)],
    ['GET :id', rutaVerIssueDelBacklog(conLaFoto)],
    ['POST :id assign', rutaAsignarIssue(conLaFoto)],
  ]);
  const rutasConocimiento = new Map([
    ['GET base', rutaVerBase(platform)],
    ['PUT people/:id/projects', rutaAsignarProyectos(fijarProyectos, ponerAlDiaClaves, (who) => recargarBaseAsignada(who.token))],
  ]);
  const rutasEnlaces = new Map([
    ['GET', rutaListarEnlaces],
    ['POST', rutaCrearEnlace],
    ['PUT :id', rutaEditarEnlace],
    ['DELETE :id', rutaBorrarEnlace],
  ]);
  const rutasCopilot = new Map([
    ['GET copilot', rutaVerCuentaDeCopilot(cuentaDeCopilot)],
    ['POST copilot/login', rutaEntrarEnCopilot(entradaEnCopilot)],
    ['GET copilot/login', rutaVerEntradaEnCopilot(entradaEnCopilot)],
    ['POST copilot/cancel', rutaCancelarEntradaEnCopilot(entradaEnCopilot)],
    ['POST copilot/logout', rutaSalirDeCopilot(lanzarCopilot)],
  ]);
  const rutasAdjuntos = new Map([
    ['POST upload', rutaSubirAdjunto(adjuntos)],
    ['GET uploads', rutaVerAdjunto(adjuntos)],
  ]);
  const rutasBorradores = new Map([
    ['GET', rutaListarBorradores(borradores)],
    ['GET :id', rutaVerBorrador(borradores)],
    ['PUT :id', rutaGuardarBorrador(borradores)],
    ['DELETE :id', rutaBorrarBorrador(borradores)],
  ]);
  const rutasSkills = new Map([
    ['GET groups', rutaListarVisibilidades],
    ['GET skills', rutaListarSkills],
    ['GET skills/:id', rutaVerSkill],
    ['POST skills/publish', rutaPublicarSkill(sincronizarSkills)],
    ['POST skills/refresh', rutaRefrescarSkills(sincronizarSkills, skillsOf)],
    ['DELETE skills/:id', rutaBorrarSkill(carpetaDeSkills, sincronizarSkills)],
  ]);
  const rutasAdministracion = new Map([
    ['GET check', rutaVerPermisos],
    ['GET projects', rutaListarProyectos(leerPorTandas)],
    ['POST projects', rutaCrearProyecto],
    ['DELETE projects/:id', rutaBorrarProyecto(() => sincronizarSkills(baseAsignada.actual()))],
  ]);
  const rutasCandado = new Map([
    [undefined, rutaEstado(candado)],
    ['on', rutaBloquear(candado, quienLlama)],
    ['key', rutaCambiarPin(candado, quienLlama)],
    ['off', rutaDesbloquear(candado)],
  ]);
  // El conector de Snowflake pesa: se carga al arrancar, en segundo plano, para que el primer clic en Métricas
  // no espere. Si falla, se reintenta al actualizar.
  let snowflakeSdk = null;
  const loadSdk = async () => (snowflakeSdk ??= (await import('snowflake-sdk')).default);
  loadSdk().catch((e) => console.error(`[sia] conector de Snowflake sin cargar (se reintenta al actualizar): ${e.message}`));
  const ahora = () => new Date();
  const repositorioDeMetricas = crearRepositorio({ DatabaseSync, fichero: path.join(metricas, 'incidencias.sqlite'), fs, ahora });
  const cargaDeMetricas = crearCarga();
  const copiaDeMetricas = crearCopia({ repositorio: repositorioDeMetricas, carpeta: metricas, fs, ahora, registrar: console.log });
  const enLaVpnDelCliente = async () => !vpnCfg.probeHost || onVpn(lookup, vpnCfg.probeHost);
  const dependenciasDeMetricas = { carga: cargaDeMetricas, copia: copiaDeMetricas, repositorio: repositorioDeMetricas, ahora, registrar: console.log };
  const rutasMetricas = new Map([
    ['GET ', rutaVerMetricas(copiaDeMetricas)],
    ['GET ready', rutaComprobarSnowflake(enLaVpnDelCliente)],
    ['GET progress', rutaVerAvance(cargaDeMetricas)],
    ['POST update', rutaActualizarMetricas({
      ...dependenciasDeMetricas,
      snowflake: crearSnowflake({ cargarConector: loadSdk, configuracion: () => cleanSnowflake(config.read().snowflake), ayudaDeCertificados: certsCfg.helpUrl, releerCertificados: refreshCerts, enLaVpn: enLaVpnDelCliente, registrar: console.log }),
      jira: crearJira({ configuracion: () => cleanJira(config.read().jira), fetch }),
    })],
    ['POST csv', rutaCargarCsv(dependenciasDeMetricas)],
    ['POST cancel', rutaCancelarCarga(cargaDeMetricas)],
    ['POST clear', rutaBorrarHistorico(dependenciasDeMetricas)],
    ['GET sql', rutaConstruirSql],
  ]);
  const rutasConfiguracion = new Map([
    ['GET', rutaVerConfiguracion(config, version)],
    ['PUT', rutaGuardarConfiguracion(config, vigiaDeJira.mirar)],
    ['POST remedy/check', rutaProbarRemedy(remedy)],
  ]);
  const routes = {
    auth: (req, res, accion) => (rutasSesion.get(accion) ?? noEncontrado)(req, res),
    lock: (req, res, accion) => (rutasCandado.get(accion) ?? noEncontrado)(req, res),
    config: (req, res, partes) => (rutasConfiguracion.get(`${req.method}${partes.length ? ` ${partes.join('/')}` : ''}`) ?? noEncontrado)(req, res),
    providers: (req, res, [proveedor, accion]) => (rutasCopilot.get(`${req.method} ${proveedor}${accion === undefined ? '' : `/${accion}`}`) ?? noEncontrado)(req, res),
    users: (req, res, partes, who) => rutaDeEquipo(req, partes)(req, res, partes, who),
    knowledge: (req, res, partes, who) => (rutasConocimiento.get(`${req.method} ${partes.map((parte, i) => (i === 1 ? ':id' : parte)).join('/')}`) ?? noEncontrado)(req, res, partes, who),
    issues: (req, res, partes, who, consulta) => (rutaPorForma(rutasIssues, req.method, partes) ?? noEncontrado)(req, res, partes, who, consulta),
    backlog: (req, res, partes, who, consulta) => (rutaPorForma(rutasBacklog, req.method, partes) ?? noEncontrado)(req, res, partes, who, consulta),
    metrics: (req, res, partes, who, consulta) => (rutasMetricas.get(`${req.method} ${partes.join('/')}`) ?? noEncontrado)(req, res, partes, who, consulta),
    projects: (req, res, partes, contexto) => (rutasAdministracion.get(`${req.method} ${partes[0]}${partes[1] === undefined ? '' : '/:id'}`) ?? noEncontrado)(req, res, partes, contexto),
    access: (req, res, partes, contexto) => (`${req.method} ${partes.join('/')}` === 'GET projects' ? rutaListarProyectosVisibles(proyectosVisibles) : noEncontrado)(req, res, partes, contexto),
    skills: (req, res, partes, contexto) => (rutasSkills.get(`${req.method} ${partes[0]}${partes[1] === undefined ? '' : `/${req.method === 'POST' ? partes[1] : ':id'}`}`) ?? noEncontrado)(req, res, partes, contexto),
    drafts: (req, res, partes, contexto) => (rutasBorradores.get(`${req.method}${partes[0] === undefined ? '' : ' :id'}`) ?? noEncontrado)(req, res, partes, contexto),
    links: (req, res, partes, contexto) => (rutasEnlaces.get(`${req.method}${partes[0] === undefined ? '' : ' :id'}`) ?? noEncontrado)(req, res, partes, contexto),
    uploads: (req, res, partes) => (rutasAdjuntos.get(`${req.method} ${partes[0]}`) ?? noEncontrado)(req, res, partes.slice(1)),
    updates: (req, res, db) => (req.method === 'GET' ? rutaComprobarVersion(version) : noEncontrado)(req, res, db),
  };
  // el ping: hay un SIA y sus puertos. dev: corre con node, no en la app
  const ping = () => ({ sia: true, version, dev: !process.versions.electron, ws: ports.ws, api: ports.api });

  // Solo escucha en esta máquina: la web llega por file:// (app) o por Vite (dev).
  const HOST = '127.0.0.1';
  const apiServer = http.createServer(createRouter({ ping, base, auth, lock, routes, ensureBase: asegurarBaseAsignada }));
  // puerto ocupado por otro SIA: no es fatal, la UI hablará con el que ya escucha
  const inUse = (port) => (err) => { if (err.code === 'EADDRINUSE') console.warn(`[sia] puerto ${port} en uso — usando la instancia existente`); else throw err; };
  apiServer.on('error', inUse(ports.api));
  apiServer.listen(ports.api, HOST, () => console.log(`[sia] lab API en http://localhost:${ports.api}`));
  await applyBase(null); // sin sesión aún: sin base (llega al iniciar sesión)

  // El socket de los chats: solo desde esta máquina y con sesión iniciada, comprobada al aceptar la conexión
  const wss = new WebSocketServer({ host: HOST, port: ports.ws, maxPayload: 2 ** 21, verifyClient: (info, cb) => { aceptarConexion(info.req).then((ok) => cb(ok, 401, 'Inicia sesión.')); } });
  wss.on('error', inUse(ports.ws));
  wss.on('connection', atenderConexion);
  console.log(`[sia] chats en ws://localhost:${ports.ws}`);
  return ports;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const senal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(senal, () => process.exit());
  await startBridge();
}
