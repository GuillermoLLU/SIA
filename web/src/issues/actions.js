// Las acciones sobre una issue (resolver, escalar, llamar al centro, escribirle, traspasar,
// reclamar al tercero): su formulario, qué hace falta para enviarlo y cuáles tiene cada issue
// según su estado.
// Resolver, escalar, reclamar y escribir al centro irán a Remedy por SIGLO y, de momento, no se
// envían (la reclamación queda como nota interna; el mensaje al centro, como nota pública).
// Traspasar, a un compañero se queda en SIA (la base de la instancia) y a otro equipo queda como
// nota (transfer.js).
// Las notas se escriben en la pestaña Seguimiento.
import { esc } from '../ui/html.js';
import { thirdOf } from './format.js';

// El mensaje de serie de «Reclamar respuesta» a quien la tiene parada (el técnico lo puede retocar)
export const CHASE_MESSAGE = ['Hola,', '', 'Hay alguna novedad con respecto a esta incidencia? Nos podríais actualizar?', '', 'Gracias'].join('\n');

export const ACTIONS = {
  resolve: {
    label: 'Resolver', title: 'Resolver la incidencia', ok: 'Resolver',
    // la nota interna y los tres puntos del mensaje al centro; el formulario
    // es propio (resolve-form.js), aquí solo lo que hace falta para enviarlo
    fields: [
      { name: 'category', label: 'Categoría de cierre', kind: 'choice', required: true },
      { name: 'note', label: 'Nota interna de resolución', kind: 'text', required: true },
      { name: 'what', label: '¿Qué ha ocurrido?', kind: 'text', required: true },
      { name: 'how', label: '¿Cómo se ha resuelto?', kind: 'text', required: true },
      { name: 'prevent', label: '¿Qué se hará para que no se repita?', kind: 'text', required: true },
    ],
  },
  // el asistente es propio (escalate-form.js y escalate-view.js), con sus pasos en escalate.js
  escalate: {
    label: 'Escalar',
  },
  // la ventana es propia (call.js): el teléfono y lo que se habló; queda como nota
  call: {
    label: 'Llamada',
  },
  // escribir al centro (dudas del proceso): queda como nota pública en Seguimiento
  contact: {
    label: 'Contactar con el centro', title: 'Contactar con el centro', ok: 'Enviar al centro',
    fields: [
      { name: 'message', label: 'Mensaje al centro', kind: 'text', required: true, rows: 7, hint: 'Queda en Seguimiento como nota pública: la verá el centro.' },
    ],
  },
  // la escalada de otra persona: reasignarla a un compañero o a mí (pasa a mi mesa; p. ej., quien la
  // tenía está de vacaciones)
  reassign: {
    label: 'Reasignar',
  },
  // abrir un WAR-ROOM si una crítica es bloqueante: de momento no hace nada, solo lo avisa (issues-view.js)
  warroom: {
    label: 'Abrir WAR-ROOM',
  },
  // la ventana es propia (split.js): una issue que trae dos problemas, en dos; la nueva, con sus mismos
  // datos y lo del segundo problema
  split: {
    label: 'Dividir la issue',
  },
  // la ventana es propia (transfer.js): a un compañero o a otro equipo, con su motivo
  transfer: {
    label: 'Traspasar',
  },
  // con el escalado ya resuelto: el diagnóstico (la causa), propuesto a partir de lo que dice el Jira, para retocarlo
  diagnose: {
    label: 'Establecer diagnóstico', title: 'Establecer diagnóstico', ok: 'Guardar diagnóstico',
    notice: 'Queda como nota [DIAGNOSTICO] en Seguimiento y en Remedy.',
    fields: [
      { name: 'text', label: 'Diagnóstico: la causa del problema', kind: 'text', required: true, rows: 7 },
    ],
  },
  // con el escalado resuelto, si la solución no convence: reabrirlo, con el motivo
  reopen: {
    label: 'Reabrir escalado', title: 'Reabrir escalado', ok: 'Reabrir',
    notice: 'En Remedy queda la nota [ACTUALIZAR ESCALADO] con el motivo; con el Sandbox, además, el Jira vuelve a un estado abierto y se le comenta.',
    fields: [
      { name: 'reason', label: 'Por qué no convence la solución', kind: 'text', required: true, rows: 6 },
    ],
  },
  // insistir a quien la tiene parada (proveedor, cliente, el equipo al que se escaló), con un mensaje de serie que se puede retocar
  chase: {
    label: 'Reclamar respuesta', title: 'Reclamar respuesta', ok: 'Reclamar',
    notice: 'Queda como nota en Seguimiento y en Remedy; con el Sandbox, también como comentario en su Jira.',
    fields: [
      { name: 'message', label: 'Qué le reclamas', kind: 'text', required: true, value: CHASE_MESSAGE },
    ],
  },
};

// value: lo que trae escrito de serie
const field = (f) => {
  const id = `iss-f-${f.name}`;
  const label = `<span>${f.label}${f.required ? '' : ' <i>(opcional)</i>'}</span>`;
  const hint = f.hint ? `<small>${f.hint}</small>` : '';
  const input = f.kind === 'text' ? `<textarea id="${id}" name="${f.name}" rows="${f.rows || 5}">${esc(f.value || '')}</textarea>` : `<input id="${id}" name="${f.name}"${f.value ? ` value="${esc(f.value)}"` : ''} />`;
  return `<label class="iss-field" for="${id}">${label}${input}${hint}</label>`;
};

