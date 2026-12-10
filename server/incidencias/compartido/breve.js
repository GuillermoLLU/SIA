export const breve = ({ id, center, text, priority, status, reason, prio, sisu, reported, modified, resolved, claimed, transferred }) =>
  ({ id, center, text, priority, status, reason, prio, sisu, reported, modified, resolved, ...(claimed !== undefined && { claimed }), ...(transferred && { transferred }) });
