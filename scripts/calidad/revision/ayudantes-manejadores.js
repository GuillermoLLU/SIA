import { randomUUID } from 'node:crypto';
import { BASICA_FIJA, BORRADO, MARTA, NO_ES_TUYA, NOTA_AJENA, ORIGENES_DE_LAS_CUENTAS, PAULA, REGLA_INEXISTENTE, REGLA_REPETIDA, RELACION_INEXISTENTE, ANTECEDENTE_INEXISTENTE, YA_EN_UNA_FAMILIA } from './constantes.js';

const dato = (valor) => ({ statusCode: 200, data: JSON.stringify(valor) });

const personas = (estado) => [...estado.cuentas.map((cuenta) => cuenta.user), MARTA, PAULA];

const nombreDe = (estado, id) => personas(estado).find((persona) => persona.id === id)?.name ?? null;

const quienLaTiene = (estado, issue) => estado.cogidas.find((cogida) => cogida.issue_id === issue)?.user_id ?? null;

const pasarA = (estado, issue, persona) => {
  estado.cogidas = [...estado.cogidas.filter((cogida) => cogida.issue_id !== issue), ...(persona ? [{ issue_id: issue, user_id: persona, user_name: nombreDe(estado, persona), claimed_at: new Date().toISOString() }] : [])];
};

const apuntar = (estado, issue, accion, yo, { de = null, a = null, motivo = null } = {}) => {
  estado.movimientos.push({ issue_id: issue, action: accion, actor: yo.id, from: de, to: a, reason: motivo, happened_at: new Date().toISOString() });
};

const nuevaNota = (estado, issue, yo, nota) => {
  const id = estado.notas.length + 1;
  estado.notas.push({ id, issue_id: issue, author_id: yo.id, author_name: yo.name, ...nota, created_at: new Date().toISOString(), edited_at: null });
  return id;
};

const desdeMi = (movimiento, yo) => {
  if (movimiento.to === yo.id && movimiento.action !== 'claimed') return 'received';
  if (movimiento.from === yo.id && ['transferred', 'taken'].includes(movimiento.action)) return 'handed';
  return movimiento.actor === yo.id && ['claimed', 'released'].includes(movimiento.action) ? movimiento.action : null;
};

export const cogidas = (estado) => dato(estado.cogidas);

export const reglas = (estado) => dato([...estado.reglas].sort((a, b) => Number(b.builtin) - Number(a.builtin) || a.name.localeCompare(b.name)));

export const guardarRegla = (estado, yo, { p_rule: id, p_name: nombre, p_criteria: criterios }) => {
  if (id !== null && !estado.reglas.some((regla) => regla.id === id)) return REGLA_INEXISTENTE;
  if (estado.reglas.some((regla) => regla.id !== id && regla.name.toLowerCase() === nombre.toLowerCase())) return REGLA_REPETIDA;
  const nueva = { id: id ?? randomUUID(), name: nombre, criteria: criterios, builtin: estado.reglas.find((regla) => regla.id === id)?.builtin ?? false };
  estado.reglas = [...estado.reglas.filter((regla) => regla.id !== nueva.id), nueva];
  return dato(nueva.id);
};

export const borrarRegla = (estado, yo, { p_rule: id }) => {
  const regla = estado.reglas.find((alguna) => alguna.id === id);
  if (!regla) return REGLA_INEXISTENTE;
  if (regla.builtin) return BASICA_FIJA;
  estado.reglas = estado.reglas.filter((alguna) => alguna !== regla);
  return BORRADO;
};

export const companeros = (estado) => dato(personas(estado).filter((persona) => [MARTA, PAULA].includes(persona) || persona.views.includes('issues')).map(({ id, name, groups = ORIGENES_DE_LAS_CUENTAS }) => ({ id, name, groups })));

const tomar = (estado, issue, yo, accion) => {
  apuntar(estado, issue, accion, yo, { de: quienLaTiene(estado, issue), a: yo.id });
  pasarA(estado, issue, yo.id);
};

export const cogerSiguiente = (estado, yo, { p_candidates: candidatas }) => {
  const libre = candidatas.find((issue) => !quienLaTiene(estado, issue)) ?? null;
  if (libre) tomar(estado, libre, yo, 'claimed');
  return dato(libre);
};

export const devolver = (estado, yo, { p_issue: issue }) => {
  if (quienLaTiene(estado, issue) !== yo.id) return NO_ES_TUYA;
  pasarA(estado, issue, null);
  apuntar(estado, issue, 'released', yo, { de: yo.id });
  return BORRADO;
};

export const quedarse = (estado, yo, { p_issue: issue }) => {
  tomar(estado, issue, yo, 'taken');
  return BORRADO;
};

