export const escaladoDe = (id, mesa, issue) => mesa.escalations.items.find((e) => e.id === id) || { ...issue, owner: issue.claimedBy?.name || issue.assignee || '' };

export const deLaMesa = (id, mesa) => mesa.desk.find((i) => i.id === id);
