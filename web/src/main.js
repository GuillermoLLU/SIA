import './style.css';
import './ui/loader.css';
import logoUrl from './logo.png';
import { createApi } from './ui/api.js';
import { createDialogs } from './ui/dialog.js';
import { createToast } from './ui/dom.js';
import { bridgeFromQuery, discoverBridge } from './app/discover.js';
import { canView, baseNav, firstView, showsDock, usesTopbar, dockItems } from './app/nav.js';
import { createViews } from './app/views.js';
import { mountTopbar } from './app/topbar.js';
import { mountDock } from './app/dock.js';
import { createPermsWatch } from './app/perms.js';
import { startIntro, reveal, revealDesk } from './app/intro.js';
import { sesionGuardada } from './acceso/compartido/sesion-guardada.js';
import { iniciarSesion } from './acceso/iniciar-sesion/iniciar-sesion.js';
import { elegirContrasena } from './acceso/elegir-contrasena/elegir-contrasena.js';
import { montarCerrarSesion } from './acceso/cerrar-sesion/cerrar-sesion.js';
import { paintCachedTheme, mountTheme } from './theme/apply.js';
import { currentLightVars } from './theme/print-vars.js';
import { crearPuerta } from './acceso/desbloquear/puerta.js';
import { montarBloquear } from './acceso/bloquear/bloquear.js';
import { montarCambiarPin } from './acceso/cambiar-pin/cambiar-pin.js';
import { CORP_HTML } from './app/corp.js';
import { crearAdjuntar } from './asistente/adjuntar/adjuntar.js';
import { crearBusqueda } from './asistente/buscar-en-la-conversacion/buscar-en-la-conversacion.js';
import { montarChat } from './asistente/chat/chat.js';
import { montarChatDeIssue } from './asistente/chat-de-issue/chat-de-issue.js';
import { crearCajaDeEscribir } from './asistente/caja-de-escribir/caja-de-escribir.js';
import { crearContestar } from './asistente/contestar-a-copilot/contestar-a-copilot.js';
import { crearMontarConversacion } from './asistente/conversacion/conversacion.js';
import { crearElegirModelo } from './asistente/elegir-modelo/elegir-modelo.js';
import { crearEnDirecto } from './asistente/en-directo/en-directo.js';
import { esconderLaCaja } from './asistente/esconder-la-caja/esconder-la-caja.js';
import { crearHablar } from './asistente/hablar-con-el-chat/hablar-con-el-chat.js';
import { crearHilo } from './asistente/hilo/hilo.js';
import { crearPanel } from './asistente/panel-de-chat/panel-de-chat.js';
import { crearPortada } from './asistente/portada/portada.js';
import { seguirLosChats } from './asistente/seguir-los-chats/seguir-los-chats.js';
import { crearSinSesion } from './asistente/sin-sesion/sin-sesion.js';
import { montarPaletaDeSkills } from './conocimiento/paleta-de-skills/paleta-de-skills.js';
import { mountSettings } from './settings/settings-view.js';
import { montarCuentaDeCopilot } from './asistente/cuenta-de-copilot/cuenta-de-copilot.js';
import { montarLaboratorio } from './conocimiento/laboratorio/laboratorio.js';
import { montarGestionDeEnlaces } from './conocimiento/gestionar-enlaces/gestionar-enlaces.js';
import { montarAdministracionDeProyectos } from './conocimiento/administrar-proyectos/administrar-proyectos.js';
import { VIEWS } from './users/views.js';
import { montarGestionRoles } from './acceso/gestionar-roles/gestionar-roles.js';
import { montarGestionPersonas } from './acceso/gestionar-personas/gestionar-personas.js';
import { origenDe } from './incidencias/compartido/ayudantes-origen.js';
import { crearBacklog } from './incidencias/ver-backlog/ver-backlog.js';
import { crearPanelDeLaIssue } from './incidencias/ver-issue-del-backlog/ver-issue-del-backlog.js';
import { crearAsignacion } from './incidencias/asignar-issue/asignar-issue.js';
import { montarGestionDeReglas } from './incidencias/gestionar-reglas/gestionar-reglas.js';
import { crearDivisor } from './incidencias/dividir-issue/dividir-issue.js';
import { crearLlamada } from './incidencias/registrar-llamada/registrar-llamada.js';
import { crearContacto } from './incidencias/contactar-centro/contactar-centro.js';
import { crearReasignacion } from './incidencias/reasignar-escalado/reasignar-escalado.js';
import { crearReclamacion } from './incidencias/reclamar-respuesta/reclamar-respuesta.js';
import { crearAtenderLlamada } from './incidencias/atender-llamada/atender-llamada.js';
import { crearEscritura } from './incidencias/escribir-nota/escribir-nota.js';
import { crearEdicion } from './incidencias/editar-nota/editar-nota.js';
import { crearSeguimiento } from './incidencias/ver-seguimiento/ver-seguimiento.js';
import { crearDevolucion } from './incidencias/devolver-a-la-cola/devolver-a-la-cola.js';
import { crearCogida } from './incidencias/coger-siguiente/coger-siguiente.js';
import { crearCarga } from './incidencias/cargar-foto/cargar-foto.js';
import { crearMirada } from './incidencias/mirar-los-jira/mirar-los-jira.js';
import { crearSeguimientoDeEscalados } from './incidencias/seguir-escalados/seguir-escalados.js';
import { crearDatos } from './incidencias/datos-de-la-issue/datos-de-la-issue.js';
import { detalleHtml } from './incidencias/detalle-de-la-issue/detalle-de-la-issue.js';
import { relacionadasHtml } from './incidencias/ver-relacionadas/ver-relacionadas.js';
import { crearAcciones } from './incidencias/acciones-de-la-issue/acciones-de-la-issue.js';
import { crearPantalla } from './incidencias/pantalla-de-trabajo/pantalla-de-trabajo.js';
import { cifrasHtml } from './incidencias/ver-mis-cifras/ver-mis-cifras.js';
import { historicoHtml } from './incidencias/ver-mi-historico/ver-mi-historico.js';
import { diaHtml } from './incidencias/ver-mi-dia/ver-mi-dia.js';
import { enCursoHtml } from './incidencias/ver-en-curso/ver-en-curso.js';
import { resueltasHtml } from './incidencias/ver-resueltas/ver-resueltas.js';
import { crearCajaDeTraspaso } from './incidencias/ver-el-traspaso/ver-el-traspaso.js';
import { crearMesa } from './incidencias/ver-la-mesa/ver-la-mesa.js';
import { crearApertura } from './incidencias/abrir-la-issue/abrir-la-issue.js';
import { crearVentanas } from './incidencias/abrir-las-acciones/abrir-las-acciones.js';
import { crearTraspaso } from './incidencias/traspasar-issue/traspasar-issue.js';
import { crearEscalador } from './incidencias/escalar-issue/escalar-issue.js';
import { crearResolver } from './incidencias/resolver-issue/resolver-issue.js';
import { mountWorkView } from './metrics/equipo/work-view.js';
import { mountMetricsView } from './metrics/metrics-view.js';
import { abrirConstruirSql } from './metricas/construir-sql/construir-sql.js';
import { abrirCargarCsv } from './metricas/cargar-csv/cargar-csv.js';
import { abrirBorrarHistorico } from './metricas/borrar-historico/borrar-historico.js';
import { prepararActualizarMetricas } from './metricas/actualizar-metricas/actualizar-metricas.js';
import { abrirPrimeraCarga } from './metricas/primera-carga/primera-carga.js';
import { abrirExportarPdf } from './metricas/exportar-pdf/exportar-pdf.js';
import { crearPestanaModulos } from './metricas/ver-modulos/ver-modulos.js';
import { crearPestanaPendienteDeCliente } from './metricas/ver-pendiente-de-cliente/ver-pendiente-de-cliente.js';
import { crearPestanaTiempos } from './metricas/ver-tiempos/ver-tiempos.js';
import { crearPestanaUsoDeLaIa } from './metricas/ver-uso-de-la-ia/ver-uso-de-la-ia.js';
import { crearPestanaResolucion } from './metricas/ver-resolucion/ver-resolucion.js';
import { crearPestanaSlas } from './metricas/ver-slas/ver-slas.js';
import { crearPestanaResumen } from './metricas/ver-resumen/ver-resumen.js';
import { crearComparacionDePeriodos } from './metricas/comparar-periodos/comparar-periodos.js';
import { crearPestanaBacklog } from './metricas/ver-backlog/ver-backlog.js';
import { crearPestanaEntrantes } from './metricas/ver-entrantes/ver-entrantes.js';
import { crearPestanaEscalados } from './metricas/ver-escalados/ver-escalados.js';
import { crearPestanaTurnos } from './metricas/ver-turnos/ver-turnos.js';
import { crearPestanaRendimiento } from './metricas/ver-rendimiento/ver-rendimiento.js';
import { createMetricsApi } from './metrics/metrics-api.js';

