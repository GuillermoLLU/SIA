// Lo escrito → lo que se guarda: la URL de la API sin espacios ni barras finales, el usuario sin espacios y la contraseña
// tal cual
export const datosDeRemedy = (url, usuario, contrasena) => ({ baseUrl: url.trim().replace(/\/+$/, ''), user: usuario.trim(), password: contrasena });

// lo guardado → los campos; sin Remedy, vacíos
export const camposDeRemedy = (configuracion) => ({ url: configuracion.remedy?.baseUrl || '', usuario: configuracion.remedy?.user || '', contrasena: configuracion.remedy?.password || '' });
