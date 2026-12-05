export const aLaBase = (respuestas = {}) => ({ platform_issue_claims: [], platform_list_rules: [], platform_claim_next_issue: ({ p_candidates }) => p_candidates[0], ...respuestas });
