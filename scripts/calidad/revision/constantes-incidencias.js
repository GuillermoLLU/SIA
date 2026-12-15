import { agrupar, anotar, asignar, borrarRegla, cogerSiguiente, cogidas, companeros, desenlazar, devolver, editarNota, enlaces, guardarRegla, misMovimientos, misTraspasos, movimientos, notas, quedarse, reglas, traspasar, vincular } from './ayudantes-manejadores.js';

export const MANEJADORES = {
  platform_issue_claims: cogidas,
  platform_list_rules: reglas,
  platform_save_rule: guardarRegla,
  platform_delete_rule: borrarRegla,
  platform_issue_teammates: companeros,
  platform_claim_next_issue: cogerSiguiente,
  platform_release_issue: devolver,
  platform_take_issue: quedarse,
  platform_transfer_issue: traspasar,
  platform_assign_issue: asignar,
  platform_issue_events: movimientos,
  platform_my_issue_events: misMovimientos,
  platform_my_transfers: misTraspasos,
  platform_issue_notes: notas,
  platform_add_issue_note: anotar,
  platform_edit_issue_note: editarNota,
  platform_issue_links: enlaces,
  platform_join_recurrence: vincular,
  platform_create_recurrence_group: agrupar,
  platform_unlink_issues: desenlazar,
};
