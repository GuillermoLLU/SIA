const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./seguir-el-turno.test.js'] };
const seguir = { fichero: '../seguir-el-turno.js', pruebas: ['./seguir-el-turno.test.js'] };

export const MUTANTES = [
  { ...ayudantes, busca: 'DE_COPILOT.test(type) && ', cambia: '' },
  { ...ayudantes, busca: 'agentId || data.parentToolCallId', cambia: 'agentId && data.parentToolCallId' },
  { ...ayudantes, busca: 'chat.enTurno = true', cambia: 'chat.enTurno = false' },
  { ...ayudantes, busca: 'modelDisplayName || model', cambia: 'model' },
  { ...ayudantes, busca: '!via || ', cambia: '' },
  { ...ayudantes, busca: ' || via === chat.via', cambia: '' },
  { ...ayudantes, busca: '  if (!newModel) return;\n', cambia: '' },
  { ...ayudantes, busca: 'newModel !== chat.modelo', cambia: 'true' },
  { ...ayudantes, busca: 'reasoningEffort !== undefined && ', cambia: '' },
  { ...ayudantes, busca: ' && reasoningEffort !== null', cambia: '' },
  { ...ayudantes, busca: 'reasoningEffort || null', cambia: 'reasoningEffort' },
  { ...ayudantes, busca: 'fallido: true', cambia: 'fallido: false' },
  { ...ayudantes, busca: 'message || SIN_MOTIVO', cambia: 'message' },
  { ...ayudantes, busca: 'String(message || SIN_MOTIVO)', cambia: 'message || SIN_MOTIVO' },
  { ...ayudantes, busca: 'if (!fallido) ', cambia: '' },
  { ...ayudantes, busca: '{ enTurno: false, fallido: false }', cambia: '{ enTurno: false }' },
  { ...seguir, busca: ' && !deSubagente(evento)', cambia: '' },
  { ...seguir, busca: 'evento && ', cambia: '' },
];
