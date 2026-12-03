// El catálogo de destinos de Escalar (#185, revisado a 01/12/2026): los equipos que abren un Jira, N3 en
// el proyecto de cada equipo y N2 en ITSMECOM, más los destinos sin Jira que había en el catálogo de
// prueba (por Remedy o por correo; quitarlos o no es la decisión pendiente 5 de la #172). El catálogo
// se mantiene en la #185: cualquier cambio de proyecto o módulo de un destino se refleja aquí.

// group: la caja en la que sale en «A quién» (sin él, «Otros canales») · level: N2 o N3 · via: por dónde
// se escala · opens: lo que abre (jira, remedy o none) · project: el proyecto de Jira · module y
// description: qué cubre (la ayuda de cada destino). PLOUTBND y SGARFIDIN son dos destinos cada uno,
// en el mismo proyecto.
const n3 = (group, id, project, module, description) => ({ id, name: `${project} · ${module}`, group, level: 'N3', via: 'SIGLO', opens: 'jira', project, module, description });
const n2 = (id, name, module, description) => ({ id, name, group: 'N2', level: 'N2', via: 'IOP', opens: 'jira', project: 'ITSMECOM', module, description });

export const DESTINATIONS = [
  // N3 SGA
  n3('N3 SGA', 'sgaewmsap', 'SGAEWMSAP', 'EWMS', 'Módulo central de SGA'),
  n3('N3 SGA', 'sgamsrap', 'SGAMSRAP', 'MSR', 'Gestión de stock de SGA'),
  n3('N3 SGA', 'sgamssap', 'SGAMSSAP', 'MSS', 'Reparto a tienda'),
  n3('N3 SGA', 'wospac', 'WOSPAC', 'EPAC', 'Empaquetado de SGA'),
  n3('N3 SGA', 'wosinbrcp', 'WOSINBRCP', 'RCP', 'Entradas de SGA'),
  n3('N3 SGA', 'ploutbnd-car', 'PLOUTBND', 'CAR', 'Incidencias de CAR'),
  n3('N3 SGA', 'ploutbnd-gls', 'PLOUTBND', 'GLS', 'Incidencias de GLS'),
  n3('N3 SGA', 'techmobile', 'TECHMOBILE', 'RFID Wh', 'RFID Warehouse'),
  // N3 Ambas
  n3('N3 Ambas', 'wosshpeshp', 'WOSSHPESHP', 'ESHP', 'Expediciones ecommerce'),
  n3('N3 Ambas', 'sgarfidin-inbound', 'SGARFIDIN', 'RFID túnel Inbound', 'Configuración de RFID: túnel Inbound'),
  n3('N3 Ambas', 'sgarfidin-car', 'SGARFIDIN', 'RFID túnel CAR', 'Configuración de RFID: túnel CAR'),
  n3('N3 Ambas', 'fleetmngr', 'FLEETMNGR', 'Fleet Manager', 'Controla los AGV internos'),
  n3('N3 Ambas', 'techottimms', 'TECHOTTIMMS', 'IMMS', 'Gestión y monitorización de inventario'),
  n3('N3 Ambas', 'era', 'ERA', 'E-commerce online returns', 'Devoluciones legacy'),
  // N3 SISU
  n3('N3 SISU', 'sisuinbnd', 'SISUINBND', 'SISU Inbound', 'Entradas de SISU'),
  n3('N3 SISU', 'sisupac', 'SISUPAC', 'SISU Packing', 'Empaquetado de SISU y de SISU Repairs'),
  n3('N3 SISU', 'sisuorderm', 'SISUORDERM', 'SISU Order Management', 'Gestión de pedidos de centros fullsisu'),
  n3('N3 SISU', 'sisuordt', 'SISUORDT', 'SISU Order Tracking', 'Buscador de pedidos de centros fullsisu'),
  n3('N3 SISU', 'sisusort', 'SISUSORT', 'SISU Sorting', 'Clasificación de pedidos SISU'),
  n3('N3 SISU', 'sisuarch', 'SISUARCH', 'SISU Arquitectura', 'Arquitectura y dispositivos de SISU'),
  n3('N3 SISU', 'sisupick', 'SISUPICK', 'SISU Picking', 'Picado de SISU'),
  n3('N3 SISU', 'sisustock', 'SISUSTOCK', 'SISU Stock Core', 'Mapas de stock de fullsisu y funciones core'),
  n3('N3 SISU', 'sisustockg', 'SISUSTOCKG', 'SISU Stock Gestión', 'Incidencias y auditorías de stock fullsisu'),
  n3('N3 SISU', 'sisuvmngr', 'SISUVMNGR', 'SISU Virtual Manager', 'Gestión lógica y virtual del stock: housekeeping, automatic IC, SISU Count'),
  n3('N3 SISU', 'sisubckstk', 'SISUBCKSTK', 'SISU Backstock', 'Devoluciones de SISU'),
  n3('N3 SISU', 'sisuperfor', 'SISUPERFOR', 'SISU Performance', 'Informes de rendimiento de SISU'),
  n3('N3 SISU', 'ioplplat', 'IOPLPLAT', 'SISU Plataforma/Contenedores', 'Gestión de bultos y contenedores en SISU'),
  // N2, en ITSMECOM (EcomFFM Data es N3, pero se escala como los N2)
  n2('stock', 'N2 Stock Solutions', 'Stock Solutions', 'Soluciones de stock de pedidos no IOP'),
  n2('aftersales', 'N2 EcomAftersales Orders & Returns', 'Aftersales', 'Gestión de pedidos de centros no Full SISU'),
  n2('courier', 'N2 Courier Support', 'TEC', 'Etiquetas y rutas de transporte'),
  n2('commitment', 'N2 Commitment', 'Commitment', 'Compromisos de mercados'),
  n2('delivery', 'N2 Delivery Transport', 'Delivery', 'Distribución de pedidos'),
  n2('experiencias', 'N2 Experiencias', 'Experiencias', 'Mensajes regalo'),
  n2('ffmdata', 'N3 EcomFFM Data', 'Data', 'Datos de informes PBI'),
  n2('returns', 'N2 Soporte Returns', 'Devoluciones', 'Backend de devoluciones'),
  // Sin catálogo en la #185
  { id: 'changemgt', name: 'CHANGEMGT · N3', level: 'N3', via: 'MoninBot', opens: 'jira', project: 'CHANGEMGT' },
  { id: 'maestros', name: 'Maestros · N2', level: 'N2', via: 'IOP', opens: 'remedy' },
  { id: 'teleco', name: 'Teleco · N2', level: 'N2', via: 'SIGLO', opens: 'remedy' },
  { id: 'as400', name: 'AS400 · N2', level: 'N2', via: 'Correo', opens: 'remedy' },
  { id: 'operaciones', name: 'Operaciones/Implantaciones · N2', level: 'N2', via: 'Correo', opens: 'none' },
];
