// El bridge de los chats: cada WebSocket es un cliente, cada sesión un chat de
// Copilot, y las sesiones
// sobreviven a las conexiones (sessions.js): si la ventana se recarga o el
// chat se abre desde otro dispositivo, sigue en el bridge y la vista recibe lo
// que lleva. Todo lo demás llega inyectado.
import { randomUUID } from 'node:crypto';
import { CLOSE, sessionList, pickMode, pickProjects, isIssueId, firstPrompt, metaOf } from './sessions.js';
import { issueContext, issueBrief } from '../issues/context.js';

const SAY_MAX = 200_000; // lo que se le dice a un chat por el socket: con tope
const DEMASIADO = 'El mensaje es demasiado largo: como mucho, 200.000 caracteres.';

const leer = (raw) => {
  try {
    return Object(JSON.parse(raw.toString()));
  } catch {
    return {};
  }
};

const porQueNo = (err) => (err.sinSesion
  ? { type: 'error', message: 'Copilot no tiene sesión iniciada. Entra con tu cuenta en Configuración → Proveedores IA.', auth: 'copilot' }
  : { type: 'error', message: `Copilot no arrancó: ${err.message}. Comprueba su sesión en Configuración → Proveedores IA y, si es una versión antigua, actualízalo con «copilot update».` });

