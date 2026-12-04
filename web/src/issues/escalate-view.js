// Escalar una issue: el asistente por pasos encima de la pantalla de trabajo (escalate-form.js
// pinta; aquí el cableado), con el comportamiento de Resolver: las piezas comunes (ui/wizard.js),
// el borrador solo en la BBDD local y el cierre por fases. Al acabar se queda con el ticket a la
// vista hasta cerrar. De momento no sale nada hacia Remedy ni Jira: al cerrar, la vista avisa (onEscalated).
import { onEscape } from '../ui/dialog.js';
import logoUrl from '../logo.png';
import { esc } from '../ui/html.js';
import { BACK_ARROW, NEXT_ARROW, slideStep, lockSteps, flashEmpty, fadeOut as fade, runPhases } from '../ui/wizard.js';
import { escalateForm, recoTag, requirementsHtml, linkedText, filesHtml, ticketHtml, doneHtml, closePhases, draftPhases, searchingHtml, ticketDetailHtml, foundListHtml, reviewListHtml, reviewScopeText, formDialogHtml, formPhases } from './escalate-form.js';
import { resolveBlocked, noteMeter, localShort } from './resolve-form.js';
import { stepMissing, stepWarning, resumeStep, resultTicket, teamsReport, targetOf, titleOf, nextOf, prevOf, escalationGroup, vendorTicketOf, reviewScope, byForm, formTicketCheck, destOf, searchScope, destOfTicket, recommendDests, LAST, FEED, REVIEW, FLOWS } from './escalate.js';
import { syncEditor, setEditorText, toText, insertChip, removeChips } from './tag-editor.js';
import { hasFiles } from './chip-drag.js';

const AUTOSAVE_MS = 800;   // el mismo que Resolver