const $ = (id) => document.getElementById(id);
document.documentElement.classList.add('styled'); // los estilos ya están: la página puede verse (index.html)
startIntro(); // las barras esperan al saludo de la portada (app/intro.js)

// Favicon de la pestaña (la S) y la S de las pantallas completas.
document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon', href: logoUrl }));
const LOGO_HTML = `<div class="lock-logo" role="img" aria-label="SIA" style="--logo: url('${logoUrl}')"></div>`;

/* ── Dónde está el bridge y quién eres ───────────────────────────── */
const { wsUrl: bridgeWs, apiBase } = bridgeFromQuery(new URLSearchParams(location.search)) || await discoverBridge();
let conSesion = false;

// El cliente del bridge, con la sesión. Una sesión que ya no vale vuelve al
// inicio de sesión; un 423 es el candado del bridge.
const api = createApi(apiBase, () => (conSesion ? sesionGuardada.cabeceras() : {}), {
  onReply: (status, data) => {
    if (status === 401 && data.auth) location.reload();
    if (status === 423 && data.locked) gate.abrir();
  },
});
const gate = crearPuerta({ api, logoHtml: LOGO_HTML, corpHtml: CORP_HTML });

// Si la pantalla se quedó bloqueada (ventana recargada, app cerrada y reabierta),
// la puerta va ANTES de conectar nada: con el candado echado el bridge tampoco
// acepta sockets nuevos.
try {
  const st = await api('/lock', { timeoutMs: 1500 });
  if (st.locked) { paintCachedTheme(); await gate.abrir({ largo: st.len }); }
} catch { /* bridge sin arrancar o anterior al candado: sin puerta */ }
const puertaSesion = { apiBase, logoHtml: LOGO_HTML, corpHtml: CORP_HTML, pintarTema: paintCachedTheme };
const user = await elegirContrasena({ ...puertaSesion, usuario: await iniciarSesion({ ...puertaSesion, dev: import.meta.env.DEV }) });
conSesion = true;
const wsUrl = () => `${bridgeWs}?a=${encodeURIComponent(sesionGuardada.token())}`;