// values: lo que traen escrito sus campos (p. ej., el diagnóstico propuesto); intro: lo que hay que saber antes (HTML)
export const actionForm = (key, issueId, { values = {}, intro = '' } = {}) => {
  const a = ACTIONS[key];
  const fields = a.fields.map((f) => (values[f.name] ? { ...f, value: values[f.name] } : f));
  return `<form class="iss-act-form" data-act-form="${key}" novalidate>
    <header><h3>${a.title}</h3><span>${esc(issueId)}</span></header>
    ${intro}
    ${fields.map(field).join('')}
    ${a.notice ? `<p class="iss-act-note">${a.notice}</p>` : ''}
    <p class="iss-act-err" hidden></p>
    <footer><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary"${fields.some((f) => f.required && !f.value) ? ' disabled' : ''}>${a.ok}</button></footer>
  </form>`;
};

// Hablar con el centro (llamarle o escribirle) vale en cualquier estado; en una pendiente va
// aparte, en la cabecera, junto a a quién se escaló (work-screen.js).
export const CENTRE_ACTIONS = ['call', 'contact'];

// Qué se puede hacer con una issue: pendiente de un tercero, reclamarle respuesta; si no, resolverla,
// escalarla, hablar con el centro y, solo si es crítica, abrir un WAR-ROOM (en una alta o menos no
// aplica nunca). Dividirla en dos (si trae dos problemas), solo si es de uno y no espera a un tercero.
// Traspasarla o devolverla a la cola, solo si es de uno (cogida en SIA): la base no mueve una issue
// que no tienes. Traspasar no mira el tope de en curso. Una escalada que no es mía se reasigna
// (también a mí, p. ej., la de un compañero de vacaciones).
// Con el Jira de su escalado ya resuelto (issue.jira, del vigía) no hay nada que reclamar: establecer el diagnóstico
// o, si la solución no convence, reabrirlo (si es mía).
export const jiraResolved = (issue) => issue.status === 'PENDING' && issue.jira?.state === 'resolved';
export const actionsFor = (issue, mine) => [
  ...(issue.status !== 'PENDING' ? ['resolve', 'escalate', ...CENTRE_ACTIONS]
    : jiraResolved(issue) ? (mine ? ['diagnose', 'reopen'] : ['reassign'])
    : ['chase', ...(mine ? [] : ['reassign'])]),
  ...(issue.status !== 'PENDING' && issue.priority === 'CRITICAL' ? ['warroom'] : []),
  ...(mine && issue.status !== 'PENDING' ? ['split'] : []),
  ...(mine ? ['transfer'] : []),
  ...(mine && issue.status !== 'PENDING' ? ['release'] : []),
];

// «Reclamar respuesta» aún no llega al tercero: queda en Seguimiento como nota, con a quién y qué.
// chaseTarget: «a Proveedor», o «al tercero» si el motivo no dice a quién.
export const chaseTarget = (issue) => { const third = thirdOf(issue); return third ? `a ${third}` : 'al tercero'; };
export const chaseNote = (issue, message) => `Reclamado ${chaseTarget(issue)}: ${message}`;

// «Contactar con el centro» aún no le llega: lo escrito queda como nota pública en Seguimiento.
// Cuando SIA envíe por SIGLO, le llegará y la issue pasará a Pendiente (cliente).
export const contactNote = (message) => ({ body: message, visibility: 'public' });

// ¿Están todos los obligatorios? Mientras no, el botón de enviar sigue apagado.
export const isComplete = (key, values) => !readAction(key, values).missing;

// Los valores del formulario, o el primer campo obligatorio vacío.
export const readAction = (key, values) => {
  const out = {};
  for (const f of ACTIONS[key].fields) {
    const v = String(values[f.name] ?? '').trim();
    if (f.required && !v) return { missing: f.label };
    out[f.name] = v;
  }
  return { values: out };
};

// En las ventanas de diagnosticar y reabrir, lo que dice ahora su Jira: estado, cuándo se resolvió y sus últimos
// comentarios (j: GET /issues/:id/jira)
export const jiraIntro = (j) => {
  if (!j?.jira) return `<p class="iss-act-note">${esc(j?.jiraError || 'No se ha podido leer su Jira.')}</p>`;
  const d = j.jira;
  const c = j.closing;   // el comentario de cierre del equipo (no los de soporte)
  return `<div class="iss-jira-intro">
      <p><b class="iss-mono">${esc(d.key)}</b> · ${esc(d.status)}${d.resolved ? ` · resuelto el ${esc(d.resolved.slice(8, 10))}/${esc(d.resolved.slice(5, 7))} ${esc(d.resolved.slice(11, 16))}` : ''}${j.url ? ` · <a href="${esc(j.url)}" target="_blank" rel="noopener">Abrir en Jira ↗</a>` : ''}</p>
      <p class="iss-jira-sum">${esc(d.summary)}</p>
      ${c ? `<p class="iss-jira-c"><small>Comentario de cierre · ${esc(c.by)}</small>${esc(c.text)}</p>` : '<p class="iss-jira-c"><small>El equipo no dejó comentario de cierre</small></p>'}
    </div>`;
};
