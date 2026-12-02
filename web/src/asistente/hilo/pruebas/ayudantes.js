export const herramienta = (id) => ({ kind: 'tool', id, name: 'Read', summary: `Leyó ${id}`, detail: '{}' });

export const acabo = (id, text, error = false) => ({ kind: 'result', id, text, error });

export const urlDe = (nombre) => `/api/uploads/${nombre}?"`;

export const planDe = ({ plan }) => `<i>${plan}</i>`;
