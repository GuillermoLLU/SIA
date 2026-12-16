import { anotar, asignar, borrarRegla, cerrar, cierre, cogerSiguiente, cogidas, companeros, devolver, editarNota, guardarRegla, misMovimientos, misTraspasos, movimientos, notas, quedarse, reglas, traspasar } from './ayudantes-manejadores.js';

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
  platform_issue_closing: cierre,
  platform_close_issue: cerrar,
};
