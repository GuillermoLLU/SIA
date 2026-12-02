const ayudantes = { fichero: '../ayudantes-bridge.js', pruebas: ['./ayudantes-bridge.test.js'] };
const sesiones = { fichero: '../sessions.js', pruebas: ['./sessions.test.js'] };

export const MUTANTES = [
  { ...ayudantes, busca: 'Object(JSON.parse(raw.toString()))', cambia: 'JSON.parse(raw.toString())' },
  { ...ayudantes, busca: 'return {};', cambia: "return { type: 'kill' };" },
  { ...ayudantes, busca: 'return {};', cambia: 'return null;' },
  { ...ayudantes, busca: 'err.sinSesion', cambia: '!err.sinSesion' },
  { ...ayudantes, busca: 'err.sinSesion', cambia: "'sinSesion' in err" },
  { ...ayudantes, busca: "auth: 'copilot'", cambia: 'auth: null' },
  { ...ayudantes, busca: '${err.message}', cambia: '' },
  { ...ayudantes, busca: ": { type: 'error'", cambia: ": { type: 'otro'" },
  { ...ayudantes, busca: "? { type: 'error'", cambia: "? { type: 'otro'" },
  { ...sesiones, busca: "typeof prompt === 'string' && prompt.trim() ? prompt.trim() : null", cambia: "typeof prompt === 'string' ? prompt.trim() : null" },
  { ...sesiones, busca: "typeof prompt === 'string' && prompt.trim() ? prompt.trim() : null", cambia: "prompt?.trim?.() ? prompt : null" },
  { ...sesiones, busca: "typeof prompt === 'string' && prompt.trim() ? prompt.trim() : null", cambia: "typeof prompt === 'string' && prompt.trim() ? prompt.trim() : undefined" },
  { ...sesiones, busca: "typeof prompt === 'string' && prompt.trim() ? prompt.trim() : null", cambia: "prompt && String(prompt).trim() ? String(prompt).trim() : null" },
];
