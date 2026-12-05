export const movimiento = (id, accion, cuando) => ({ issue_id: id, action: accion, happened_at: new Date(cuando).toISOString() });

export const plataformaDeLaMesa = (respuestas = {}) => ({ platform_issue_claims: [], platform_list_rules: [], platform_my_transfers: [], platform_my_issue_events: [], ...respuestas });
