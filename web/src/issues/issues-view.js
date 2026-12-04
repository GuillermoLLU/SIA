// Vista «Issues»: la mesa de cada persona. Arriba, cómo trabaja en general y la cola; debajo, lo
// suyo: En curso y Resueltas a la izquierda, Seguimiento a la derecha. A la derecha del todo, su
// día, con el botón de asignar la siguiente (la cola de la base evita que dos cojan la misma), y
// su histórico medido en SIA (se llena con el uso). Al abrir una, la pantalla de trabajo.
// La mesa se refresca sola.
import './issues.css';
import { pressStartedIn } from '../ui/dom.js';
import { pickClick, openPicker, closePickers } from '../ui/picker.js';

// openChat(host, issue) → { dispose }: el chat de la issue (lo pone main.js).
// dialogs: los diálogos de la app (ui/dialog.js).

export const mountIssuesView = (root, { api, me, toast, openChat, dialogs, crearResolver, crearEscalador, crearDivisor, crearLlamada, crearTraspaso, crearReasignacion, crearContacto, crearReclamacion, crearAtenderLlamada, crearEscritura, crearEdicion, crearSeguimiento, crearDevolucion, crearCogida, crearCarga, crearMirada, crearSeguimientoDeEscalados, crearDatos, detalleHtml, relacionadasHtml, crearAcciones, crearPantalla, cifrasHtml, historicoHtml, diaHtml, enCursoHtml, resueltasHtml, crearCajaDeTraspaso, crearMesa, crearApertura }) => {
  const failed = (text) => (toast?.error || toast)?.(text);   // lo que falla, en rojo
  let opened = null;
  let issue = null; // la issue abierta: Escalar mira su criticidad, su estado y su ticket
  const seguimiento = crearSeguimiento(root, { yo: me });
  const datos = crearDatos(root);
  const escritura = crearEscritura(root, { avisar: toast, alAnotar: seguimiento.ponerseAlDia });
  const devolucion = crearDevolucion(root, { dialogos: dialogs, avisar: toast, avisarDelFallo: failed, alDevolver: () => mesa.ponerseAlDia(), issueAbierta: () => issue });
  const edicion = crearEdicion(root, { avisar: toast, issueAbierta: () => opened, notaDe: seguimiento.entrada, alAbrir: seguimiento.abrir, alCancelar: seguimiento.repintar, alEditar: seguimiento.ponerseAlDia });
  const atencion = crearAtenderLlamada(root, { avisar: toast });
  // el tooltip de «Traspasada» se saca al body: al repintar, fuera, o se quedaría flotando
  const cajaDeTraspaso = crearCajaDeTraspaso(root);
  const pantalla = crearPantalla(root, { alEnsenarSeguimiento: seguimiento.alEnsenar, alVolver: () => mesa.volverAlPanel() });

  const carga = crearCarga(root, { avisar: toast, avisarDelFallo: failed, alEmpezar: () => mesa.pintar(), alCargar: () => mesa.ponerseAlDia() });
  const mirada = crearMirada(root, { avisar: toast, avisarDelFallo: failed, alMirar: () => mesa.ponerseAlDia() });
  const cogida = crearCogida(root, { avisar: toast, avisarDelFallo: failed, alCoger: () => mesa.ponerseAlDia(), abrirIssue: (id) => apertura.abrir(id) });

  // Pulsar el fondo cierra la ventana de una acción; soltar fuera tras seleccionar texto dentro, no.
  const pressedInModal = pressStartedIn(root, (t) => !!t.closest('.iss-modal > *'));
  root.addEventListener('click', async (e) => {
    const t = e.target;
    if (pickClick(root, t)) return;
    try {
      if (t.closest('[data-act-cancel]') || (t.classList.contains('iss-modal') && e.detail < 2 && !pressedInModal())) return closeAction();
    } catch (err) { failed(err.message); }
  });
  // Acciones: su formulario encima de la pantalla de trabajo. De momento se
  // valida y se avisa: nada sale hacia Remedy hasta conectar SIGLO.
  const closeAction = () => { resolver.cerrar(); escalador.cerrar(); divisor.cerrar(); llamada.cerrar(); traspaso.cerrar(); reasignacion.cerrar(); contacto.cerrar(); reclamacion.cerrar(); root.querySelector('.iss-modal')?.remove(); };
  const resolver = crearResolver(root, { dialogos: dialogs, avisar: toast, alResolver: async () => {
    await mesa.volverConLoNuevo(closeAction);
    toast?.('Informe enviado e incidencia resuelta. De momento no sale hacia Remedy (falta conectar SIGLO).');
  } });

  const divisor = crearDivisor(root, { avisar: toast });
  const llamada = crearLlamada(root, { avisar: toast, alRegistrar: seguimiento.ponerseAlDia });
  const traspaso = crearTraspaso(root, { avisar: toast, alTraspasar: () => mesa.ponerseAlDia(), alAnotar: seguimiento.ponerseAlDia });
  const contacto = crearContacto(root, { avisar: toast, alAnotar: seguimiento.ponerseAlDia });
  const reclamacion = crearReclamacion(root, { avisar: toast, alAnotar: seguimiento.ponerseAlDia });
  const reasignacion = crearReasignacion(root, { yo: me, avisar: toast, alQuedarmela: (id) => (mesa.enLaMesa() ? mesa.ponerseAlDia() : apertura.abrir(id)) });
  const escalador = crearEscalador(root, { dialogos: dialogs, avisar: toast, alEscalar: async (target, mode) => {
    const rootCause = issue?.status === 'RESOLVED';
    await mesa.volverConLoNuevo(closeAction);
    toast?.(`${mode === 'link' ? `Unida a ${target}` : `Escalada a ${target}${rootCause ? ' por la causa raíz' : ''}`}. De momento no sale hacia Remedy (falta conectar SIGLO).`);
  } });

  const openAction = async (key) => {
    // la escalada de otra persona, abierta: reasignarla (también a mí)
    if (key === 'reassign') return openReassign(opened);
    // Abrir WAR-ROOM: aún no hace nada; solo lo avisa
    if (key === 'warroom') return toast?.('Abrir WAR-ROOM aún no está disponible: llegará más adelante.');
    closeAction();
    if (key === 'resolve') return resolver.abrir(opened, issue?.link || null, closeAction);
    if (key === 'split') return divisor.abrir(issue, closeAction);
    if (key === 'call') return llamada.abrir(opened, seguimiento.entradas(), issue?.notes, closeAction);
    if (key === 'transfer') return traspaso.abrir(issue, closeAction);
    // Escape: con la lista del selector abierta la cierra; si no, cierra la ventana
    if (key === 'escalate') return escalador.abrir(issue, issue?.link || null, () => (openPicker(root) ? closePickers(root) : closeAction()));
    if (key === 'contact') return contacto.abrir(opened, closeAction);
    return reclamacion.abrir(issue, closeAction);
  };
  const acciones = crearAcciones(root, { avisarDelFallo: failed, alElegir: openAction });
  const openReassign = (id) => {
    const e = mesa.datos()?.escalations?.items.find((x) => x.id === id) || { ...issue, owner: issue?.claimedBy?.name || issue?.assignee || '' };
    closeAction();
    return reasignacion.abrir(e, closeAction);
  };
  const escalados = crearSeguimientoDeEscalados(root, { refrescar: mirada.boton, avisarDelFallo: failed, alElegir: () => mesa.pintar(), alReasignar: openReassign, alTraspasar: (id) => {
    opened = id;
    issue = mesa.datos().desk.find((d) => d.id === id);
    return openAction('transfer');
  } });

  const apertura = crearApertura(root, { api, pantalla, seguimiento, piezas: { barra: escritura.barraHtml, datos: datos.tarjetaHtml, detalle: detalleHtml, relacionadas: relacionadasHtml, cabecera: acciones.cabeceraHtml, cabeceraEscalada: acciones.cabeceraEscaladaHtml, grandes: acciones.grandesHtml }, alArrancarElChat: datos.plegar, abrirChat: openChat, laMesa: () => mesa.datos(), alAbrir: (i) => { mesa.dejarPorUnaIssue(); opened = i.id; issue = i; closeAction(); cajaDeTraspaso.esconder(); }, avisarDelFallo: failed });
  const mesa = crearMesa(root, { api, piezas: { cifras: cifrasHtml, enCurso: enCursoHtml, seguimiento: escalados.tarjetaHtml, resueltas: resueltasHtml, dia: diaHtml, fecha: carga.fechaHtml, boton: cogida.botonHtml, llamada: () => atencion.tarjeta, historico: historicoHtml, cargar: carga.botonHtml }, ocupadas: [carga.eligiendo, atencion.ocupada], alPintar: () => { apertura.cerrarElChat(); cajaDeTraspaso.esconder(); }, alVolverConLaIssue: pantalla.volverAEntrar });

  return {
    show: () => mesa.ensenar(),
    dispose: () => { resolver.soltar(); escalador.soltar(); seguimiento.soltar(); escritura.soltar(); edicion.soltar(); devolucion.soltar(); cogida.soltar(); carga.soltar(); mirada.soltar(); escalados.soltar(); datos.soltar(); acciones.soltar(); atencion.soltar(); pantalla.soltar(); cajaDeTraspaso.soltar(); apertura.soltar(); mesa.soltar(); apertura.cerrarElChat(); },
  };
};
