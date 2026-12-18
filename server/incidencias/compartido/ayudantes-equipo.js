export const alMinutoLocal = (instante) => new Date(instante).toLocaleString('sv-SE').slice(0, 16);

export const delEquipo = (fila) => ({ at: alMinutoLocal(fila.created_at), who: fila.author_name ?? '', text: `[${fila.tag}] ${fila.body}` });