/* ── Piezas comunes y el Chat ──────────────────────────────────── */
const dialogs = createDialogs($('dialog-overlay'));
const toast = createToast($('toast'));
let chat = null;
let palette = null;
mountTheme({ toggleEl: $('theme-toggle') });
// Copilot sin sesión iniciada (la tarjeta del chat): a Configuración → Proveedores IA
const openProviders = () => settings.open('proveedores');
const montarConversacion = crearMontarConversacion({ apiBase, crearHilo, crearEnDirecto, crearContestar, crearSinSesion, crearCajaDeEscribir, crearBusqueda, esconderLaCaja, crearElegirModelo });
const hablar = crearHablar({ direccion: wsUrl, dialogos: dialogs, montarConversacion });
chat = montarChat({
  casa: $('view-chat'), pila: $('chat-stack'), api, direccion: wsUrl, dialogos: dialogs, nombre: user.name,
  hablar, crearPanel, crearPortada, crearAdjuntar, seguirLosChats,
  alBloquear: gate.abrir, alTenerSkills: (list) => palette.ponerSkills(list),
  alPintarPrimero: (first) => { if (firstView(user) === 'chat') reveal(first); },
  alEntrar: openProviders,
  alPedirSkills: () => palette.alternar(),
});
palette = montarPaletaDeSkills({ casa: document.querySelector('.app'), hayChat: chat.admiteOrdenes, mandar: chat.ordenar });

/* ── Configuración ─────────────────────────────────────────────── */
const settings = mountSettings({ api });
montarCuentaDeCopilot({ api, settings, toast, dialogs });
montarCerrarSesion({ apiBase, boton: $('logout-btn') });
const linksDirectory = montarGestionDeEnlaces({ api, dialogs, settings });

