// El nivel del equipo de un escalado que ya existe, por el proyecto de su clave (SISUPAC-9211 → el destino SISUPAC); '' si no
// es de ningún destino del catálogo
export const nivelDelTicket = (clave, destinos) => destinos.find((d) => String(clave ?? '').toUpperCase().startsWith(`${d.project}-`))?.level || '';
