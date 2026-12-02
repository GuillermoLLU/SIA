export const EMAIL_MAXIMO = `${'a'.repeat(310)}@empresa.c`;
export const MALOS = [
  ['null', 'Escribe email y contraseña.'],
  [{}, 'Escribe email y contraseña.'],
  [{ email: ' ', password: '  ' }, 'Escribe email y contraseña.'],
  [{ email: '', password: 'x' }, 'Escribe el email.'],
  [{ email: '   ', password: 'x' }, 'Escribe el email.'],
  [{ email: 42, password: 'x' }, 'Escribe el email.'],
  [{ email: 'a@b', password: '' }, 'Escribe la contraseña.'],
  [{ email: 'a@b', password: '   ' }, 'Escribe la contraseña.'],
  [{ email: 'a@b', password: ['x'] }, 'Escribe la contraseña.'],
  [{ email: 'sin-arroba', password: 'x' }, 'Escribe un email válido.'],
  [{ email: 'a@b@c', password: 'x' }, 'Escribe un email válido.'],
  [{ email: 'a b@c', password: 'x' }, 'Escribe un email válido.'],
  [{ email: `${'a'.repeat(311)}@empresa.c`, password: 'x' }, 'Escribe un email válido.'],
  [{ email: 'a@b', password: 'x'.repeat(1025) }, 'La contraseña admite como mucho 1024 caracteres.'],
  [{ email: 'a@b', password: 'x', remember: 'sí' }, '«Mantener la sesión» tiene que ser sí o no.'],
  [{ email: 'a@b', password: 'x', remember: 1 }, '«Mantener la sesión» tiene que ser sí o no.'],
];
