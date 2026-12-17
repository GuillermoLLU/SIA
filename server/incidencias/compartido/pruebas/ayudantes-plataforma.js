import fs from 'node:fs';
import path from 'node:path';
import { LLAMADAS, NOTA_NUEVA, QUIEN_RECIBE, REGLA_NUEVA, VACIA } from './constantes.js';

const respuestasDe = (datos) => {
  const estado = { ...VACIA, ...datos };
  return {
    platform_issue_claims: () => estado.cogidas,
    platform_my_transfers: () => estado.traspasos,
    platform_my_issue_events: () => estado.misMovimientos,
    platform_issue_events: ({ p_issue }) => estado.movimientos.filter((movimiento) => movimiento.issue_id === p_issue),
    platform_issue_notes: ({ p_issue }) => estado.notas.filter((nota) => nota.issue_id === p_issue),
    platform_issue_teammates: () => estado.companeros,
    platform_claim_next_issue: ({ p_candidates }) => p_candidates[0] ?? null,
    platform_release_issue: () => null,
    platform_take_issue: () => null,
    platform_transfer_issue: () => null,
    platform_assign_issue: () => null,
    platform_add_issue_note: () => NOTA_NUEVA,
    platform_edit_issue_note: () => null,
    platform_save_rule: ({ p_rule }) => p_rule ?? REGLA_NUEVA,
    platform_delete_rule: () => null,
    platform_issue_links: () => estado.enlaces,
    platform_join_recurrence: ({ p_issue, p_parent }) => {
      estado.enlaces = [...estado.enlaces, { parent_id: p_parent, child_id: p_issue }];
      return QUIEN_RECIBE;
    },
    platform_create_recurrence_group: ({ p_parent, p_members }) => {
      estado.enlaces = [...estado.enlaces, ...p_members.filter((miembro) => miembro !== p_parent).map((miembro) => ({ parent_id: p_parent, child_id: miembro }))];
      return QUIEN_RECIBE;
    },
    platform_add_to_group: ({ p_parent, p_members }) => {
      estado.enlaces = [...estado.enlaces, ...p_members.map((miembro) => ({ parent_id: p_parent, child_id: miembro }))];
      return QUIEN_RECIBE;
    },
    platform_issue_backgrounds: () => estado.antecedentes,
    platform_record_background: ({ p_owner, p_backgrounds }) => {
      estado.antecedentes = [...estado.antecedentes, ...p_backgrounds.map((antecedente) => ({ owner_id: p_owner, background_id: antecedente }))];
      return null;
    },
    platform_remove_background: ({ p_owner, p_background }) => {
      estado.antecedentes = estado.antecedentes.filter((guardado) => guardado.owner_id !== p_owner || guardado.background_id !== p_background);
      return null;
    },
    platform_cut_remedy_link: ({ p_parent, p_child }) => {
      estado.enlaces = [...estado.enlaces, { parent_id: p_parent, child_id: p_child, cut: true }];
      return null;
    },
    platform_unlink_issues: ({ p_child }) => {
      estado.enlaces = estado.enlaces.filter((enlace) => enlace.child_id !== p_child);
      return null;
    },
  };
};

const apuntar = (funcion, argumentos) => {
  const fichero = path.join(process.env.HOME, LLAMADAS);
  const hechas = fs.existsSync(fichero) ? JSON.parse(fs.readFileSync(fichero, 'utf8')) : [];
  fs.writeFileSync(fichero, JSON.stringify([...hechas, { funcion, argumentos }]));
};

export const interceptarIncidencias = (base, datos) => {
  for (const [funcion, responder] of Object.entries(respuestasDe(datos))) {
    base.intercept({ path: `/rest/v1/rpc/${funcion}`, method: 'POST' }).reply((opciones) => {
      const argumentos = JSON.parse(opciones.body);
      apuntar(funcion, argumentos);
      return { statusCode: 200, data: JSON.stringify(responder(argumentos)) };
    }).persist();
  }
};