/* ── Vistas: una a la vista cada vez (app/views.js, más abajo) ─── */
const perms = createPermsWatch({
  api,
  onUpdate: (access, { quiet, changed }) => {
    const show = baseNav(user, access);
    settings.showBox('skills', show.lab);
    if (!show.lab && views.current() === 'lab') views.show(firstView(user));
    settings.showBox('administracion', show.admin);
    linksDirectory.show(show.links, show.linksEdit);
    // el catálogo de skills (Configuración → Skills) depende de esos permisos: al día si han cambiado
    lab.alRevisarPermisos({ quiet, changed, lab: show.lab });
  },
  onLost: () => { // sin base (o bridge caído) no hay vista que abrir: fuera lo que depende de ella
    settings.showBox('skills', false);
    settings.showBox('administracion', false);
    linksDirectory.show(false);
    if (views.current() === 'lab') views.show(firstView(user));
  },
});
// Las skills: el catálogo en Configuración → Skills; abrir una cierra el modal y el editor ocupa la
// pantalla; al volver, de nuevo el catálogo sobre la vista que había.
let beforeLab = firstView(user);
const lab = montarLaboratorio({
  api, dialogs, permisos: perms.perms, alActualizar: palette.ponerSkills,
  alAbrir: () => { if (views.current() !== 'lab') beforeLab = views.current(); settings.close(); views.go('lab'); },
  alVolver: () => { views.go(beforeLab); settings.open('skills'); },
});
settings.onPane((name) => { if (name === 'skills') lab.mostrar(); });
montarAdministracionDeProyectos({ api, dialogs, toast, settings });
// Gestión del equipo (users/): la caja Equipo de Configuración; «Métricas equipo» cierra el modal y
// abre las métricas del equipo si también tiene esa vista.
settings.showBox('equipo', canView(user, 'people'));
const usersView = canView(user, 'people')
  ? montarGestionPersonas($('settings-people'), { api, me: user, toast, dialogs, onMetrics: canView(user, 'metrics') ? () => { settings.close(); views.go('metrics'); PANELS.find((p) => p.name === 'metrics').ui?.showTeam(); } : undefined, onScreen: (sub) => settings.setFull(!!sub, sub?.back ?? null, sub?.parent ?? null), montarRoles: (host, dependencias) => montarGestionRoles(host, { ...dependencias, api }) })   // la ficha, el alta y los roles, a todo el ancho; la lista, con los enlaces
  : null;
