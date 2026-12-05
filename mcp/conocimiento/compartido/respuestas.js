export const texto = (contenido) => ({ content: [{ type: 'text', text: contenido }] });

export const fallo = (motivo) => ({ ...texto(motivo), isError: true });

export const datos = (valor) => texto(JSON.stringify(valor, null, 2));