export const traspasar = (estado, yo, { p_issue: issue, p_to: a, p_comment: motivo }) => {
  if (quienLaTiene(estado, issue) !== yo.id) return NO_ES_TUYA;
  pasarA(estado, issue, a);
  apuntar(estado, issue, 'transferred', yo, { de: yo.id, a, motivo });
  nuevaNota(estado, issue, yo, { kind: 'transfer', body: motivo, visibility: 'internal', tag: null });
  return BORRADO;
};

export const asignar = (estado, yo, { p_issue: issue, p_to: a }) => {
  apuntar(estado, issue, 'assigned', yo, { de: quienLaTiene(estado, issue), a });
  pasarA(estado, issue, a);
  return BORRADO;
};

export const movimientos = (estado, yo, { p_issue: issue }) => dato(estado.movimientos.filter((movimiento) => movimiento.issue_id === issue).map((movimiento, k) => ({ id: k + 1, action: movimiento.action, actor_name: nombreDe(estado, movimiento.actor), from_name: nombreDe(estado, movimiento.from), to_name: nombreDe(estado, movimiento.to), happened_at: movimiento.happened_at })));

export const misMovimientos = (estado, yo) => dato(estado.movimientos.map((movimiento) => ({ issue_id: movimiento.issue_id, action: desdeMi(movimiento, yo), happened_at: movimiento.happened_at })).filter(({ action }) => action));

export const misTraspasos = (estado, yo) => dato(estado.movimientos.filter((movimiento) => movimiento.action === 'transferred' && movimiento.to === yo.id && quienLaTiene(estado, movimiento.issue_id) === yo.id).map((movimiento) => ({ issue_id: movimiento.issue_id, from_name: nombreDe(estado, movimiento.from), happened_at: movimiento.happened_at, reason: movimiento.reason })));

export const notas = (estado, yo, { p_issue: issue }) => dato(estado.notas.filter((nota) => nota.issue_id === issue && (nota.visibility !== 'private' || nota.author_id === yo.id)));

export const anotar = (estado, yo, { p_issue: issue, p_body: texto, p_visibility: visibilidad, p_tag: etiqueta }) => dato(nuevaNota(estado, issue, yo, { kind: 'note', body: texto, visibility: visibilidad, tag: etiqueta }));

export const editarNota = (estado, yo, { p_note: id, p_body: texto }) => {
  const nota = estado.notas.find((alguna) => alguna.id === id && alguna.author_id === yo.id);
  if (!nota) return NOTA_AJENA;
  Object.assign(nota, { body: texto, edited_at: new Date().toISOString() });
  return BORRADO;
};

export const enlaces = (estado) => dato([...estado.enlaces, ...estado.anuladas.map((anulada) => ({ ...anulada, cut: true }))]);

const entregar = (estado, issue, a, yo, motivo) => {
  const de = quienLaTiene(estado, issue);
  if (de === a) return;
  pasarA(estado, issue, a);
  apuntar(estado, issue, de ? 'transferred' : 'assigned', yo, { de, a, motivo });
};

const enFamilia = (estado, ids) => estado.enlaces.some((enlace) => ids.includes(enlace.child_id) || ids.includes(enlace.parent_id));

export const vincular = (estado, yo, { p_issue: issue, p_parent: padre, p_recurrence: recurrencia, p_background: antecedentes }) => {
  if (quienLaTiene(estado, issue) !== yo.id) return NO_ES_TUYA;
  if (enFamilia(estado, [issue]) || estado.enlaces.some((enlace) => enlace.child_id === padre)) return YA_EN_UNA_FAMILIA;
  estado.enlaces.push({ parent_id: padre, child_id: issue });
  const quien = quienLaTiene(estado, padre) ?? yo.id;
  entregar(estado, padre, quien, yo, null);
  nuevaNota(estado, issue, yo, { kind: 'note', body: recurrencia, visibility: 'internal', tag: 'RECURRENCIA' });
  nuevaNota(estado, issue, yo, { kind: 'note', body: antecedentes, visibility: 'internal', tag: 'ANTECEDENTES' });
  entregar(estado, issue, quien, yo, `Recurrencia: pasa con su padre ${padre}.`);
  return dato(nombreDe(estado, quien));
};

export const agrupar = (estado, yo, { p_issue: issue, p_parent: padre, p_members: miembros, p_note: nota }) => {
  if (quienLaTiene(estado, issue) !== yo.id) return NO_ES_TUYA;
  if (enFamilia(estado, miembros)) return YA_EN_UNA_FAMILIA;
  estado.enlaces.push(...miembros.filter((miembro) => miembro !== padre).map((miembro) => ({ parent_id: padre, child_id: miembro })));
  miembros.forEach((miembro) => nuevaNota(estado, miembro, yo, { kind: 'note', body: nota, visibility: 'internal', tag: 'RECURRENCIA' }));
  miembros.forEach((miembro) => entregar(estado, miembro, yo.id, yo, `Recurrencia: grupo de ${padre}.`));
  return dato(yo.name);
};

