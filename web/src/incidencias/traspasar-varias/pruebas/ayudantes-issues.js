export const issue = (id, status, sisu, claimed = true) => ({ id, status, sisu, claimed, priority: 'HIGH', center: `Tienda ${id}`, text: `Texto de ${id}` });
