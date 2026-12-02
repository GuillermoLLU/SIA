import { SIN_CONEXION } from './constantes-chat.js';
import { msg, parse, sendOn } from '../chat/protocol.js';
import { esc } from '../ui/html.js';
import { assistedPlan } from './assisted.js';
import { originOf } from './origin.js';
import { assistHtml, assistWaitHtml } from './work-screen.js';

export const mountIssueChat = (host, { issue, wsUrl, loadProjects, api, dialogs, fileUrl, onLogin, montarConversacion, crearAdjuntar }) => {
  const issueId = issue.id, origin = originOf(issue);
  host.innerHTML = `<div class="iss-chat-start"><p class="iss-empty">Conectando…</p></div><div class="iss-chat-conv" hidden></div>`;
  const chooser = host.querySelector('.iss-chat-start');
  const convHost = host.querySelector('.iss-chat-conv');
  let ws = null, view = null, disposed = false, launching = false; // launching: pedido al bridge, esperando «started»
  const adjuntos = crearAdjuntar({ api, destino: () => view && { adjuntar: (adjunto) => view?.adjuntar(adjunto) }, dialogos: dialogs });
  const unwire = adjuntos.escuchar(host);
  const enviar = (m) => {
    const enviado = sendOn(ws, m);
    if (!enviado) dialogs.alert(...SIN_CONEXION);
    return enviado;
  };

  // Al arrancar (el bridge ya ha dicho «started»), el aviso se va en fundido
  // mientras entra la conversación; al reengancharse, llega al momento. Avisa a
  // la pantalla (chat-open) para que deje sitio.
  const CHOOSER_OUT_MS = 400; // lo que tarda el aviso en irse (issues.css: .iss-chat-start.leaving)
  const showConversation = (animated = false) => {
    if (view) return;
    if (animated) { chooser.classList.add('leaving'); setTimeout(() => { chooser.hidden = true; }, CHOOSER_OUT_MS); }
    else chooser.hidden = true;
    convHost.hidden = false;
    host.dispatchEvent(new CustomEvent('chat-open'));
    view = montarConversacion({
      casa: convHost,
      saludo: '',
      urlDe: fileUrl,
      decir: (text) => enviar(msg.say(text)),
      parar: () => enviar(msg.stop()),
      elegir: (requestId, answers) => enviar(msg.answer(requestId, answers)),
      decidir: (requestId, allow) => enviar(msg.approve(requestId, allow)),
      alComprobar: () => enviar(msg.authCheck()),
      alEntrar: onLogin,
      alAdjuntar: adjuntos.elegir,
      alPasarse: () => dialogs.alert('El mensaje es demasiado largo', '<p class="dlg-lead">Como mucho, 200.000 caracteres. Acórtalo y vuelve a enviarlo.</p>'),
    });
  };

  const retomar = ({ id, starting }) => {
    showConversation();
    if (starting) view.contarEstado('Leyendo la issue…');
    sendOn(ws, msg.attach(id));
  };

  const unmount = () => {
    if (view) { view.quitar(); view = null; }
    convHost.hidden = true;
  };
  const ended = (text) => {
    unmount();
    launching = false;
    chooser.hidden = false;
    chooser.classList.remove('leaving');
    chooser.innerHTML = `<p class="iss-empty">${esc(text)}</p><button class="lab-btn primary" data-chat-again>Iniciar otra resolución asistida</button>`;
    chooser.querySelector('[data-chat-again]').addEventListener('click', () => { dispose(); mountIssueChat(host, { issue, wsUrl, loadProjects, api, dialogs, fileUrl, onLogin, montarConversacion, crearAdjuntar }); });
  };

  // El botón: se decide con qué se abre (conocimiento autónomo, el proyecto del
  // origen) y, si falta algo, se explica en su lugar.
  const offerAssist = (copilot) => {
    chooser.innerHTML = assistHtml();
    const btn = chooser.querySelector('[data-assist]');
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      let projects;
      try { projects = await loadProjects(); } catch { chooser.innerHTML = assistHtml('No se pudieron cargar los proyectos de conocimiento.'); return; }
      const plan = assistedPlan({ copilot, projects, origin });
      if (plan.error) { chooser.innerHTML = assistHtml(plan.error); return; }
      chooser.innerHTML = assistWaitHtml(); // «Iniciando agente…», hasta que Copilot está en pie («started»)
      launching = true;
      sendOn(ws, msg.start(plan.knowledge, plan.projects, { issue: issueId }));
    });
  };

  ws = new WebSocket(wsUrl());
  ws.onmessage = (e) => {
    const m = parse(e.data);
    if (!m) return;
    switch (m.type) {
      case 'hello': {
        const open = (m.sessions || []).find((r) => r.issue === issueId);
        if (open) { retomar(open); return; }
        offerAssist(m.copilot);
        break;
      }
      case 'started': // Copilot en pie: entra la conversación y le llegan los datos de la issue
        if (launching) { launching = false; showConversation(true); }
        view?.contarEstado('Leyendo la issue…');
        break;
      case 'transcript': view?.recibir(m); break;
      case 'typing': view?.escribir(m.text); break;
      case 'thinking': view?.pensar(); break;
      case 'ask': view?.preguntar(m); break;
      case 'ask-off': view?.dejarDePreguntar(m.requestId); break;
      case 'turn': view?.acabarTurno(); break;
      case 'meta': view?.ponerModelo(m); break;
      case 'auth-check': if (!m.ok) view?.recibir({ items: [{ kind: 'text', id: `auth-${Date.now()}`, text: 'Copilot sigue sin sesión iniciada: inicia sesión en Configuración → Proveedores IA y vuelve a probar.' }] }); break;
      case 'notice': dialogs.alert(m.title, esc(m.message)); break;
      case 'exit':
      case 'gone':
        ended('El chat de esta incidencia se ha cerrado.');
        break;
      case 'error':
        ended(m.message || 'No se pudo abrir el chat.');
        break;
    }
  };
  ws.onclose = () => {
    if (disposed) return;
    if (launching) ended('Sin conexión con SIA: vuelve a abrir la issue.');
    else view?.recibir({ items: [{ kind: 'text', id: 'offline', text: 'Sin conexión con SIA: vuelve a abrir la issue.' }] });
  };

  const dispose = () => {
    disposed = true;
    unmount();
    unwire();
    try { ws.close(); } catch { /* ya cerrado */ }
  };
  return { dispose };
};
