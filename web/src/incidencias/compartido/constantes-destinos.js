// El catálogo de destinos de los escalados (de prueba, hasta leerlo de SIGLO): a quién se escala, su nivel (N2, N3), por
// dónde, qué abre y, si es de Jira, su proyecto. Lo usan Escalar y vincularla al escalado de su grupo (por el proyecto de
// su clave se sabe su nivel)
export const DESTINOS = [
  { id: 'sisupac', name: 'SISUPAC · N3 SISU', level: 'N3', via: 'SIGLO', opens: 'jira', project: 'SISUPAC' },
  { id: 'sisustock', name: 'SISUSTOCK · N3 SISU', level: 'N3', via: 'SIGLO', opens: 'jira', project: 'SISUSTOCK' },
  { id: 'sgaewmsap', name: 'SGAEWMSAP · N3 SGA', level: 'N3', via: 'SIGLO', opens: 'jira', project: 'SGAEWMSAP' },
  { id: 'wospac', name: 'WOSPAC · N3 SGA', level: 'N3', via: 'SIGLO', opens: 'jira', project: 'WOSPAC' },
  { id: 'era', name: 'ERA · N3', level: 'N3', via: 'SIGLO', opens: 'jira', project: 'ERA' },
  { id: 'changemgt', name: 'CHANGEMGT · N3', level: 'N3', via: 'MoninBot', opens: 'jira', project: 'CHANGEMGT' },
  { id: 'courier', name: 'N2 Courier Support', level: 'N2', via: 'IOP', opens: 'jira', project: 'ITSMECOM' },
  { id: 'returns', name: 'N2 Soporte Returns', level: 'N2', via: 'IOP', opens: 'jira', project: 'ITSMECOM' },
  { id: 'stock', name: 'N2 Stock Solutions', level: 'N2', via: 'IOP', opens: 'jira', project: 'ITSMECOM' },
  { id: 'maestros', name: 'Maestros · N2', level: 'N2', via: 'IOP', opens: 'remedy' },
  { id: 'teleco', name: 'Teleco · N2', level: 'N2', via: 'SIGLO', opens: 'remedy' },
  { id: 'as400', name: 'AS400 · N2', level: 'N2', via: 'Correo', opens: 'remedy' },
  { id: 'operaciones', name: 'Operaciones/Implantaciones · N2', level: 'N2', via: 'Correo', opens: 'none' },
];