settings.onPane((name) => { if (name === 'equipo') { usersView.reset(); usersView.refresh(); } });
settings.showBox('priorizacion', canView(user, 'backlog'));
const priorizacion = canView(user, 'backlog') ? montarGestionDeReglas($('settings-rules'), { api, dialogos: dialogs, avisar: toast, alCambiar: () => PANELS.find((p) => p.name === 'backlog')?.ui?.show?.() }) : null;
settings.onPane((name) => { if (name === 'priorizacion') { settings.setFull(true); priorizacion.mostrar(); } });
const montarLaMesa = (root) => {
  const seguimiento = crearSeguimiento(root, { api, yo: user });
  const datos = crearDatos(root);
  const escritura = crearEscritura(root, { api, avisar: toast, alAnotar: seguimiento.ponerseAlDia });
  crearDevolucion(root, { api, dialogos: dialogs, avisar: toast, avisarDelFallo: toast.error, alDevolver: () => mesa.ponerseAlDia(), issueAbierta: () => apertura.abierta() });
  crearEdicion(root, { api, avisar: toast, issueAbierta: () => apertura.abierta(), notaDe: seguimiento.entrada, alAbrir: seguimiento.abrir, alCancelar: seguimiento.repintar, alEditar: seguimiento.ponerseAlDia });
  const atencion = crearAtenderLlamada(root, { api, avisar: toast });
  const cajaDeTraspaso = crearCajaDeTraspaso(root);
  const pantalla = crearPantalla(root, { alEnsenarSeguimiento: seguimiento.alEnsenar, alVolver: () => mesa.volverAlPanel() });
  const carga = crearCarga(root, { api, avisar: toast, avisarDelFallo: toast.error, alEmpezar: () => mesa.pintar(), alCargar: () => mesa.ponerseAlDia() });
  const mirada = crearMirada(root, { api, avisar: toast, avisarDelFallo: toast.error, alMirar: () => mesa.ponerseAlDia() });
  const cogida = crearCogida(root, { api, avisar: toast, avisarDelFallo: toast.error, alCoger: () => mesa.ponerseAlDia(), abrirIssue: (id) => apertura.abrir(id) });
  const resolver = crearResolver(root, { api, dialogos: dialogs, avisar: toast, alResolver: () => mesa.volverConLoNuevo(ventanas.cerrar) });
  const divisor = crearDivisor(root, { avisar: toast });
  const llamada = crearLlamada(root, { api, avisar: toast, alRegistrar: seguimiento.ponerseAlDia });
  const traspaso = crearTraspaso(root, { api, avisar: toast, alTraspasar: () => mesa.ponerseAlDia(), alAnotar: seguimiento.ponerseAlDia });
  const contacto = crearContacto(root, { api, avisar: toast, alAnotar: seguimiento.ponerseAlDia });
  const reclamacion = crearReclamacion(root, { api, avisar: toast, alAnotar: seguimiento.ponerseAlDia });
  const reasignacion = crearReasignacion(root, { api, yo: user, avisar: toast, alQuedarmela: (id) => mesa.ponerseAlDiaOVolverALaIssue(() => apertura.abrir(id)) });
  const escalador = crearEscalador(root, { api, dialogos: dialogs, avisar: toast, alEscalar: () => mesa.volverConLoNuevo(ventanas.cerrar) });
  const ventanas = crearVentanas(root, { asistentes: { resolver, escalador, divisor, llamada, traspaso, reasignacion, contacto, reclamacion }, laIssue: () => apertura.abierta(), laMesa: () => mesa.datos(), entradasDeSeguimiento: seguimiento.entradas, avisar: toast });
  const acciones = crearAcciones(root, { avisarDelFallo: toast.error, alElegir: ventanas.elegir });
  const escalados = crearSeguimientoDeEscalados(root, { refrescar: mirada.boton, avisarDelFallo: toast.error, alElegir: () => mesa.pintar(), alReasignar: ventanas.reasignar, alTraspasar: ventanas.traspasar });
  const apertura = crearApertura(root, { api, pantalla, seguimiento, piezas: { barra: escritura.barraHtml, datos: datos.tarjetaHtml, detalle: detalleHtml, relacionadas: relacionadasHtml, cabecera: acciones.cabeceraHtml, cabeceraEscalada: acciones.cabeceraEscaladaHtml, grandes: acciones.grandesHtml }, alArrancarElChat: datos.plegar, abrirChat: (casa, issue) => montarChatDeIssue({ casa, issue: issue.id, origen: origenDe(issue), api, dialogos: dialogs, hablar, crearAdjuntar, alEntrar: openProviders }), laMesa: () => mesa.datos(), alAbrir: () => { mesa.dejarPorUnaIssue(); ventanas.cerrar(); cajaDeTraspaso.esconder(); }, avisarDelFallo: toast.error });
  const mesa = crearMesa(root, { api, piezas: { cifras: cifrasHtml, enCurso: enCursoHtml, seguimiento: escalados.tarjetaHtml, resueltas: resueltasHtml, dia: diaHtml, fecha: carga.fechaHtml, boton: cogida.botonHtml, llamada: () => atencion.tarjeta, historico: historicoHtml, cargar: carga.botonHtml }, ocupadas: [carga.eligiendo, atencion.ocupada], alPintar: () => { apertura.cerrarElChat(); cajaDeTraspaso.esconder(); }, alVolverConLaIssue: pantalla.volverAEntrar });
  return { show: () => mesa.ensenar() };
};
const montarElBacklog = (root) => {
  const asignacion = crearAsignacion(root, { api, avisar: toast, abierta: () => panel.abierta(), alCambiar: () => panel.repintar(), alAsignar: async () => { panel.cerrar(); await backlog.ponerseAlDia(); } });
  const panel = crearPanelDeLaIssue(root, { api, avisar: toast, alCambiar: () => backlog.pintar(), asignacion });
  const backlog = crearBacklog(root, { api, avisar: toast, lateral: panel, alPulsarFila: panel.alternar });
  return { show: backlog.ensenar };
};
const montarMetricas = (raiz) => {
  const actualizar = prepararActualizarMetricas({ raiz, api, avisar: toast, alEmpezar: () => vista.ocupar(), alFallar: () => vista.soltar(), alAcabar: (datos) => vista.abrir(datos) });
  const vista = mountMetricsView(raiz, { api: createMetricsApi(api), toast, setTitle: (t) => topbar.setTitle(t), actualizar,
    exportarPdf: (peticion) => abrirExportarPdf({ ...peticion, logo: logoUrl, vars: currentLightVars(), avisar: toast }),
    abrirPrimeraCarga: () => abrirPrimeraCarga({ alElegir: actualizar }),
    abrirConstruirSql: () => abrirConstruirSql({ api, avisar: toast, ahora: () => new Date() }),
    abrirCargarCsv: () => abrirCargarCsv({ raiz, api, avisar: toast, alCargar: () => vista.recargar() }),
    abrirBorrarHistorico: () => abrirBorrarHistorico({ raiz, api, avisar: toast, alBorrar: () => vista.vaciar() }),
    pestanas: { modulos: crearPestanaModulos, cliente: crearPestanaPendienteDeCliente, tiempos: crearPestanaTiempos, ia: crearPestanaUsoDeLaIa, resolucion: crearPestanaResolucion, sla: crearPestanaSlas, resumen: crearPestanaResumen, periodos: crearComparacionDePeriodos, backlog: crearPestanaBacklog, entrada: crearPestanaEntrantes, escalados: crearPestanaEscalados, turnos: crearPestanaTurnos, rendimiento: crearPestanaRendimiento },
    team: { id: 'equipo', label: 'Equipo soporte', mount: (host) => mountWorkView(host, { api: createMetricsApi(api), toast }) } });
  return vista;
};