export const anadirAlGrupo = (estado, yo, { p_issue: issue, p_parent: padre, p_members: miembros, p_recurrence: recurrencia, p_background: antecedentesDelGrupo }) => {
  if (quienLaTiene(estado, issue) !== yo.id) return NO_ES_TUYA;
  if (enFamilia(estado, miembros)) return YA_EN_UNA_FAMILIA;
  estado.enlaces.push(...miembros.map((miembro) => ({ parent_id: padre, child_id: miembro })));
  const quien = quienLaTiene(estado, padre) ?? yo.id;
  entregar(estado, padre, quien, yo, null);
  miembros.forEach((miembro) => {
    nuevaNota(estado, miembro, yo, { kind: 'note', body: recurrencia, visibility: 'internal', tag: 'RECURRENCIA' });
    nuevaNota(estado, miembro, yo, { kind: 'note', body: antecedentesDelGrupo, visibility: 'internal', tag: 'ANTECEDENTES' });
    entregar(estado, miembro, quien, yo, `Recurrencia: pasa con su padre ${padre}.`);
  });
  return dato(nombreDe(estado, quien));
};

export const antecedentes = (estado) => dato(estado.antecedentes);

export const anotarAntecedentes = (estado, yo, { p_issue: issue, p_owner: duena, p_members: miembros, p_body: texto, p_backgrounds: marcadas }) => {
  if (quienLaTiene(estado, issue) !== yo.id) return NO_ES_TUYA;
  miembros.forEach((miembro) => nuevaNota(estado, miembro, yo, { kind: 'note', body: texto, visibility: 'internal', tag: 'ANTECEDENTES' }));
  const nuevas = marcadas.filter((marcada) => !estado.antecedentes.some((guardado) => guardado.owner_id === duena && guardado.background_id === marcada));
  estado.antecedentes.push(...nuevas.map((marcada) => ({ owner_id: duena, background_id: marcada })));
  return BORRADO;
};

export const quitarAntecedente = (estado, yo, { p_issue: issue, p_owner: duena, p_background: antecedente }) => {
  if (quienLaTiene(estado, issue) !== yo.id) return NO_ES_TUYA;
  const guardado = estado.antecedentes.find((alguno) => alguno.owner_id === duena && alguno.background_id === antecedente);
  if (!guardado) return ANTECEDENTE_INEXISTENTE;
  estado.antecedentes = estado.antecedentes.filter((alguno) => alguno !== guardado);
  nuevaNota(estado, duena, yo, { kind: 'note', body: `Corrección: ${antecedente} ya no es antecedente; se quita la relación.`, visibility: 'internal', tag: 'ACT' });
  return BORRADO;
};

export const anular = (estado, yo, { p_issue: issue, p_parent: padre, p_child: hija }) => {
  if (quienLaTiene(estado, issue) !== yo.id) return NO_ES_TUYA;
  if (![padre, hija].includes(issue) || estado.anuladas.some((anulada) => anulada.parent_id === padre && anulada.child_id === hija)) return RELACION_INEXISTENTE;
  estado.anuladas.push({ parent_id: padre, child_id: hija });
  nuevaNota(estado, hija, yo, { kind: 'note', body: `Corrección: ya no es hija de ${padre}; se quita la relación de recurrencia.`, visibility: 'internal', tag: 'ACT' });
  nuevaNota(estado, padre, yo, { kind: 'note', body: `Corrección: ${hija} ya no es su hija; se quita la relación de recurrencia.`, visibility: 'internal', tag: 'ACT' });
  return BORRADO;
};

export const desenlazar = (estado, yo, { p_issue: issue, p_child: hija }) => {
  if (quienLaTiene(estado, issue) !== yo.id) return NO_ES_TUYA;
  const enlace = estado.enlaces.find((alguno) => alguno.child_id === hija && [alguno.child_id, alguno.parent_id].includes(issue));
  if (!enlace) return RELACION_INEXISTENTE;
  estado.enlaces = estado.enlaces.filter((alguno) => alguno !== enlace);
  nuevaNota(estado, hija, yo, { kind: 'note', body: `Corrección: ya no es hija de ${enlace.parent_id}; se quita la relación de recurrencia.`, visibility: 'internal', tag: 'ACT' });
  nuevaNota(estado, enlace.parent_id, yo, { kind: 'note', body: `Corrección: ${hija} ya no es su hija; se quita la relación de recurrencia.`, visibility: 'internal', tag: 'ACT' });
  return BORRADO;
};
