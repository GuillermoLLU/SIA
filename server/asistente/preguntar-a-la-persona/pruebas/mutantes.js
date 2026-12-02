const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./preguntar-a-la-persona.test.js'] };
const unir = { fichero: '../ayudantes-preguntar.js', pruebas: ['./preguntar-a-la-persona.test.js'] };
const preguntar = { fichero: '../preguntar-a-la-persona.js', pruebas: ['./preguntar-a-la-persona.test.js'] };

export const MUTANTES = [
  { ...ayudantes, busca: 'Array.isArray(choices) ? choices : []', cambia: 'choices ?? []' },
  { ...ayudantes, busca: 'label: String(opcion)', cambia: 'label: opcion' },
  { ...ayudantes, busca: "String(datos.question ?? '')", cambia: "String(datos.question || '')" },
  { ...ayudantes, busca: 'datos.allowFreeform !== false', cambia: 'datos.allowFreeform' },
  { ...ayudantes, busca: "String(planContent || summary || '')", cambia: "String(planContent ?? summary ?? '')" },
  { ...ayudantes, busca: 'datos.recommendedAction || null', cambia: 'datos.recommendedAction' },
  { ...ayudantes, busca: 'opcionesDe(datos).length ? ', cambia: 'true ? ' },
  { ...unir, busca: 'chat.preguntas.set(aviso.requestId, aviso);', cambia: '' },
  { ...unir, busca: 'evento.toolCallId || ', cambia: 'evento.toolCallId ?? ' },
  { ...unir, busca: 'if (!evento.toolCallId) ', cambia: '' },
  { ...unir, busca: '!partes.peticion || ', cambia: '' },
  { ...unir, busca: ' || !partes.evento', cambia: '' },
  { ...unir, busca: '  chat.aMedias.delete(requestId);\n', cambia: '' },
  { ...unir, busca: '...chat.aMedias.get(requestId), ', cambia: '' },
  { ...unir, busca: 'requestId || `r${peticion.id}`', cambia: 'requestId ?? `r${peticion.id}`' },
  { ...unir, busca: '!requestId && ', cambia: '' },
  { ...preguntar, busca: "evento?.type === 'user_input.requested'", cambia: 'evento' },
  { ...preguntar, busca: "return ['userInput.request', 'exitPlanMode.request'].includes(mensaje.method)", cambia: 'return true' },
];
