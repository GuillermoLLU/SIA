// Vista «Issues»: la mesa de cada persona. Arriba, cómo trabaja en general y la cola; debajo, lo
// suyo: En curso y Resueltas a la izquierda, Seguimiento a la derecha. A la derecha del todo, su
// día, con el botón de asignar la siguiente (la cola de la base evita que dos cojan la misma), y
// su histórico medido en SIA (se llena con el uso). Al abrir una, la pantalla de trabajo
// (work-screen.js). La mesa se refresca sola.
import './issues.css';
import { esc } from '../ui/html.js';
import { LISTS, snapshotInfo, duration, weekBars, whenLabel, resolvedFirst, withJira } from './format.js';
import { item, teamItem, mineWaitingItem, REFRESH_ICON } from './parts.js';
import { onEscape } from '../ui/dialog.js';
import { pressStartedIn } from '../ui/dom.js';
import { pickClick, openPicker, closePickers } from '../ui/picker.js';
import { workScreen, releaseDialogHtml } from './work-screen.js';
import { createNotes } from './notes-view.js';
import { createCategorization } from './categorization-view.js';
import { createRecurrence } from './recurrence-view.js';
import { createEscalationLink } from './escalation-link-view.js';
import { actionForm, readAction, isComplete, chaseNote, chaseTarget, contactNote, jiraIntro } from './actions.js';
import { createResolver } from './resolve-view.js';
import { mountChipDrag } from './chip-drag.js';
import { knowsOrigin, originOf } from './origin.js';
import { crossfade } from '../ui/crossfade.js';
import { mountTips } from './tip.js';
import { createEscalator } from './escalate-view.js';
import { DESTINATIONS, OPEN_TICKETS } from './escalate-mock.js';
import { callForm, callReady, callNote, suggestedPhone } from './call.js';
import { transferForm, reassignForm, readTransfer, TEAMS, teamsFor, teamChosen } from './transfer.js';
import { splitForm, readSplit, splitNotice } from './split.js';
import { createIncoming } from './incoming-view.js';
import { incomingCardHtml } from './incoming.js';

const GOAL = { min: 15, max: 20 }; // resueltas por turno, lo que dice el equipo
const REFRESH_MS = 15000;

const DESK_ENTER_MS = 1800; // lo que dura la cascada de entrada, con la espera a la barra (issues.css, app/intro.js)
const ISSUE_ENTER_MS = 1000; // lo que dura la entrada de una issue (issues.css)

// openChat(host, issue) → { dispose }: el chat de la issue (lo pone main.js).
// dialogs: los diálogos de la app (ui/dialog.js), para confirmar antes de devolver.

