// Abrir o reenganchar un chat: el del Chat exige su vista; el de una issue, la de Issues.
export const canChat = (user, { issue = false } = {}) => can(user, issue ? 'issues' : 'chat');

export const can = (user, view) => Array.isArray(user?.views) && user.views.includes(view);