export const createChatBridge = ({ launchers, workspace, env, issues, accessibleProjects, currentBase, skillsOf, ponerAlDiaSkills, lock, allowed, copilotStatus = async () => null, chats, newId = randomUUID }) => {
  const sessions = new Map(); // id → { id, chat, meta, ws }
  const servers = [];         // los WebSocketServer que entran por aquí
  let seq = 0;

  const clients = () => servers.flatMap((s) => [...s.clients]);
  const send = (ws, obj) => { if (ws && ws.readyState === ws.OPEN) ws.send(JSON.stringify(obj)); };
  const broadcast = (obj) => { const msg = JSON.stringify(obj); for (const c of clients()) if (c.readyState === c.OPEN) c.send(msg); };
  // la lista de chats en TODOS los dispositivos: en cada cambio (crear, matar, engancharse…)
  const broadcastSessions = () => broadcast({ type: 'sessions', sessions: sessionList(sessions) });
  const closeQuietly = (ws, code, reason) => { try { ws.close(code, reason); } catch { /* ya cerrado */ } };
  // engancharse a un chat: la conversación que lleva, lo que pregunta y su modelo
  const catchUp = (ws, s) => { chats.ponerseAlDia(s.chat, (m) => send(ws, m)); send(ws, { type: 'meta', ...metaOf(s.meta) }); };

  const open = async (ws, { knowledge, projects, issue, prompt }, bind) => {
    if (!launchers.installed()) return send(ws, { type: 'error', message: 'Copilot no está instalado en este equipo.' });
    const mode = pickMode(knowledge);
    const base = currentBase();
    const picked = pickProjects((await accessibleProjects(base)).map((p) => p.id), projects);
    if (ws.readyState !== ws.OPEN) return null;
    const mcp = launchers.prepare(picked, base);
    const { env: chatEnv, args } = launchers.envFor(env());
    const cwd = workspace.modeDirFor(mode, base);
    const id = `s${++seq}`;
    const s = { id, chat: null, listo: null, corte: new AbortController(), meta: { knowledge: mode, starting: true, ...(issue ? { issue: issue.id } : {}) }, ws: null };
    const mandar = (m) => send(s.ws, m);
    const alCambiar = (patch) => { Object.assign(s.meta, patch); mandar({ type: 'meta', ...metaOf(s.meta) }); broadcastSessions(); };
    const alCerrar = () => {
      console.log(`[sia] chat cerrado (id ${id})`);
      sessions.delete(id);
      mandar({ type: 'exit' });
      if (s.ws) closeQuietly(s.ws);
      broadcastSessions();
    };
    const listo = (chat) => {
      s.chat = chat;
      Object.assign(s.meta, { starting: false, model: chat.modelo, effort: chat.esfuerzo, modelVia: chat.via, models: chat.modelos });
      console.log(`[sia] chat abierto (${issue ? `issue ${issue.id}, ` : ''}conocimiento ${mode}, base ${base?.name || '-'}, proyectos [${picked.join(',')}], id ${id}, pid ${chat.pid})`);
      if (issue) chats.enviar(chat, issueContext(issue), issueBrief(issue));
      else if (prompt) chats.enviar(chat, prompt);
      mandar({ type: 'started', sessionId: id });
      if (s.ws) catchUp(s.ws, s);
      broadcastSessions();
      return chat;
    };
    const noArranca = (err) => {
      if (s.corte.signal.aborted) return mandar({ type: 'gone' });
      sessions.delete(id);
      broadcastSessions();
      return mandar(porQueNo(err));
    };
    sessions.set(id, s);
    s.listo = chats.arrancar({ argumentos: args, cwd, env: chatEnv, sessionId: newId(), mcp, senal: s.corte.signal, mandar, alCambiar, alCerrar }).then(listo, noArranca);
    send(ws, { type: 'starting', sessionId: id });
    bind(s);
    return s.listo;
  };

  const con = async (s, accion, ...datos) => { const chat = await s.listo; if (chat) accion(chat, ...datos); };

  const retomar = (ws, s, bind) => {
    bind(s);
    if (s.chat) send(ws, { type: 'started', sessionId: s.id });
    if (s.chat) catchUp(ws, s);
    return true;
  };

  // El chat de una issue es uno por issue y vive hasta que se cierre: arranca
  // con sus datos como primer mensaje y no cuenta como el chat del Chat.
  const empezarIssue = async (ws, req, msg, bind) => {
    if (!(await allowed(req, { issue: true }))) return send(ws, { type: 'error', message: 'Sin la vista Issues no se abre el chat de una issue.' });
    const issue = isIssueId(msg.issue) ? issues.find(msg.issue) : null;
    if (!issue) return send(ws, { type: 'error', message: 'Esa incidencia ya no está en la foto.' });
    const already = [...sessions.values()].find((s) => s.meta.issue === issue.id);
    return already ? retomar(ws, already, bind) : open(ws, { knowledge: msg.knowledge, projects: msg.projects, issue }, bind);
  };

  const empezarChat = async (ws, req, msg, bind) => {
    if (!(await allowed(req, { issue: false }))) return send(ws, { type: 'error', message: 'No tienes el Chat.' });
    const prompt = firstPrompt(msg.prompt);
    if (prompt?.length > SAY_MAX) return send(ws, { type: 'error', message: DEMASIADO });
    return open(ws, { knowledge: msg.knowledge, projects: msg.projects, prompt }, bind);
  };

  const decir = (ws, s, text) => {
    if (typeof text !== 'string' || !text.trim()) return;
    if (text.length > SAY_MAX) send(ws, { type: 'notice', title: 'No se ha enviado', message: DEMASIADO });
    else con(s, chats.decir, text.trim());
  };

  // «Ya la he iniciado» en la tarjeta de «sin sesión» (iniciada fuera de SIA): se le pregunta a su CLI
  const comprobarSesion = async (ws, s) => {
    const cuenta = await copilotStatus();
    if (cuenta?.loggedIn) con(s, chats.seguir);
    else send(ws, { type: 'auth-check', ok: false });
  };

  const cerrar = (s) => {
    sessions.delete(s.id);
    s.corte.abort();
    broadcastSessions();
  };

  const alChat = (ws, s, msg) => {
    if (msg.type === 'say') decir(ws, s, msg.text);
    else if (msg.type === 'stop') con(s, chats.parar);
    else if (msg.type === 'answer') con(s, chats.contestar, msg.requestId, msg);
    else if (msg.type === 'auth-check') comprobarSesion(ws, s);
  };

  const handleConnection = (ws, req) => {
    // pantalla bloqueada: nada de sockets NUEVOS (una ventana recargada no puede
    // engancharse a los chats hasta dar la clave); los que ya estaban abiertos
    // siguen, que es lo que mantiene los chats a la vista
    if (lock.locked()) {
      return closeQuietly(ws, CLOSE.LOCKED, 'bloqueado');
    }
    let sess = null; // la sesión enganchada a ESTE socket
    ponerAlDiaSkills(currentBase());
    accessibleProjects(currentBase()).then((projects) =>
      send(ws, { type: 'hello', copilot: { available: launchers.installed() }, skills: skillsOf(currentBase()), sessions: sessionList(sessions), accessProjects: projects }));

    // Un socket por sesión: el que la tenía recibe 4409 y pasa a pasivo.
    const bind = (s) => {
      if (s.ws && s.ws !== ws) closeQuietly(s.ws, CLOSE.HANDOFF, 'handoff');
      s.ws = ws;
      sess = s;
      broadcastSessions();
    };

    let starting = false;
    const start = async (msg) => {
      if (sess || starting) return;
      starting = true;
      const empezar = msg.issue === undefined || msg.issue === null ? empezarChat : empezarIssue;
      try {
        if (!(await empezar(ws, req, msg, bind))) sess = null;
      } finally {
        starting = false;
      }
    };

    // Reengancharse a un chat vivo (otra pestaña, una recarga): con permiso y solo si, mientras se
    // comprobaba, ni este socket se cerró ni el chat terminó.
    const reattach = async (id) => {
      const s = sessions.get(id);
      if (!s) return send(ws, { type: 'gone' });
      if (!(await allowed(req, { issue: !!s.meta.issue }))) return send(ws, { type: 'error', message: 'No tienes acceso a este chat.' });
      if (ws.readyState !== ws.OPEN || sessions.get(id) !== s) return;
      bind(s);
      if (s.chat) catchUp(ws, s);
    };
    // un fallo al abrir o reenganchar (p. ej. no se puede escribir la configuración del chat) se cuenta
    // en este socket; sin recogerlo, la promesa rechazada tumbaría el bridge
    const failed = (e) => send(ws, { type: 'error', message: `No se pudo abrir el chat: ${e.message}` });

    // con sessionId se puede matar un chat aunque lo tenga otro dispositivo
    // («Cerrar chat» sobre una sesión pasiva); sin él, el enganchado a este socket
    const matar = (id) => {
      const target = sess || sessions.get(id);
      if (target) cerrar(target);
    };

    const alLlegar = (msg) => {
      if (msg.type === 'start') start(msg).catch(failed);
      else if (msg.type === 'attach') reattach(msg.sessionId).catch(failed);
      else if (msg.type === 'kill') matar(msg.sessionId);
      else if (sess) alChat(ws, sess, msg);
    };
    ws.on('message', (raw) => alLlegar(leer(raw)));

    // recarga o pérdida de conexión: la sesión queda viva, solo se desengancha,
    // y el resto de dispositivos sabe que quedó libre
    const detach = () => { if (sess && sess.ws === ws) { sess.ws = null; broadcastSessions(); } };
    ws.on('close', detach);
    ws.on('error', detach);
  };

  return {
    handleConnection,
    // un WebSocketServer más por el que entran clientes
    attach(server) { servers.push(server); server.on('connection', handleConnection); },
    // la sesión de Copilot se ha iniciado (Configuración → Proveedores IA): los chats que la esperaban pueden seguir
    authRestored() { for (const s of sessions.values()) con(s, chats.seguir); },
  };
};
