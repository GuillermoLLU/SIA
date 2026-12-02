const reglas = { fichero: '../ayudantes-reglas.js', pruebas: ['./reglas.test.js'] };

export const MUTANTES = [
  { ...reglas, busca: 'if (cuenta.loggedIn) return', cambia: 'if (cuenta.ok) return' },
  { ...reglas, busca: 'if (cuenta.ok) return', cambia: 'if (!cuenta.ok) return' },
  { ...reglas, busca: "cuenta.login || 'Sesión iniciada'", cambia: "cuenta.login ?? 'Sesión iniciada'" },
  { ...reglas, busca: 'cuenta.via && `por ${cuenta.via}`', cambia: '`por ${cuenta.via}`' },
  { ...reglas, busca: '.filter(Boolean)', cambia: '' },
  { ...reglas, busca: 'resetsAt > ahora', cambia: 'resetsAt >= ahora' },
  { ...reglas, busca: 'resetsAt > ahora', cambia: 'resetsAt' },
  { ...reglas, busca: '${cuando}`', cambia: '`' },
];
