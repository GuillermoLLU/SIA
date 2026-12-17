const reglas = { fichero: '../reglas.js', pruebas: ['./reglas.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./reglas.test.js'] };
const tramas = { fichero: '../tramas.js', pruebas: ['./tramas.test.js'] };
const lectura = { fichero: '../ayudantes-tramas.js', pruebas: ['./tramas.test.js'] };
const peticiones = { fichero: '../peticiones.js', pruebas: ['./peticiones.test.js'] };

export const MUTANTES = [
  { ...reglas, busca: 'cuenta?.isAuthenticated', cambia: 'cuenta?.login' },
  { ...reglas, busca: 'cuenta.login || null', cambia: 'cuenta.login' },
  { ...reglas, busca: 'VIAS.get(cuenta.authType) ?? null', cambia: 'VIAS.get(cuenta.authType)' },
  { ...ayudantes, busca: '!cupo.isUnlimitedEntitlement && ', cambia: '' },
  { ...ayudantes, busca: 'cupo.entitlementRequests > 0', cambia: 'cupo.entitlementRequests > 1' },
  { ...ayudantes, busca: 'Math.round(valor)', cambia: 'valor' },
  { ...ayudantes, busca: 'Math.round(valor)', cambia: 'Math.ceil(valor)' },
  { ...ayudantes, busca: 'Number(cupo.remainingPercentage) || 0', cambia: 'cupo.remainingPercentage || 0' },
  { ...ayudantes, busca: 'Number(cupo.entitlementRequests)', cambia: 'cupo.entitlementRequests' },
  { ...ayudantes, busca: 'Math.max(0, ', cambia: 'Math.max(-100, ' },
  { ...ayudantes, busca: 'Math.min(100, ', cambia: 'Math.min(200, ' },
  { ...ayudantes, busca: '100 - (Number', cambia: '(Number' },
  { ...ayudantes, busca: 'Number(cupo.usedRequests) || 0', cambia: 'cupo.usedRequests' },
  { ...ayudantes, busca: 'renovacion > ahora', cambia: 'renovacion >= ahora' },
  { ...ayudantes, busca: 'cupos?.quotaSnapshots?.premium_interactions, cupos?.quotaSnapshots?.chat', cambia: 'cupos?.quotaSnapshots?.chat, cupos?.quotaSnapshots?.premium_interactions' },
  { ...tramas, busca: '${cuerpo.length}', cambia: '${JSON.stringify(mensaje).length}' },
  { ...tramas, busca: 'leido = resto;', cambia: '' },
  { ...tramas, busca: 'Buffer.alloc(0)', cambia: 'Buffer.alloc(1)' },
  { ...lectura, busca: '.filter(Boolean)', cambia: '' },
  { ...lectura, busca: 'tramasDe(primera.resto)', cambia: 'tramasDe(leido)' },
  { ...lectura, busca: 'if (fin < 0) return null;', cambia: 'if (fin <= 0) return null;' },
  { ...lectura, busca: 'leido.length < hasta', cambia: 'leido.length <= hasta' },
  { ...lectura, busca: '  if (!cabecera) return { mensaje: null, resto: leido.subarray(desde) };\n', cambia: '' },
  { ...peticiones, busca: 'fin ??= error', cambia: 'fin = error' },
  { ...peticiones, busca: '    if (method) return;\n', cambia: '' },
  { ...peticiones, busca: 'error.message || SIN_MOTIVO', cambia: 'error.message' },
  { ...peticiones, busca: '    if (fin) peticion.reject(fin);\n    else ', cambia: '    ' },
  { ...peticiones, busca: 'ultima += 1;', cambia: 'ultima = 1;' },
];
