export const esMia = (issue, mesa) => Boolean(issue.claimedBy && mesa?.desk.some((d) => d.id === issue.id && d.claimed));