// root: la vista de Issues; api: issues-api.js; dialogs: ui/dialog.js (los avisos); dests: el catálogo; onEscalated(target,
// mode): ya escalada o unida, al cerrar. Las coincidencias del paso 1 son escalados parecidos de Jira (solo lectura).
export const createEscalator = (root, { api, dialogs, toast, dests, onEscalated }) => {
  let opened = null, issue = null, check = null, found = [], offEscape = null, closeIt = null, timer = null, done = null;
  // los del motivo: de momento solo se listan (no van al borrador ni salen de SIA); las imágenes van
  // numeradas, como en Resolver, para colocarlas en el texto como [imagenN]
  let files = [], lastImage = 0;
  const form = () => root.querySelector('[data-act-form="escalate"]');
  const values = (f) => Object.fromEntries(new FormData(f));
  const ctx = () => ({ dests, issue });
  const showErr = (f, text) => { const err = f.querySelector('.iss-act-err'); err.textContent = text || ''; err.hidden = !text; };

  /* ── El borrador: una sola cola de guardados, como en Resolver ── */
  let autosave = null, saving = Promise.resolve();
  const enqueue = (job) => (saving = saving.then(job).catch(() => {}));
  const saveNow = (f) => {
    const label = f.querySelector('[data-autosave]');
    const id = opened, fields = values(f);
    return enqueue(() => api.saveEscalateDraft(id, fields)
      .then(({ at }) => { label.textContent = `Borrador guardado ${localShort(at)}`; })
      .catch((e) => { label.textContent = `No se ha podido guardar el borrador: ${e.message}`; }));
  };
  const flushSave = () => {
    if (!autosave) return;
    clearTimeout(autosave); autosave = null;
    const f = form();
    if (f) saveNow(f);
  };

  /* ── Los pasos ── */
  const isLink = (f) => f.elements.mode.value === 'link';
  // El ticket al que se une: una de las coincidencias o el que se escribe en el buscador ('' sin ninguno)
  const chosen = (f) => { const v = values(f); return (v.linked === 'other' ? v.linkedOther ?? '' : v.linked ?? '').trim(); };
  // El pie y la barra según el flujo y el paso. Al abrir (el 1) no es un paso: sin barra y un solo botón,
  // «Nuevo escalado» o, con un ticket elegido, «Unir al ticket». La barra enseña los pasos del nuevo
  // escalado (FLOWS); al unir solo queda el comentario, sin barra. En el resumen, SIA redacta el
  // borrador (prepareDraft) y, con él a la vista, «Crear escalado» (como Resolver).
  const flowOf = (f) => FLOWS[isLink(f) ? 'link' : 'escalate'];
  // Hasta dónde se ha llegado avanzando con los botones (o hasta donde se dejó el borrador): la barra
  // solo lleva ahí. Así no se salta la decisión del paso 1 ni lo que aún no se ha hecho.
  const reachedOf = (f) => Number(f.dataset.reached || 1);
  const reached = (f, k) => flowOf(f).indexOf(k) <= flowOf(f).indexOf(reachedOf(f));
  const syncFoot = (f) => {
    const n = Number(f.dataset.step), link = isLink(f), viewing = 'viewing' in f.dataset, mode = f.elements.mode.value;
    const flow = flowOf(f);
    f.querySelectorAll('[data-step-mark]').forEach((m) => {
      const k = Number(m.dataset.stepMark);
      m.hidden = !flow.includes(k);
      m.classList.toggle('last', k === flow.at(-1));
    });
    lockSteps(f, (k) => reached(f, k));
    f.querySelector('.rv-steps').hidden = n === 1 || link || viewing || 'preparing' in f.dataset;
    const next = f.querySelector('[data-step-next]'), send = f.querySelector('[data-confirm-send]');
    const to = nextOf(mode, n);
    next.hidden = !to;
    // al abrir no se avanza de paso, se empieza algo: sin flecha
    if (to) next.innerHTML = n === 1 ? (link ? 'Unir al ticket' : 'Nuevo escalado') : `${titleOf(to)}${NEXT_ARROW}`;
    // un destino que se escala con formulario (Maestros): desde «A quién», el aviso; sin los demás pasos
    if (n === 2 && byForm(destOf(values(f), dests))) next.innerHTML = 'Escalar con el formulario';
    // en la segunda revisión, con una elegida: unirse a ella, como desde el paso 1
    if (n === REVIEW && chosen(f)) next.innerHTML = 'Unir al ticket';
    send.hidden = !((n === LAST && viewing) || n === FEED);
    send.textContent = n === FEED ? titleOf(FEED) : 'Crear escalado';
    if (n > 1) f.querySelector('[data-step-back]').innerHTML = `${BACK_ARROW}${titleOf(n === FEED && f.dataset.linkFrom ? REVIEW : prevOf(mode, n))}`;   // a la izquierda, adónde se vuelve
  };
  // El borrador del ticket ocupa el paso, con su título centrado y sin la barra de pasos, como el
  // informe de Resolver; al salir del paso se quita.
  const showTicket = (f, on) => {
    if (on) f.dataset.viewing = ''; else delete f.dataset.viewing;
    f.querySelector('[data-esc-cap]').hidden = !on;
    const box = f.querySelector('[data-esc-ticket]');
    box.hidden = !on;
    if (on) box.innerHTML = ticketHtml(values(f), { ...ctx(), check, files });
    syncFoot(f);
    if (on) f.querySelector('[data-confirm-send]').focus({ preventScroll: true });
  };
  const goStep = (f, n) => {
    const prev = Number(f.dataset.step);
    if ('viewing' in f.dataset) showTicket(f, false);
    f.dataset.step = String(n);
    f.elements.step.value = String(n);   // va en el borrador: al volver se retoma aquí
    if (!reached(f, n)) f.dataset.reached = String(n);
    showErr(f, null);
    f.querySelectorAll('[data-rstep]').forEach((p) => { p.hidden = p.dataset.rstep !== String(n); });
    slideStep(f, prev, n);
    f.querySelectorAll('[data-step-mark]').forEach((m) => {
      const k = Number(m.dataset.stepMark);
      const flow = flowOf(f);
      m.classList.toggle('done', flow.indexOf(k) > -1 && flow.indexOf(k) < flow.indexOf(n));
      if (k === n) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current');
    });
    if (n === 1 && chosen(f)) f.elements.mode.value = 'link';   // de vuelta al 1 con un ticket elegido: se puede unir
    if (n === FEED) f.querySelector('[data-esc-feed-ticket]').textContent = targetOf(values(f), dests);
    const back = f.querySelector('[data-step-back]');
    back.hidden = n === 1;
    syncFoot(f);
    if (n === LAST) prepareDraft(f);
    if (n === REVIEW) loadReview(f);
    f.querySelector('.rv-body').scrollTop = 0;
    // sin desplazar: enfocar mientras entra deslizándose se vería como un salto
    if (n !== LAST) f.querySelector(`[data-rstep="${n}"] :is(.rv-ed, textarea, input:checked, input:not([type=hidden]):not([type=file]))`)?.focus({ preventScroll: true });
    f.querySelector('.rv-body').scrollLeft = 0;
  };
  const moveTo = (f, n) => { goStep(f, n); saveNow(f); };
  // Al llegar al resumen, como «Generar informe» de Resolver: el proceso en el centro (SIA lee lo
  // escrito, lo mejora y prepara el borrador; de momento, un simulacro) y, al acabar, el borrador del
  // escalado, directamente. Mientras, ni la barra ni «Atrás»: no se cambia de paso a medias.
  const prepareDraft = async (f) => {
    f.dataset.preparing = '';
    syncFoot(f);
    const back = f.querySelector('[data-step-back]'), loader = f.querySelector('[data-loader]');
    back.hidden = true;
    loader.hidden = false;
    await runPhases(loader, 'Redactando el escalado', draftPhases(files.length > 0), { alive: () => f.isConnected, track });
    await fadeOut(loader);
    if (!f.isConnected) return;
    delete f.dataset.preparing;
    back.hidden = false;
    showTicket(f, true);
  };
  // Lo que falta (stepMissing): en un campo de texto, el aviso en su centro, como en Resolver; en una
  // lista (el ticket, el equipo, la prioridad, la llamada a N3, el artefacto), en el centro del paso.
  const LIST = { linked: '.iss-esc-open', dest: '[data-rstep="2"] .rv-text', jiraPriority: '[data-esc-req="jiraPriority"]', n3Call: '[data-esc-req="n3Call"]', artifact: '[data-esc-req="artifact"]' };
  const flashMissing = (f, { field, text }) => {
    if (LIST[field]) return flashEmpty(f.querySelector(LIST[field]), f.querySelector('.rv-body'), text);
    const el = field === 'reason' ? editor(f) : f.elements[field];   // el motivo se escribe en su editor
    flashEmpty(el, el.closest('.iss-field, .iss-esc-open, .iss-esc-find'), text);
  };
  // → true si el paso n está completo; si no, lo señala
  const complete = (f, n) => {
    const missing = stepMissing(n, values(f), ctx());
    if (missing) flashMissing(f, missing);
    return !missing;
  };
  // Lo que se le puede pasar al técnico (escalate.js): se puede seguir, pero avisando. → true si sigue
  const confirmed = async (f, n) => {
    const w = stepWarning(n, values(f), { ...ctx(), found });
    if (!w) return true;
    const ok = await dialogs.open({ title: w.title, centered: true, okLabel: w.ok, bodyHTML: `<p class="iss-dlg-p">${esc(w.text)}</p>` });
    return ok && f.isConnected;
  };
  // Cambiar la respuesta del paso 1 cambia el flujo: lo alcanzado en el otro ya no cuenta.
  const setMode = (f, mode) => {
    if (f.elements.mode.value !== mode) f.dataset.reached = '1';
    f.elements.mode.value = mode;
    syncFoot(f);
  };
  // En el 1, «Nuevo escalado» va al paso de a quién y «Unir al ticket», al comentario.
  const stepNext = async (f) => {
    const n = Number(f.dataset.step);
    // unirse desde la segunda revisión: al comentario del escalado, como desde el paso 1; «Atrás» vuelve aquí
    if (n === REVIEW && chosen(f)) {
      f.dataset.linkFrom = String(REVIEW);
      f.dataset.reachedBefore = f.dataset.reached || '';
      f.elements.mode.value = 'link';
      return moveTo(f, FEED);
    }
    if (n === 2 && complete(f, 2) && byForm(destOf(values(f), dests))) return escalateByForm(f);
    const to = nextOf(f.elements.mode.value, n);
    if (to && complete(f, n) && await confirmed(f, n)) moveTo(f, to);
  };
  // Pulsar un paso de arriba (o una fila del resumen): hacia atrás, siempre; hacia delante, solo hasta
  // donde ya se llegó (reached) y si lo de por medio sigue completo (si no, se para ahí y lo señala).
  const jumpTo = (f, target) => {
    const current = Number(f.dataset.step), flow = flowOf(f);
    if (target === current || !reached(f, target)) return;
    if (flow.indexOf(target) < flow.indexOf(current)) return moveTo(f, target);
    for (const k of flow.slice(flow.indexOf(current), flow.indexOf(target))) {
      const missing = stepMissing(k, values(f), ctx());
      if (!missing) continue;
      if (k !== current) moveTo(f, k);
      return flashMissing(f, missing);
    }
    moveTo(f, target);
  };

  /* ── Lo que cambia con lo escrito ── */
  // La nota de análisis que ya estaba en Remedy: «Restaurar» asoma en cuanto se cambia.
  const syncRestore = (f) => {
    const mark = f.querySelector('[data-restore-note]');
    if (!mark) return;
    const changed = f.elements.reason.value !== mark.dataset.original;
    mark.classList.toggle('changed', changed);
    mark.disabled = !changed;
  };
  // El destino decide lo que se pide en el paso 4.
  const syncDest = (f) => { f.querySelector('[data-esc-reqs]').innerHTML = requirementsHtml(values(f), ctx()); };
  const paintFiles = (f) => { f.querySelector('[data-esc-file-list]').innerHTML = filesHtml(files); };

  /* ── Escalar: lo de antes se va, las fases en el centro y queda el ticket a la vista ── */
  // las fases y los difuminados (ui/wizard.js), con su temporizador en `timer` para pararlos al cerrar
  const track = (id) => { timer = id; };
  const fadeOut = (el) => fade(el, track);
  const submit = async (f) => {
    const n = Number(f.dataset.step), link = isLink(f);
    if (link ? n !== FEED : n < LAST) return stepNext(f);   // Intro en un paso: siguiente
    if (!link && !('viewing' in f.dataset)) return;   // aún redactando el borrador: sale solo
    const send = f.querySelector('[data-confirm-send]');
    if (send.disabled) return;   // un segundo clic mientras se envía
    send.disabled = true;
    if (link && !complete(f, FEED)) { send.disabled = false; return; }
    const id = opened, fields = values(f);
    // el ticket que queda y, con él, el nº de ticket de proveedor externo: el bridge lo guarda para la mesa
    const result = resultTicket(fields, dests);
    fields.vendorTicket = vendorTicketOf(fields, dests, result?.ticket, [...found, ...review]);
    fields.ticket = result?.ticket || targetOf(fields, dests);   // para la nota «Escalado a …»
    if (autosave) { clearTimeout(autosave); autosave = null; saveNow(f); }
    const work = (async () => { await saving; await api.escalate(id, fields); })();
    work.catch(() => {});
    for (const b of f.querySelectorAll('footer .lab-btn')) b.hidden = true;
    f.querySelector('.rv-steps').hidden = true;
    // se va el borrador del ticket; al unir no se ha pasado por el resumen: se va el comentario y las
    // fases salen en el sitio del último
    await Promise.all((link ? [f.querySelector(`[data-rstep="${FEED}"]`)] : [f.querySelector('[data-esc-ticket]'), f.querySelector('[data-esc-cap]')]).map(fadeOut));
    if (!f.isConnected) return;
    if (link) f.querySelector(`[data-rstep="${LAST}"]`).hidden = false;
    const loader = f.querySelector('[data-loader]');
    loader.hidden = false;
    try {
      await Promise.all([work, runPhases(loader, link ? 'Actualizando el escalado' : 'Escalando la incidencia', closePhases(fields, issue.status === 'RESOLVED'), { alive: () => f.isConnected, track })]);
    } catch (err) {
      if (!f.isConnected) return;
      clearTimeout(timer);
      loader.hidden = true;
      send.disabled = false;
      // de vuelta al borrador, con lo retocado (o al comentario, al unir)
      if (link) goStep(f, FEED);
      else {
        f.querySelector('[data-esc-ticket]').hidden = false;
        f.querySelector('[data-esc-cap]').hidden = false;
        f.querySelector('[data-step-back]').hidden = false;
        syncFoot(f);
      }
      return showErr(f, err.message);
    }
    if (!f.isConnected) return;
    // queda a la vista lo hecho y el ticket, hasta que se cierre
    await fadeOut(loader);
    done = { target: targetOf(fields, dests), mode: fields.mode };
    const box = f.querySelector('[data-esc-done]');
    box.innerHTML = doneHtml(result, done.target, done.mode, issue.status === 'RESOLVED', teamsReport(fields, dests, issue, result?.ticket), escalationGroup(fields, dests, issue, result?.ticket));
    box.hidden = false;
    const closeBtn = f.querySelector('[data-esc-close]');
    closeBtn.hidden = false;
    f.querySelector('[data-autosave]').hidden = true;   // el borrador ya se ha borrado
    closeBtn.focus({ preventScroll: true });
  };
  // Escalar con un formulario (Maestros): un aviso con lo que hay que hacer, el enlace y el ticket de Remedy creado,
  // que se comprueba (si no vale, el aviso vuelve con el porqué). Con él, se cierra como un escalado: las fases y lo
  // hecho, con el ticket de proveedor («MAE: INC…»). Sin los pasos de motivo, requisitos y resumen.
  const escalateByForm = async (f) => {
    const dest = destOf(values(f), dests);
    let raw = '', error = '', check;
    for (;;) {
      const got = await dialogs.open({ title: `Escalar a ${dest.name}`, centered: true, okLabel: 'Escalar', bodyHTML: formDialogHtml(dest, error),
        input: { placeholder: 'Ticket de Remedy creado: INC000000000000', value: raw } });
      if (got === null || !f.isConnected) return;   // cancelado: sigue en «A quién»
      raw = got;
      check = formTicketCheck(dest, raw);
      if (check.ok) break;
      error = check.text;
    }
    f.elements.formTicket.value = check.value;
    const id = opened, fields = values(f);
    fields.vendorTicket = vendorTicketOf(fields, dests, check.value);
    fields.ticket = check.value;   // el Remedy creado, para la nota «Escalado a …»
    if (autosave) { clearTimeout(autosave); autosave = null; }
    const work = (async () => { await saving; await api.escalate(id, fields); })();
    work.catch(() => {});
    for (const b of f.querySelectorAll('footer .lab-btn')) b.hidden = true;
    f.querySelector('.rv-steps').hidden = true;
    await fadeOut(f.querySelector('[data-rstep="2"]'));
    if (!f.isConnected) return;
    f.querySelector(`[data-rstep="${LAST}"]`).hidden = false;
    const loader = f.querySelector('[data-loader]');
    loader.hidden = false;
    try {
      await Promise.all([work, runPhases(loader, `Escalando a ${dest.name}`, formPhases(), { alive: () => f.isConnected, track })]);
    } catch (err) {
      if (!f.isConnected) return;
      clearTimeout(timer);
      loader.hidden = true;
      f.elements.formTicket.value = '';
      goStep(f, 2);   // de vuelta a «A quién», con el porqué
      for (const b of f.querySelectorAll('footer [data-step-next], footer [data-step-back]')) b.hidden = false;
      syncFoot(f);
      return showErr(f, err.message);
    }
    if (!f.isConnected) return;
    await fadeOut(loader);
    done = { target: targetOf(fields, dests), mode: fields.mode };
    const box = f.querySelector('[data-esc-done]');
    const result = resultTicket(fields, dests);
    box.innerHTML = doneHtml(result, done.target, done.mode, issue.status === 'RESOLVED');
    box.hidden = false;
    const closeBtn = f.querySelector('[data-esc-close]');
    closeBtn.hidden = false;
    f.querySelector('[data-autosave]').hidden = true;
    closeBtn.focus({ preventScroll: true });
  };
  // Cerrar tras escalar: la ventana se funde y la vista avisa.
  const finish = async () => {
    const d = done;
    done = null;
    root.querySelector('.iss-modal')?.classList.add('closing');
    await new Promise((ok) => setTimeout(ok, 400));
    onEscalated(d.target, d.mode);
  };
  // Copiar el ticket o el mensaje para Teams: el botón lo confirma un momento y vuelve a su texto.
  const copy = async (btn) => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      const label = btn.textContent;
      btn.textContent = 'Copiado';
      setTimeout(() => { btn.textContent = label; }, 1500);
    } catch { toast?.('No se ha podido copiar: selecciónalo y cópialo a mano.'); }
  };

  /* ── El detalle de un ticket sugerido: todo el modal, sin salir de SIA ── */
  // Lo de debajo se difumina y el detalle entra deslizándose (issues.css); «Volver al listado» o
  // Escape lo devuelven todo como estaba, con el foco en su «Ver detalle».
  const DETAIL_OUT_MS = 250;   // lo que tarda en irse (issues.css)
  let offDetail = null, detailTimer = null;
  const openDetail = (f, ticket) => {
    const o = found.find((x) => x.ticket === ticket) || review.find((x) => x.ticket === ticket);   // del paso 1 o de la segunda revisión
    if (!o) return;
    clearTimeout(detailTimer);
    const box = f.querySelector('[data-esc-detail]');
    box.classList.remove('leaving');
    box.innerHTML = ticketDetailHtml(o, dests);
    box.dataset.ticket = ticket;
    box.setAttribute('aria-label', `Detalle de ${ticket}`);
    box.hidden = false;
    box.scrollTop = 0;
    f.classList.add('detailing');
    for (const el of f.children) el.inert = el !== box;
    box.querySelector('[data-detail-back]').focus({ preventScroll: true });
    offDetail?.();
    offDetail = onEscape(() => closeDetail(f));
  };
  const closeDetail = (f) => {
    const box = f.querySelector('[data-esc-detail]');
    if (box.hidden || box.classList.contains('leaving')) return;
    offDetail?.(); offDetail = null;
    for (const el of f.children) el.inert = false;
    f.classList.remove('detailing');
    box.classList.add('leaving');
    detailTimer = setTimeout(() => { box.hidden = true; box.classList.remove('leaving'); box.innerHTML = ''; }, DETAIL_OUT_MS);
    f.querySelector(`[data-ticket-detail="${CSS.escape(box.dataset.ticket)}"]`)?.focus({ preventScroll: true });
  };

  /* ── Los listeners, acotados al formulario de Escalar ── */
  const inForm = (e) => e.target.closest?.('[data-act-form="escalate"]');
  root.addEventListener('click', (e) => {
    const f = inForm(e);
    if (!f) {
      // el aviso de notas sin cubrir: de momento solo se avisa; el comando al chat llegará con la resolución asistida
      if (e.target.closest?.('[data-escalate-chat]')) { closeIt?.(); toast?.('Se lanzaría un comando al chat para completar las notas del método.'); }
      return;
    }
    const t = e.target;
    // la ayuda de la IA aún no tiene nada detrás: llegará con el chat
    if (t.closest('[data-esc-help]')) return toast?.('Se abriría el chat de la incidencia para que la IA te ayude a elegir el destino.');
    const detail = t.closest('[data-ticket-detail]');   // dentro de la tarjeta: verlo no la elige
    if (detail) { e.preventDefault(); return openDetail(f, detail.dataset.ticketDetail); }
    if (t.closest('[data-detail-back]')) return closeDetail(f);
    const help = t.closest('[data-dest-help]');
    if (help) {   // qué cubre, según el catálogo (#185)
      e.preventDefault();
      const d = dests.find((x) => x.id === help.dataset.destHelp);
      return toast?.(d?.description ? `${d.name}: ${d.description}.` : `Aquí irá qué cubre ${d?.name}: la documentación está por hacer.`);
    }
    if (t.closest('[data-esc-close]')) return finish();
    const copyBtn = t.closest('[data-copy]');
    if (copyBtn) return copy(copyBtn);
    const drop = t.closest('[data-file-drop]');
    if (drop) return dropFile(f, Number(drop.dataset.fileDrop));
    if (t.closest('[data-step-next]')) return stepNext(f);
    // una coincidencia ya elegida se suelta pulsándola otra vez (el radio no se desmarca solo); el clic
    // que la tarjeta pasa a su radio no cuenta: es el mismo
    const card = !t.matches('[name="linked"]') && t.closest('.iss-esc-open .iss-esc-card');
    if (card) {
      const r = card.querySelector('[name="linked"]');
      if (r.checked) { e.preventDefault(); r.checked = false; r.dispatchEvent(new Event('input', { bubbles: true })); }
      return;
    }
    const mark = t.closest('[data-step-mark]');
    if (mark) return jumpTo(f, Number(mark.dataset.stepMark));
    // desde el borrador del escalado, «atrás» vuelve a los requisitos
    if (t.closest('[data-step-back]')) {
      if (Number(f.dataset.step) === FEED && f.dataset.linkFrom) {   // unido desde la segunda revisión: de vuelta a ella
        f.elements.mode.value = 'escalate';
        f.dataset.reached = f.dataset.reachedBefore || String(REVIEW);
        delete f.dataset.linkFrom;
        return moveTo(f, REVIEW);
      }
      return moveTo(f, prevOf(f.elements.mode.value, Number(f.dataset.step)));
    }
    if (t.closest('[data-restore-note]')) {
      const ed = editor(f);
      setEditorText(ed, f.querySelector('[data-restore-note]').dataset.original);
      ed.dispatchEvent(new Event('input', { bubbles: true }));   // la barra, el botón y el borrador, al día
      ed.focus();
    }
  });
  root.addEventListener('submit', (e) => { const f = inForm(e); if (f) { e.preventDefault(); submit(f); } });
  // Una imagen entra numerada, con su miniatura y su ficha en el texto donde esté el cursor, como en
  // Resolver; quitarla la quita también del texto.
  const editor = (f) => f.querySelector('[data-ed="reason"]');
  const addFiles = (f, list) => {
    for (const file of list) {
      const image = file.type.startsWith('image/');
      files = [...files, { name: file.name, size: file.size, ...(image ? { n: ++lastImage, url: URL.createObjectURL(file) } : {}) }];
      if (image) insertChip(editor(f), lastImage);
    }
    paintFiles(f);
  };
  const dropFile = (f, i) => {
    const x = files[i];
    files = files.filter((_, k) => k !== i);
    if (x.n) {
      URL.revokeObjectURL(x.url);
      removeChips(editor(f), x.n);
      editor(f).dispatchEvent(new Event('input', { bubbles: true }));
    }
    paintFiles(f);
  };
  // Pegar una captura en el motivo la añade (el texto pegado sigue yendo al texto).
  root.addEventListener('paste', (e) => {
    const f = inForm(e);
    const images = [...(e.clipboardData?.files || [])].filter((x) => x.type.startsWith('image/'));
    if (!f || !images.length || !e.target.closest?.('[data-ed="reason"]')) return;
    e.preventDefault();
    addFiles(f, images);
  });
  root.addEventListener('change', (e) => {
    const f = inForm(e);
    if (!f || !e.target.matches('[data-esc-files]') || !e.target.files.length) return;
    addFiles(f, e.target.files);
    e.target.value = '';
  });
  // Arrastrar archivos sobre el motivo, como en Resolver: el modal se marca como destino (.rv.over) y
  // lo soltado va a la lista. Sin que siga hasta la página, que los rechaza fuera de los asistentes.
  const dropZone = (e) => hasFiles(e) && e.target.closest?.('[data-act-form="escalate"][data-step="3"]');
  root.addEventListener('dragover', (e) => {
    const z = dropZone(e);
    if (!z) return;
    e.preventDefault(); e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    z.classList.add('over');
  });
  root.addEventListener('dragleave', (e) => { const z = dropZone(e); if (z && !z.contains(e.relatedTarget)) z.classList.remove('over'); });
  root.addEventListener('drop', (e) => {
    const z = dropZone(e);
    if (!z) return;
    e.preventDefault(); e.stopPropagation();
    z.classList.remove('over');
    addFiles(z, e.dataTransfer.files);
  });
  root.addEventListener('input', (e) => {
    const f = inForm(e);
    if (!f || e.target.matches('[data-esc-files]')) return;
    const t = e.target;
    // Elegir una coincidencia vacía el buscador; escribir en el buscador suelta la coincidencia. Con un
    // ticket, unir; sin ninguno, nuevo escalado.
    if (t.name === 'linked' && t.value !== 'other') { f.elements.linkedOther.value = ''; f.querySelector('[data-esc-linked]').innerHTML = ''; }
    if (t.name === 'linkedOther') {
      f.querySelector('[name="linked"][value="other"]').checked = !!t.value.trim();
      f.querySelector('[data-esc-linked]').innerHTML = linkedText(t.value);
    }
    // elegir en la segunda revisión no cambia de flujo hasta pulsar «Unir al ticket»; en el paso 1, sí
    if (t.name === 'linked' || t.name === 'linkedOther') {
      if (Number(f.dataset.step) === REVIEW) syncFoot(f);
      else { delete f.dataset.linkFrom; setMode(f, chosen(f) ? 'link' : 'escalate'); }
    }
    if (t.name === 'dest') { syncDest(f); syncFoot(f); }   // con formulario (Maestros), el botón cambia
    if (t.name === 'n3Call') { const s = f.querySelector('[data-n3-steps]'); if (s) s.hidden = t.value !== 'yes'; }   // con «Sí», los pasos
    if (t.name === 'comment') f.querySelector('[data-meter="comment"]').outerHTML = noteMeter(t.value, 'comment');
    if (t.matches('[data-ed="reason"]')) {   // el editor lleva su texto al campo oculto, como en Resolver
      syncEditor(t);
      syncRestore(f);
      f.querySelector('[data-meter]').outerHTML = noteMeter(toText(t), 'reason');
    }
    showErr(f, null);
    clearTimeout(autosave);
    autosave = setTimeout(() => { autosave = null; saveNow(f); }, AUTOSAVE_MS);
  });

  // Cerrar: lo pendiente de guardar se guarda, y se para lo que estuviera en marcha. Si ya se había
  // escalado, la vista avisa igual.
  const close = () => {
    flushSave(); clearTimeout(timer); timer = null; offEscape?.(); offEscape = null; opened = null; closeIt = null;
    clearTimeout(detailTimer); offDetail?.(); offDetail = null;
    for (const x of files) if (x.url) URL.revokeObjectURL(x.url);   // las miniaturas, fuera de memoria
    files = [];
    if (done) { const d = done; done = null; onEscalated(d.target, d.mode); }
  };

  // Empezar por el paso 1: el modal ya está abierto y en su cuerpo, antes que nada, se buscan en Jira los
  // escalados del mismo problema (solo lectura; searchingHtml); mientras, la barra de pasos, el paso y los
  // botones no se ven (.searching). Al acabar, el cargador se difumina y entran (.arriving) con lo encontrado.
  // Si Jira falla, se dice en la lista y se sigue: se puede escalar igual.
  const MIN_SEARCH_MS = 700;  // que el cargador no parpadee si Jira responde enseguida
  const ARRIVE_MS = 450;      // lo que tardan en entrar (issues.css)
  // La segunda revisión: al entrar en el paso, lo abierto en Jira en el proyecto elegido (solo lectura). Se guarda
  // por destino: volver al paso no vuelve a preguntar a Jira, cambiar de destino sí.
  let review = [], reviewKey = '';
  const loadReview = async (f) => {
    const dest = destOf(values(f), dests), scope = reviewScope(issue, dest), box = f.querySelector('[data-esc-revision]');
    const key = dest ? `${dest.id}` : '';
    if (key === reviewKey && review.length) return;
    reviewKey = key;
    f.querySelector('[data-esc-revision-scope]').textContent = scope ? reviewScopeText(dest, scope) : '';
    box.innerHTML = reviewListHtml({ state: scope ? 'loading' : 'done', dest, scope });
    if (!scope) return;
    const id = opened;
    try {
      const res = await api.reviewEscalations(id, scope);
      if (opened !== id || !f.isConnected || reviewKey !== key) return;
      review = res.tickets;
      box.innerHTML = reviewListHtml({ state: 'done', tickets: review, dest, scope, linked: values(f).linked });
    } catch (e) {
      if (opened !== id || !f.isConnected || reviewKey !== key) return;
      reviewKey = '';
      box.innerHTML = reviewListHtml({ state: 'error', error: e.message, dest, scope });
    }
  };
  // Los escalados parecidos de Jira → found y la lista del paso 1. Si Jira falla, la lista lo dice.
  const loadSimilar = async (f, id) => {
    let error = '';
    const res = await api.similarEscalations(id, searchScope(issue, dests)).catch((e) => { error = e.message; return { tickets: [] }; });
    if (opened !== id || !f.isConnected) return;
    found = res.tickets.map((t) => ({ ...t, dest: destOfTicket(t, dests)?.id || '' }));
    f.querySelector('.iss-esc-open').innerHTML = foundListHtml(found, values(f), dests, error);
    paintReco(f);   // con los escalados parecidos, la recomendación de equipo puede cambiar
  };
  // La recomendación de equipo de «A quién» (recommendDests): «Recomendado» en el botón de cada destino recomendado.
  const paintReco = (f) => {
    const recos = recommendDests(issue, dests, found, check?.analysis?.text);
    f.querySelectorAll('[data-rstep="2"] .iss-esc-dest').forEach((el) => {
      const id = el.querySelector('[name="dest"]')?.value, tag = el.querySelector('[data-reco-tag]');
      if (tag) tag.outerHTML = recoTag(recos.find((r) => r.id === id));
    });
  };
  const searchFirst = async (f, id) => {
    f.classList.add('searching');
    f.setAttribute('aria-busy', 'true');
    f.querySelector('.rv-body').insertAdjacentHTML('afterbegin', searchingHtml(logoUrl));
    const box = f.querySelector('.iss-esc-searching');
    const loader = box.querySelector('[data-loader]');
    await Promise.all([loadSimilar(f, id), new Promise((done) => track(setTimeout(done, MIN_SEARCH_MS)))]);
    if (opened !== id || !f.isConnected) return;
    await fadeOut(loader);
    if (!f.isConnected) return;
    box.remove();
    f.removeAttribute('aria-busy');
    f.classList.replace('searching', 'arriving');
    setTimeout(() => f.classList.remove('arriving'), ARRIVE_MS);
  };

  return {
    // Abrir Escalar sobre la issue abierta: el bridge dice si se puede (las notas del método) y da
    // mi borrador. Sin las notas, el aviso. Con ellas, el modal; si se empieza por el paso 1, en él
    // primero se buscan los escalados del mismo problema (searchFirst); si se retoma más adelante, directo.
    // onClose: lo que cierra la ventana (Escape, el aviso).
    async open(theIssue, link, onClose) {
      await saving;   // lo que se guardaba al cerrar, antes de leer el borrador
      const start = await api.startEscalate(theIssue.id);
      opened = theIssue.id; issue = theIssue; check = start.check; found = []; review = []; reviewKey = ''; closeIt = onClose; files = []; lastImage = 0; done = null;
      offEscape = onEscape(onClose);
      if (start.check.missing.length) {
        root.insertAdjacentHTML('beforeend', `<div class="iss-modal">${resolveBlocked(issue.id, start.check, { title: 'Aún no se puede escalar', chat: 'data-escalate-chat' })}</div>`);
        root.querySelector('[data-escalate-chat]').focus();
        return;
      }
      const resume = resumeStep(start.draft, ctx());
      root.insertAdjacentHTML('beforeend', `<div class="iss-modal">${escalateForm({ issue, dests, found, check: start.check, saved: start.draft, link })}</div>`);
      const f = form();
      syncFoot(f);
      // retomando un borrador más adelante: la búsqueda va por detrás, para volver al paso 1 con ella hecha
      if (resume > 1) { goStep(f, resume); return loadSimilar(f, theIssue.id); }
      await searchFirst(f, theIssue.id);
      if (f.isConnected) f.querySelector('[name="linked"]:checked, [name="linked"]')?.focus();
    },
    close,
  };
};
