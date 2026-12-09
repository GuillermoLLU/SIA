export const datosDeJira = (url, token) => ({ baseUrl: url.trim().replace(/\/+$/, ''), token: token.trim() });

export const camposDeJira = (configuracion) => ({ url: configuracion.jira?.baseUrl || '', token: configuracion.jira?.token || '' });