export const mountIssuesView = (root, { api, me, toast, openChat, dialogs }) => {
  const failed = (text) => (toast?.error || toast)?.(text);   // lo que falla, en rojo
  let data = null, now = new Date(), opened = null, onDesk = false, workTab = 'detail', chat = null, loading = false, picking = false;
  let issue = null; // la issue abierta: Escalar mira su criticidad, su estado y su ticket
  let follow = 'mine'; // Seguimiento: 'mine' (lo mío) o 'team' (los escalados de todo el equipo)
  const closeChat = () => { chat?.dispose(); chat = null; };
  // la pestaña Seguimiento (las notas) vive en su módulo (notes-view.js): plegar, escribir, editar;
  // si una nota cambia la issue en Remedy (la pasa a En curso), se relee entera, en la misma pestaña
  const notes = createNotes({ root, api, toast, me, onIssueChange: (id) => openIssue(id) });
  // la pestaña Categorización (categorization-view.js): título y categorización, a Remedy; al guardar, se relee
  const categorization = createCategorization({ root, api, toast, onSaved: (id) => openIssue(id) });
  // la pestaña Recurrencia (recurrence-view.js): enlazarla en Remedy o dejar dicho que no hay; después, se relee
  createRecurrence({ root, api, toast, current: () => issue, onSaved: (id) => openIssue(id) });
  // en Relaciones, el escalado de su grupo (escalation-link-view.js): ver el Jira y vincularla a él; después, se relee
  createEscalationLink({ root, api, toast, current: () => issue, onSaved: (id) => openIssue(id) });
  // «Llamada de un centro» en el panel: buscar la incidencia y dejar nota de la llamada (incoming-view.js)
  const incoming = createIncoming({ root, api, toast });
  // el tooltip de «Traspasada» se saca al body: al repintar, fuera, o se quedaría flotando
  const hideTip = mountTips(root);

  // Cargar la foto (el CSV de la consulta de Remedy, hasta leer de Remedy).
  const fileLabel = (cls, label, title = '') => `<label class="${cls} ${loading ? 'iss-busy' : ''}" title="${title}">${loading ? 'Cargando…' : label}<input type="file" accept=".csv,text/csv" data-csv hidden ${loading ? 'disabled' : ''}></label>`;
  const loadButton = (label) => fileLabel('iss-load', label);
  // La fecha de los datos es también el botón de cargar otra foto.
  const snapButton = ({ date, stale }) => fileLabel(`iss-date${stale ? ' stale' : ''}`, `${date}${stale ? REFRESH_ICON : ''}`, stale ? 'Datos de Remedy sin actualizar: pulsa para cargar un CSV nuevo. Lo medido en SIA sí es de hoy.' : 'Datos de Remedy: pulsa para cargar otro CSV');

  // Seguimiento: lo mío o lo del equipo.
  const followTabs = () => `<div class="iss-follow" role="tablist" aria-label="De quién">${[['mine', 'Mías'], ['team', 'Equipo']].map(([k, label]) =>
    `<button type="button" role="tab" data-follow="${k}" aria-selected="${follow === k}">${label}</button>`).join('')}</div>`;

  const kpi = (label, value, hint) => `<div class="iss-kpi" title="${hint}"><span>${label}</span><b>${value}</b><small>${hint}</small></div>`;

  // Cogidas por semana (SGA / SISU), lo medido en SIA: una fila por semana, la última arriba.
  const weeksChart = (weeks) => `<div class="iss-weeks" role="img" aria-label="Incidencias cogidas por semana, últimas ${weeks.length} semanas">
      ${weekBars(weeks).map(({ week, sga, sisu, total, sgaPct, sisuPct }) => `<div class="iss-week" title="Semana del ${week.slice(8)}/${week.slice(5, 7)}: ${total} (SGA ${sga}, SISU ${sisu})">
          <span>${+week.slice(8)}/${+week.slice(5, 7)}</span><div class="iss-week-bar"><i style="width:${sgaPct}%"></i><i class="sisu" style="width:${sisuPct}%"></i></div><small>${total || ''}</small></div>`).join('')}
    </div>`;

  const renderDesk = () => {
    closeChat();
    hideTip();
    onDesk = true;
    if (!data.taken) {
      root.innerHTML = `<div class="iss-page">
        <div class="iss-none"><b>Aún no hay incidencias</b><span>De momento se cargan con el CSV de la consulta de Remedy (vale el mismo que el de Métricas); cuando SIA lea de Remedy, saldrán de ahí.</span>${loadButton('Cargar CSV')}</div></div>`;
      return;
    }
    const { today, history, next } = data;
    const lists = LISTS.map((l) => ({ ...l, items: data.desk.filter(l.test).sort(l.sort) }));
    const count = (key) => lists.find((l) => l.key === key).items.length;
    // Seguimiento: lo mío (con su Jira, si lo tiene) o los escalados de todo el equipo; las que tienen
    // el Jira resuelto, las primeras, para cerrarlas
    const team = resolvedFirst(data.escalations.items);
    const mineWaiting = resolvedFirst(withJira(lists.find((l) => l.key === 'waiting').items, data.escalations.items));
    const waiting = follow === 'team' ? team : mineWaiting;
    const shown = (l) => (l.key !== 'waiting' ? l.items.slice(0, 12).map((i) => item(i, l.key, now))
      : follow === 'team' ? team.map((e) => teamItem(e, now))
        : mineWaiting.slice(0, 12).map((i) => mineWaitingItem(i, now)));
    const used = history.weeks.some((w) => w.sga + w.sisu);
    root.innerHTML = `<div class="iss-page iss-desk-page">
      <div class="iss-desk">
        <div class="iss-main">
          <div class="iss-kpis">
            ${kpi('Cogidas por semana', history.perWeek, `media de las últimas ${history.weeks.length} semanas`)}
            ${kpi('Cogidas a tiempo', history.onTimePct == null ? '—' : `${history.onTimePct} %`, 'críticas en 15 min, altas en 2 h')}
            ${kpi('Tiempo medio en coger', history.avgPickMin == null ? '—' : duration(history.avgPickMin), 'desde que entra la issue')}
            ${kpi('Tiempo típico de resolución', '—', 'cuando se resuelva desde SIA')}
            ${kpi('Cola', data.free, 'sin coger, de lo que puedes llevar')}
          </div>
        <div class="iss-cols">
          ${lists.map((l) => `<section class="iss-card iss-col" data-list="${l.key}">
            <div class="iss-card-h"><h3${l.hint ? ` title="${l.hint}"` : ''}>${l.label}</h3>${l.key === 'waiting' ? followTabs() : ''}<span>${l.key === 'waiting' ? waiting.length : l.items.length}</span>${l.key === 'waiting' ? `<button type="button" class="iss-refresh" data-refresh title="Volver a leer la mesa y mirar los Jira">${REFRESH_ICON}Refrescar</button>` : ''}</div>
            <div class="iss-items">${shown(l).join('') || `<p class="iss-empty">${l.key === 'waiting' && follow === 'team' ? 'Nadie del equipo espera a un Jira.' : l.empty}</p>`}</div>
            ${l.key === 'waiting' && follow === 'team' ? `<p class="iss-foot">Jira · ${data.escalations.checkedAt ? `mirado ${whenLabel(data.escalations.checkedAt, now)}` : 'aún sin mirar'} · se mira cada 30 min y al refrescar</p>` : ''}
          </section>`).join('')}
        </div>
        </div>
        <aside class="iss-rail">
        <section class="iss-card iss-today">
          <div class="iss-card-h"><h3>Hoy</h3>${snapButton(snapshotInfo(data.taken, now))}</div>
          <div class="iss-big"><b>${today.resolved}</b><span>resueltas · objetivo ${GOAL.min}–${GOAL.max}<br>${today.sga} de SGA · ${today.sisu} de SISU</span></div>
          <div class="iss-progress" role="img" aria-label="${today.resolved} de ${GOAL.max}"><i style="width:${Math.min(100, today.resolved / GOAL.max * 100)}%"></i><em style="left:${GOAL.min / GOAL.max * 100}%"></em></div>
          <dl><dt>Cogidas en SIA</dt><dd>${history.claimedToday}</dd><dt>En curso</dt><dd>${count('doing')} <small>/ ${data.maxDoing}</small></dd><dt>Pendientes de terceros</dt><dd>${count('waiting')}</dd></dl>
          <button class="iss-take" data-take ${next && data.canTake ? '' : 'disabled'}>Asignar siguiente issue</button>
          ${data.canTake ? '' : '<p class="iss-foot iss-full"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>No puedes tener más en curso</p>'}
        </section>
        ${incomingCardHtml()}
        <section class="iss-card iss-hist">
          <div class="iss-card-h"><h3>Histórico semanal</h3><span class="iss-legend"><i></i>SGA <i class="sisu"></i>SISU</span></div>
          ${weeksChart(history.weeks)}
          <p class="iss-foot">${used ? 'Medido con el uso de SIA.' : 'Se irá llenando con el uso de SIA: cada incidencia que cojas cuenta.'} Las resueltas se sumarán cuando se resuelva desde SIA.</p>
        </section>
        </aside>
      </div>
    </div>`;
  };

  // La cascada de entrada, solo mientras dura: una animación activa encerraría los desplegables.
  const animateEnter = (el, cls, ms) => {
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  };

  const renderIssue = ({ issue: i, recurrence, timeline }) => {
    onDesk = false;
    const mine = i.claimedBy && data?.desk.some((d) => d.id === i.id && d.claimed);
    if (opened !== i.id) workTab = 'detail';
    opened = i.id;
    issue = i;
    closeChat();
    closeAction();
    hideTip();
    now = new Date(); // el histórico y las edades, a la hora de abrirla
    notes.attach(i, timeline);
    root.innerHTML = workScreen({ issue: i, recurrence, timeline, now, mine, meId: me?.id, tab: workTab });
    animateEnter(root.querySelector('.iss-work-page'), 'iss-opening', ISSUE_ENTER_MS);
    if (workTab === 'notes') notes.shown();
    if (workTab === 'categorization') categorization.load(i);
    const chatHost = root.querySelector('.iss-chat-body');   // pendiente de un tercero no hay chat
    chatHost?.addEventListener('chat-open', () => foldKeys(true)); // con el chat en marcha, los datos se pliegan a su resumen
    chat = chatHost ? openChat?.(chatHost, i) || null : null;
    root.scrollTop = 0;
  };

  const loadDesk = async () => {
    data = await api.desk();
    now = new Date();
    renderDesk();
  };
  // La mesa al día sin que se note: solo si se está viendo y sin un selector abierto.
  const refreshQuietly = () => {
    // ni con una ventana abierta ni con el buscador de llamadas en uso
    const still = () => !onDesk || picking || openPicker(root) || root.querySelector('.iss-modal') || incoming.busy();
    if (still()) return;
    api.desk().then((d) => {
      if (still()) return;
      const before = now;
      const changed = JSON.stringify(d) !== JSON.stringify(data); // igual y en el mismo minuto, no se toca: nada que parpadee
      data = d; now = new Date();
      if (!changed && now.getMinutes() === before.getMinutes()) return; // el minuto: las edades («hace 5 min»)
      const scrolled = () => [root, ...root.querySelectorAll('.iss-items')]; // repintar no mueve lo que se estaba leyendo
      const tops = scrolled().map((el) => el.scrollTop);
      renderDesk();
      scrolled().forEach((el, i) => { el.scrollTop = tops[i] ?? 0; });
    }).catch(() => {});
  };
  // Al entrar en la vista, la mesa llega en cascada: la primera vez cuando llegan los datos; al
  // volver, al momento con lo que ya había, y se pone al día por detrás. Si se dejó una issue
  // abierta (p. ej. para ir al Chat), se vuelve a esa issue, que entra como al abrirla.
  const showDesk = async () => {
    if (!data) {
      await loadDesk();
      animateEnter(root, 'iss-enter', DESK_ENTER_MS);
      return;
    }
    if (!onDesk && opened) { const page = root.querySelector('.iss-work-page'); if (page) animateEnter(page, 'iss-opening', ISSUE_ENTER_MS); return; }
    now = new Date();
    renderDesk();
    animateEnter(root, 'iss-enter', DESK_ENTER_MS);
    refreshQuietly();
  };
  const openIssue = async (id) => renderIssue(await api.get(id));

  // Las pestañas de la pantalla de trabajo.
  const showTab = (key) => {
    workTab = key;
    root.querySelectorAll('[data-wtab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.wtab === key)));
    root.querySelectorAll('[data-wpanel]').forEach((p) => { p.hidden = p.dataset.wpanel !== key; });
    if (key === 'notes') notes.shown(); // las notas van como una conversación: abajo, en lo último
    if (key === 'categorization' && issue) categorization.load(issue);
  };
  // Pulsar el fondo cierra la ventana de una acción; soltar fuera tras seleccionar texto dentro, no.
  const pressedInModal = pressStartedIn(root, (t) => !!t.closest('.iss-modal > *'));
  // los datos clave plegados a una línea (o desplegados); el chat ampliado a toda la pantalla de trabajo (o no)
  const foldKeys = (fold) => {
    const keys = root.querySelector('.iss-keys');
    if (!keys) return;
    keys.classList.toggle('folded', fold);
    keys.querySelector('[data-keys-toggle]')?.setAttribute('aria-expanded', String(!fold));
  };
  // (el cuadro de datos se recoge animando su alto real, que el CSS no conoce: de lo que mide a 0, y vuelta)
  const widenChat = (wide) => {
    const page = root.querySelector('.iss-work-page');
    if (!page) return;
    const keys = page.querySelector('.iss-keys');
    if (keys) {
      keys.style.maxHeight = `${wide ? keys.offsetHeight : keys.scrollHeight}px`;
      if (wide) requestAnimationFrame(() => { keys.style.maxHeight = '0px'; });
      else keys.addEventListener('transitionend', function done(e) { if (e.propertyName !== 'max-height') return; keys.style.maxHeight = ''; keys.removeEventListener('transitionend', done); });
    }
    page.classList.toggle('chat-wide', wide);
    const b = page.querySelector('[data-chat-expand]');
    if (b) { b.title = wide ? 'Volver al tamaño normal' : 'Ampliar el chat'; b.setAttribute('aria-label', b.title); }
  };

  // «Otras acciones»: el menú bajo el botón de la cabecera. Otro clic (también en una de sus
  // acciones, que además se abre) o Escape lo cierra.
  let offMore = null;
  const closeMore = () => {
    const btn = root.querySelector('[data-more][aria-expanded="true"]');
    if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.nextElementSibling.hidden = true; }
    offMore?.(); offMore = null;
  };
  const toggleMore = (btn) => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    closeMore();
    if (open) return;
    btn.setAttribute('aria-expanded', 'true');
    btn.nextElementSibling.hidden = false;
    offMore = onEscape(closeMore);
  };

  root.addEventListener('click', async (e) => {
    const t = e.target;
    if (pickClick(root, t)) return;
    const more = t.closest('[data-more]');
    if (more) return toggleMore(more);
    closeMore();
    const fold = t.closest('[data-keys-toggle]');
    if (fold) return foldKeys(fold.getAttribute('aria-expanded') === 'true');
    if (t.closest('[data-chat-expand]')) return widenChat(!root.querySelector('.iss-work-page')?.classList.contains('chat-wide'));
    // con el diálogo de elegir fichero abierto no se repinta la mesa: el
    // cambio llegaría a un input que ya no está en la página
    if (t.matches('[data-csv]')) { picking = true; return; }
    try {
      // refrescar la mesa (Seguimiento): volver a leerla, con el botón ocupado mientras tanto
      const refresh = t.closest('[data-refresh]');
      if (refresh) {
        refresh.disabled = true;
        refresh.classList.add('busy');
        try { await api.checkJira(); await loadDesk(); } finally { refresh.disabled = false; refresh.classList.remove('busy'); }   // si falla, se puede volver a intentar
        return toast?.('Mesa y Jira al día');
      }
      const fol = t.closest('[data-follow]');
      if (fol) { follow = fol.dataset.follow; return renderDesk(); }
      // Seguimiento: reasignar el escalado de otro (Equipo) o traspasar uno mío (Mías), sin abrirlo
      const reas = t.closest('[data-esc-reassign]');
      if (reas) return openReassign(reas.dataset.escReassign);
      const handOff = t.closest('[data-desk-transfer]');
      if (handOff) { opened = handOff.dataset.deskTransfer; issue = data.desk.find((d) => d.id === opened); return openAction('transfer'); }

      const take = t.closest('[data-take]');
      if (take) {
        take.disabled = true;
        const { id } = await api.next();
        await loadDesk();
        if (!id) return toast?.('No queda ninguna sin coger.');
        return openIssue(id);
      }
      const wt = t.closest('[data-wtab]');
      if (wt) return showTab(wt.dataset.wtab);
      const mode = t.closest('[data-transfer-mode]');
      if (mode) return switchTransfer(mode.closest('form'), mode.dataset.transferMode);
      const act = t.closest('[data-act]');
      if (act) {
        if (act.disabled) return;   // un segundo clic mientras se abre: un solo modal
        act.disabled = true;
        try { return await openAction(act.dataset.act); } finally { act.disabled = false; }
      }
      if (t.closest('[data-act-cancel]') || (t.classList.contains('iss-modal') && !pressedInModal())) return closeAction();
      const r = t.closest('[data-id]');
      if (r) return openIssue(r.dataset.id);
      if (t.closest('[data-back]')) { renderDesk(); root.scrollTop = 0; return; }
      const rel = t.closest('[data-release]');
      if (rel) {
        rel.disabled = true;
        // con su justificación, obligatoria: queda como nota interna
        const reason = dialogs ? await dialogs.open({ title: 'Devolver a la cola', centered: true, okLabel: 'Devolver',
          bodyHTML: releaseDialogHtml(opened, data?.desk.find((d) => d.id === opened)?.text), input: { placeholder: 'Por qué la devuelves (queda como nota interna)…' } }) : 'Devuelta';
        if (reason === null) { rel.disabled = false; return; }
        if (!reason) { rel.disabled = false; return failed('Escribe por qué la devuelves a la cola.'); }
        const r = await api.release(opened, reason);
        await loadDesk();
        return toast?.(r?.warning || 'Devuelta a la cola, con su justificación como nota interna.');
      }
    } catch (err) { failed(err.message); }
  });
  // Acciones: su formulario encima de la pantalla de trabajo. De momento se
  // valida y se avisa: nada sale hacia Remedy hasta conectar SIGLO.
  let people = [], offEscape = null;
  const closeAction = () => { resolver.close(); escalator.close(); root.querySelector('.iss-modal')?.remove(); offEscape?.(); offEscape = null; };
  // Resolver vive en su módulo (resolve-view.js); al resolver, la ventana ya se ha ido y la mesa se pone al día con un cruce.
  // Las fichas [imagenN] se mueven igual en los editores de Resolver y de Escalar (chip-drag.js).
  const chipDrag = mountChipDrag(root);
  const resolver = createResolver(root, { api, dialogs, toast, onResolved: async () => {
    const fresh = await api.desk().catch(() => null);
    closeAction();
    crossfade(() => { if (fresh) { data = fresh; now = new Date(); } renderDesk(); root.scrollTop = 0; });
    toast?.('Resuelta en Remedy (acción adicional innecesaria), con la nota [RESOLUCION] y el mensaje de resolución al centro (nota pública).');
  } });

  // Escalar vive en su módulo (escalate-view.js), con el catálogo y los tickets abiertos de prueba
  // (escalate-mock.js). Al cerrar tras escalar, la incidencia ya está tratada: se vuelve a la mesa, como
  // al resolver (aún no sale hacia Remedy, así que la mesa no cambia).
  const escalator = createEscalator(root, { api, dialogs, toast, dests: DESTINATIONS, tickets: OPEN_TICKETS, onEscalated: async (target, mode, result) => {
    const rootCause = issue?.status === 'RESOLVED';
    const fresh = await api.desk().catch(() => null);
    closeAction();
    crossfade(() => { if (fresh) { data = fresh; now = new Date(); } renderDesk(); root.scrollTop = 0; });
    toast?.(mode === 'link'
      ? result?.warning || `Unida a ${target}${rootCause ? '' : ': Pendiente de proveedor y centro avisado'}${result?.categorized ? '; categorizada como bug del sistema' : ''} en Remedy${result?.jira === 'commented' ? ', y comentado en el Jira' : ''}.`
      : result?.warning || `Escalada a ${target}${rootCause ? ' por la causa raíz' : ''}: nota [NUEVO ESCALADO]${rootCause ? '' : ', aviso al centro y Pendiente (proveedor)'}${result?.background ? ', y los antecedentes con lo buscado en Jira' : ''}${result?.categorized ? '; categorizada como bug del sistema' : ''} en Remedy. El Jira aún no se crea (falta conectar SIGLO).`);
  } });

  const openAction = async (key) => {
    // la escalada de otra persona, abierta: reasignarla (también a mí)
    if (key === 'reassign') return openReassign(opened);
    // Abrir WAR-ROOM: aún no hace nada; solo lo avisa
    if (key === 'warroom') return toast?.('Abrir WAR-ROOM aún no está disponible: llegará más adelante.');
    closeAction();
    if (key === 'resolve') return resolver.open(opened, issue?.link || null, closeAction);
    if (key === 'split') return openSplit();
    // Escape: con la lista del selector abierta la cierra; si no, cierra la ventana
    if (key === 'escalate') return escalator.open(issue, issue?.link || null, () => (openPicker(root) ? closePickers(root) : closeAction()));
    // traspasar: solo a quien tiene el conocimiento de su origen (SGA, SISU)
    if (key === 'transfer') people = (await api.teammates()).filter((p) => knowsOrigin(p.groups, issue));
    const empty = key === 'transfer' ? `Nadie más tiene el conocimiento de ${originOf(issue)}` : '';
    // la llamada: su ventana (call.js), con el teléfono de la última llamada o el de contacto del centro
    const suggested = key === 'call' ? suggestedPhone(notes.entries(), issue?.notes) : null;
    // diagnosticar o reabrir el escalado: con lo que dice ahora su Jira (y el diagnóstico propuesto a partir de él)
    let jiraNow = null;
    if (key === 'diagnose' || key === 'reopen') jiraNow = await api.issueJira(opened).catch((e) => ({ jiraError: e.message }));
    const modal = key === 'call' ? callForm(opened, suggested)
      : key === 'transfer' ? transferForm(opened, { people, empty, teams: teamsFor(issue) })
      : jiraNow ? actionForm(key, opened, {
        // el diagnóstico: el comentario de cierre del equipo; reabrir: la nota de apertura de Remedy (lo que dijo el centro)
        values: key === 'diagnose' ? { text: jiraNow.diagnosis || '' } : { reason: issue?.notes || '' },
        intro: jiraIntro(jiraNow),
      })
      : actionForm(key, opened);
    root.insertAdjacentHTML('beforeend', `<div class="iss-modal">${modal}</div>`);
    const first = key === 'call' ? (suggested.phone ? '#iss-f-comment' : '#iss-f-phone') : '.iss-act-form textarea, .iss-act-form input:not([type=hidden]), .iss-act-form select';
    root.querySelector(first)?.focus();
    // Escape: con la lista del selector abierta la cierra; si no, cierra el modal
    offEscape = onEscape(() => (openPicker(root) ? closePickers(root) : closeAction()));
  };
  // Dividir la issue (#152): en una ventana grande, la original a la izquierda, con lo que dice el centro
  // listo para cortar lo del segundo problema, y la nueva a la derecha (split.js)
  const openSplit = () => {
    root.insertAdjacentHTML('beforeend', `<div class="iss-modal">${splitForm(issue)}</div>`);
    const desc = root.querySelector('#sp-keep-desc');
    desc?.focus({ preventScroll: true });
    desc?.setSelectionRange(0, 0);
    offEscape = onEscape(closeAction);
  };
  // «Actualizar y generar»: de momento, solo el aviso (splitNotice)
  const saveSplit = (form) => {
    const { missing } = readSplit(Object.fromEntries(new FormData(form)));
    const err = form.querySelector('.iss-act-err');
    if (missing) { err.textContent = `Falta: ${missing}.`; err.hidden = false; return; }
    closeAction();
    toast?.(splitNotice(opened));
  };
  // Reasignar un escalado de otro (#136), desde Seguimiento · Equipo o al abrirlo: a quien tiene el
  // conocimiento de su origen, sin su dueño, con la ventana de Traspasar solo a un compañero
  // (transfer.js). La primera opción, yo («Nombre (a mí)»): pasa a mi mesa de verdad (api.take); a otro, de momento, de
  // prueba (la base aún no mueve la issue de una persona a otra).
  let reassigning = null;
  const openReassign = async (id) => {
    const e = data?.escalations?.items.find((x) => x.id === id) || { ...issue, owner: issue?.claimedBy?.name || issue?.assignee || '' };
    reassigning = id;
    people = [
      ...(knowsOrigin(me?.groups, e) && e.owner !== me?.name ? [{ id: me.id, name: `${me.name} (a mí)` }] : []),
      ...(await api.teammates()).filter((p) => knowsOrigin(p.groups, e) && p.name !== e.owner),
    ];
    closeAction();
    root.insertAdjacentHTML('beforeend', `<div class="iss-modal">${reassignForm(id, { people, empty: `Nadie más tiene el conocimiento de ${originOf(e)}` })}</div>`);
    root.querySelector('.iss-act-form textarea')?.focus();
    offEscape = onEscape(() => (openPicker(root) ? closePickers(root) : closeAction()));
  };
  // Traspasar: «A un compañero» o «A otro equipo» cambia el formulario en el sitio; el motivo se queda.
  const switchTransfer = (form, mode) => {
    closePickers(root);
    form.elements.mode.value = mode;
    form.querySelectorAll('[data-transfer-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.transferMode === mode)));
    form.querySelectorAll('[data-transfer-pane]').forEach((p) => { p.hidden = p.dataset.transferPane !== mode; });
    form.querySelector('.iss-act-err').hidden = true;
    syncSubmit(form);
  };
  // El botón de enviar, apagado hasta que estén todos los campos obligatorios.
  // Resolver y Escalar (por pasos) llevan su propia validación: aquí, los demás.
  // La llamada lleva dos: «Guardar llamada» (teléfono y lo hablado) y «No responden» (solo el teléfono).
  const syncSubmit = (form) => {
    const key = form.dataset.actForm;
    if (['resolve', 'escalate'].includes(key)) return;
    const values = Object.fromEntries(new FormData(form));
    if (key === 'call') {
      const ready = callReady(values);
      form.querySelector('[value="answered"]').disabled = !ready.answered;
      form.querySelector('[value="noanswer"]').disabled = !ready.noAnswer;
      return;
    }
    if (key === 'transfer' || key === 'reassign') { form.querySelector('[type=submit]').disabled = !!readTransfer(values, TEAMS).missing; return; }
    if (key === 'split') { form.querySelector('[type=submit]').disabled = !!readSplit(values).missing; form.querySelector('.iss-act-err').hidden = true; return; }
    form.querySelector('[type=submit]').disabled = !isComplete(key, values);
  };
  root.addEventListener('input', (e) => {
    const form = e.target.closest('[data-act-form]');
    // al elegir el equipo de un traspaso: su nota, escrita (para retocarla), y lo que pasará con la incidencia
    if (form && e.target.name === 'team') {
      const chosen = teamChosen(TEAMS.find((t) => t.id === e.target.value), form.elements.comment.value);
      form.elements.comment.value = chosen.comment;
      const hint = form.querySelector('[data-team-hint]');
      hint.textContent = chosen.hint;
      hint.hidden = !chosen.hint;
    }
    if (form) syncSubmit(form);
  });
  root.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-act-form]');
    if (!form) return;
    e.preventDefault();
    const key = form.dataset.actForm;
    if (key === 'resolve' || key === 'escalate') return;   // lo atienden resolve-view.js y escalate-view.js
    if (key === 'call') return saveCall(form, e.submitter?.value === 'answered');
    if (key === 'transfer') return saveTransfer(form);
    if (key === 'reassign') return reassign(form);
    if (key === 'split') return saveSplit(form);
    const raw = Object.fromEntries(new FormData(form));
    const { missing, values } = readAction(key, raw);
    const err = form.querySelector('.iss-act-err');
    const fail = (text) => { err.textContent = text; err.hidden = false; form.querySelector('[type=submit]').disabled = false; };
    if (missing) return fail(`Falta: ${missing}.`);
    form.querySelector('[type=submit]').disabled = true;
    try {
      // contactar con el centro: nota pública en Seguimiento; lo que hará con SIGLO, en el aviso
      if (key === 'contact') {
        const note = contactNote(values.message);
        await api.addNote(opened, note.body, { visibility: note.visibility });
        closeAction();
        await notes.refresh();
        return toast?.('Mensaje al centro en Seguimiento. Cuando conectemos SIGLO, le llegará y la issue pasará a Pendiente (cliente).');
      }
      if (key === 'diagnose') {
        const id = opened;
        const r = await api.diagnose(id, values.text);
        closeAction();
        await openIssue(id);   // vuelve a En curso: se relee entera
        return toast?.(r.warning || `Diagnóstico anotado ([DIAGNOSTICO])${r.started ? ' y de nuevo En curso' : ''}. Ya puedes resolver la incidencia.`);
      }
      if (key === 'reopen') {
        const id = opened;
        const r = await api.reopenEscalation(id, values.reason);
        closeAction();
        await openIssue(id);
        return toast?.(r.warning || (r.jira === 'reopened' ? `${r.key} reabierto (pasa a ${r.status}) y comentado; en Remedy, la nota [ACTUALIZAR ESCALADO].`
          : `Nota [ACTUALIZAR ESCALADO] anotada. En Jira hay que reabrir ${r.key} a mano: desde SIA solo con el Sandbox.`));
      }
      // lo que queda: reclamar respuesta, que se anota en Seguimiento y, con el Sandbox, se comenta en su Jira
      const r = await api.chase(opened, chaseNote(issue, values.message), values.message);
      closeAction();
      await notes.refresh();
      toast?.(r.warning || (r.jira === 'commented' ? `Reclamación ${chaseTarget(issue)} anotada y comentada en ${r.key}.`
        : `Reclamación ${chaseTarget(issue)} anotada en Seguimiento. Aún no le llega: irá por SIGLO cuando lo conectemos.`));
    } catch (e2) { fail(e2.message); }
  });
  // Traspasar: a un compañero, la base la mueve y se vuelve a la mesa; a otro equipo, queda como
  // nota interna en Seguimiento hasta que SIGLO la lleve a Remedy (los equipos son de prueba).
  const saveTransfer = async (form) => {
    const { missing, values } = readTransfer(Object.fromEntries(new FormData(form)), TEAMS);
    const err = form.querySelector('.iss-act-err');
    const btn = form.querySelector('[type=submit]');
    const fail = (text) => { err.textContent = text; err.hidden = false; btn.disabled = false; };
    if (missing) return fail(`Falta: ${missing}.`);
    btn.disabled = true;
    try {
      if (values.mode === 'person') {
        const who = people.find((p) => p.id === values.to)?.name || 'un compañero';
        await api.transfer(opened, values.to, values.comment);
        closeAction();
        await loadDesk();
        return toast?.(`Traspasada a ${who}.`);
      }
      // a otro equipo: en Remedy y con su nota; si deja de ser mía, a la mesa; si no, se relee
      const id = opened;
      // a SISU o SGA sigue siendo mía, salvo que elija devolverla a la cola: se pregunta aquí (Esc o cerrar: sigue siendo mía)
      const release = values.askRelease && dialogs ? await dialogs.open({ title: '¿Devolverla a la cola?', centered: true, okLabel: 'Devolverla a la cola', cancelLabel: 'No, sigue siendo mía',
        bodyHTML: `<p class="iss-dlg-p">Pasa a ${esc(values.teamName)}. Si la devuelves a la cola, queda Asignada y sin responsable y sale de tu mesa; si no, sigue siendo tuya.</p>` }) === true : false;
      const r = await api.transferTeam(id, values.team, values.comment, release);
      closeAction();
      if (r.left) await loadDesk(); else await openIssue(id);
      toast?.(r?.warning || `Traspasada a ${r.team} en Remedy, con su nota${r.left ? '' : '; sigue siendo tuya'}.`);
    } catch (e2) { fail(e2.message); }
  };
  // Reasignar: a mí, pasa a mi mesa (y el motivo queda como nota en su Seguimiento) y, si estaba
  // abierta, se vuelve a abrir ya mía; a otra persona, de momento, de prueba: se avisa y no se mueve.
  const reassign = async (form) => {
    const { missing, values } = readTransfer(Object.fromEntries(new FormData(form)), TEAMS);
    const err = form.querySelector('.iss-act-err');
    const btn = form.querySelector('[type=submit]');
    const fail = (text) => { err.textContent = text; err.hidden = false; btn.disabled = false; };
    if (missing) return fail(`Falta: ${missing}.`);
    const id = reassigning;
    if (values.to !== me?.id) {
      closeAction();
      return toast?.(`Reasignar a ${people.find((p) => p.id === values.to)?.name || 'un compañero'}: preparado, pero aún no se mueve (de prueba).`);
    }
    btn.disabled = true;
    try {
      await api.take(id);
      await api.addNote(id, values.comment);
      closeAction();
      if (onDesk) await loadDesk(); else await openIssue(id);
      toast?.(`${id} ya está en tu mesa.`);
    } catch (e2) { fail(e2.message); }
  };
  // Registrar la llamada: una nota interna con su etiqueta de llamada (call.js), que Seguimiento pinta como un hito.
  const saveCall = async (form, answered) => {
    const values = Object.fromEntries(new FormData(form));
    const ready = callReady(values);
    const err = form.querySelector('.iss-act-err');
    const buttons = [...form.querySelectorAll('[type=submit]')];
    const fail = (text) => { err.textContent = text; err.hidden = false; syncSubmit(form); };
    if (!ready.noAnswer) return fail('Falta: el teléfono, con al menos cinco cifras.');
    if (answered && !ready.answered) return fail('Falta: lo que se habló.');
    buttons.forEach((b) => { b.disabled = true; });
    try {
      const note = callNote({ ...values, answered });
      const r = await api.addNote(opened, note.body, { visibility: note.visibility, tag: note.tag });
      closeAction();
      await notes.refresh();
      toast?.(r?.warning || `${answered ? 'Llamada registrada' : 'Intento de llamada registrado'} en Seguimiento${r?.remedy ? ' y en Remedy' : ''}.`);
    } catch (e2) { fail(e2.message); }
  };
  const upload = async (file) => {
    if (!file) return;
    loading = true;
    renderDesk();
    try {
      const { meta } = await api.upload(file);
      toast?.(`Foto cargada: ${meta.issues} incidencias.`);
    } catch (e) {
      failed(e.message);
    }
    loading = false;
    await loadDesk();
  };

  root.addEventListener('change', (e) => {
    const form = e.target.closest('[data-act-form]');
    if (form) return syncSubmit(form);
    if (e.target.matches('[data-csv]')) { picking = false; upload(e.target.files[0]); }
  });
  const picked = () => { picking = false; };
  window.addEventListener('focus', picked);

  // Refresco: solo con la mesa a la vista (no mientras se trabaja una issue).
  const refresher = setInterval(() => {
    if (root.hidden || document.visibilityState !== 'visible') return;
    refreshQuietly();
  }, REFRESH_MS);

  return {
    show: () => showDesk().catch((err) => { root.innerHTML = `<div class="iss-page"><p class="iss-empty">No se pudieron cargar las incidencias: ${esc(err.message)}</p></div>`; }),
    dispose: () => { resolver.dispose(); escalator.close(); chipDrag.dispose(); notes.dispose(); incoming.dispose(); clearInterval(refresher); window.removeEventListener('focus', picked); closeChat(); },
  };
};
