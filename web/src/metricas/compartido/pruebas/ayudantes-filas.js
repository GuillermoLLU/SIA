export const comoTexto = (filas) => filas.map(([nombre, cumple, filtro]) => `${nombre}:${[0, 1, 2, 3, 4].filter(cumple).join(',')}:${filtro}`);

export const lineasComoTexto = (lineas) => lineas.map((x) => `${x.label}:${[0, 1, 2, 3, 4].filter(x.test).join(',')}:${x.f}`);