// Paneles (Issues, Backlog, Métricas): una vista cada uno, sin base. Si
// el panel devuelve show(), se llama al abrirlo (Issues recarga su foto).
const PANELS = [
  { name: 'issues', mount: montarLaMesa },
  { name: 'backlog', mount: montarElBacklog },
  { name: 'metrics', mount: montarMetricas },
].map((p) => ({ ...p, view: $(`view-${p.name}`) }));
for (const p of PANELS) p.ui = p.mount(p.view);

// La barra de arriba, para todo el mundo: la inicial, la marca, el nombre de la sección y el botón
// de la IA. Sus botones pulsan los de la .sidebar, que siguen en la página (ocultos): el Chat,
// el bloqueo y la Configuración.
const topbar = mountTopbar(document.querySelector('.app'), { name: user.name, chat: $('nav-chat'), settings: $('settings-btn'), lock: $('lock-btn'), hasChat: canView(user, 'chat') });
// El dock: la mesa, el Backlog y Métricas
const dock = { issues: $('nav-issues'), backlog: $('nav-backlog'), metrics: $('nav-metrics') };
const views = createViews({
  views: { chat: $('view-chat'), lab: $('view-lab'), none: $('view-none'), ...Object.fromEntries(PANELS.map((p) => [p.name, p.view])) },
  dock, topbar,
  panels: Object.fromEntries(PANELS.map((p) => [p.name, p.ui])),
  onShow: { chat: () => chat.enfocar() },
});
$('nav-chat').addEventListener('click', () => views.go('chat'));
for (const btn of Object.values(dock)) btn.hidden = true;
for (const d of dockItems(user)) {
  dock[d.key].innerHTML = VIEWS.find((v) => v.id === d.icon).icon;
  dock[d.key].hidden = false;
  dock[d.key].addEventListener('click', () => views.go(d.view));
}
// Las dos maquetas de la barra de arriba (nav.js usesTopbar) y, con un solo destino, sin dock
document.body.classList.toggle('brand-nav', !usesTopbar(user));
if (showsDock(user)) mountDock(document.querySelector('.sidebar'));
else document.body.classList.add('no-dock');
// Se abre en la primera vista de trabajo (nav.js firstView); con la mesa, primero la barra y
// después la mesa (app/intro.js).
const opening = firstView(user);
if (opening !== 'chat') revealDesk();
views.show(opening);
perms.refresh();

/* ── Candado ───────────────────────────────────────────────────── */
montarBloquear({ api, dialogs, puerta: gate, boton: $('lock-btn'), alDesbloquear: () => {
  perms.refresh();
  chat.enfocar();
} });
montarCambiarPin({ api, toast, settings, panel: document.querySelector('.settings-pane[data-pane="seguridad"]') });
