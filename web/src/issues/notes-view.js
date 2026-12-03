// El cableado de la pestaña Seguimiento de una issue (el HTML, notes-html.js; el
// dominio, notes.js): plegar y desplegar cada nota. Escucha en la vista de Issues (root),
// que le dice qué issue se enseña (attach) y le pide repintar tras anotar algo
// desde otro sitio (refresh, como Reclamar respuesta).
//
// deps: root · api (timeline) · me ({ id })
import { notesFeed, noteCount } from './notes.js';
import { notesListHtml, noteItemHtml, notesTab } from './notes-html.js';
import { fitNotes } from './notes-fit.js';

export const createNotes = ({ root, api, me }) => {
  let issue = null, feed = [], open = new Set();
  const $ = (sel) => root.querySelector(sel);
  const ctx = () => ({ open, meId: me?.id ?? null, now: new Date(), remedyMissing: !issue?.worklog });
  const entryOf = (key) => feed.find((e) => e.key === key) || null;
  const toEnd = () => { const s = $('[data-notes-scroll]'); if (s) s.scrollTop = s.scrollHeight; };
  // Las de una frase que caben en su línea, sin desplegar (notes-fit.js). Se vuelve a
  // medir si la lista cambia de ancho (la ventana, el chat ampliado, la pestaña al enseñarse).
  let watched = null;
  const resized = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => fit());
  const fit = () => {
    const list = $('[data-notes-list]');
    if (list && list !== watched) { resized?.disconnect(); resized?.observe(list); watched = list; }
    fitNotes(list);
  };
  const paint = () => {
    const list = $('[data-notes-list]');
    if (list) list.innerHTML = notesListHtml(feed, ctx());
    const tab = $('[data-wtab="notes"]');
    if (tab) tab.innerHTML = notesTab(noteCount(feed));
    fit();
  };
  const paintOne = (key) => {
    const li = root.querySelector(`[data-notes-list] [data-note-key="${CSS.escape(key)}"]`);
    const e = entryOf(key);
    if (li && e) li.outerHTML = noteItemHtml(e, { ...ctx(), open: open.has(key) });
    fit();
  };

  // La issue que se enseña (work-screen.js ya la ha pintado con las mismas reglas)
  const attach = (i, timeline) => {
    issue = i;
    feed = notesFeed({ worklog: i.worklog, timeline });
    open = new Set(); // todo plegado
  };
  // Releer el histórico y repintar (lo nuevo, plegado como todo) y abajo del todo
  const refresh = async () => {
    if (!issue) return;
    feed = notesFeed({ worklog: issue.worklog, timeline: await api.timeline(issue.id) });
    paint();
    toEnd();
  };

  // Plegar o desplegar una nota (no si se está seleccionando su texto)
  const toggle = (key) => {
    if (String(window.getSelection?.() || '').trim()) return;
    if (open.has(key)) open.delete(key); else open.add(key);
    paintOne(key);
  };

  const onClick = (ev) => {
    const t = ev.target;
    if (!t.closest?.('[data-wpanel="notes"]')) return;
    const fold = t.closest('[data-note-fold]');
    if (fold) toggle(fold.closest('[data-note-key]').dataset.noteKey);
  };
  const onKey = (ev) => {
    const t = ev.target;
    if (t.matches?.('[data-note-fold]') && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); toggle(t.closest('[data-note-key]').dataset.noteKey); }
  };
  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);

  return {
    attach, refresh,
    entrada: entryOf,
    abrir: (key) => { if (!open.has(key)) { open.add(key); paintOne(key); } },
    repintar: paint,
    // la conversación que se enseña (para proponer el teléfono de una llamada)
    entries: () => feed,
    // al enseñar la pestaña: abajo del todo, en lo último (y medidas las de una frase)
    shown: () => { fit(); toEnd(); },
    dispose: () => {
      resized?.disconnect();
      root.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKey);
    },
  };
};
