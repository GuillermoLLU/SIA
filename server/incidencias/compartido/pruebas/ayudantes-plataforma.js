import fs from 'node:fs';
import path from 'node:path';
import { LLAMADAS, NOTA_NUEVA, REGLA_NUEVA, VACIA } from './constantes.js';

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
    platform_link_issues: ({ p_parent, p_child }) => {
      estado.enlaces = [...estado.enlaces, { parent_id: p_parent, child_id: p_child }];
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
