// El catálogo de destinos de Escalar (#185, revisado a 01/12/2026): los equipos que abren un Jira, N3 en
// el proyecto de cada equipo y N2 en ITSMECOM, más los destinos sin Jira que había en el catálogo de
// prueba (por Remedy o por correo; quitarlos o no es la decisión pendiente 5 de la #172). El catálogo
// se mantiene en la #185: cualquier cambio de proyecto o módulo de un destino se refleja aquí.

// group: la caja en la que sale en «A quién» (sin él, «Otros canales») · level: N2 o N3 · via: por dónde
// se escala · opens: lo que abre (jira, remedy o none) · project: el proyecto de Jira · module y
// description: qué cubre (la ayuda de cada destino). PLOUTBND y SGARFIDIN son dos destinos cada uno,
// en el mismo proyecto.
// devs: el equipo de desarrollo (#185), los correos con los que se crea el grupo de la llamada a N3.
const n3 = (group, id, project, module, description, devs = '') => ({ id, name: project === module ? project : `${project} · ${module}`, group, level: 'N3', via: 'SIGLO', opens: 'jira', project, module, description,
  devs: devs.split(',').map((s) => s.trim()).filter(Boolean) });
// team: el «Equipo Asignado» del Jira (customfield_18260), que en ITSMECOM dice de qué equipo es cada ticket.
const n2 = (id, name, module, description, team) => ({ id, name, group: 'N2', level: 'N2', via: 'IOP', opens: 'jira', project: 'ITSMECOM', module, description, team });

export const DESTINATIONS = [
  // N3 SGA
  n3('N3 SGA', 'sgaewmsap', 'SGAEWMSAP', 'EWMS', 'Módulo central de SGA', 'equipo_ecom@oesia.com'),
  n3('N3 SGA', 'sgamsrap', 'SGAMSRAP', 'MSR', 'Gestión de stock de SGA', 'ldddevSupportMsr@inditex.com'),
  n3('N3 SGA', 'sgamssap', 'SGAMSSAP', 'MSS', 'Reparto a tienda', '29334a72.inditex.cloud@emea.teams.ms'),
  n3('N3 SGA', 'wospac', 'WOSPAC', 'EPAC', 'Empaquetado de SGA', 'ldddevsupportepac@inditex.com'),
  n3('N3 SGA', 'wosinbrcp', 'WOSINBRCP', 'RCP', 'Entradas de SGA', 'dlcesequiposgagetronics@getronics.com, equipo_rcp@oesia.com'),
  n3('N3 SGA', 'ploutbnd-car', 'PLOUTBND', 'CAR', 'Incidencias de CAR', 'ploutbound@inditex.cloud'),
  n3('N3 SGA', 'ploutbnd-gls', 'PLOUTBND', 'GLS', 'Incidencias de GLS', 'ploutbound@inditex.cloud'),
  n3('N3 SGA', 'techmobile', 'TECHMOBILE', 'RFID Wh', 'RFID Warehouse', 'ldddevsupportmobile@inditex.com'),
  // N3 Ambas
  n3('N3 Ambas', 'wosshpeshp', 'WOSSHPESHP', 'ESHP', 'Expediciones ecommerce', 'equipo_ecom@oesia.com, equipo_eshp@plexus.services, 29569457.inditex.cloud@emea.teams.ms'),
  n3('N3 Ambas', 'sgarfidin-inbound', 'SGARFIDIN', 'RFID túnel Inbound', 'Configuración de RFID: túnel Inbound', 'LddSisuInbound@inditex.com'),
  n3('N3 Ambas', 'sgarfidin-car', 'SGARFIDIN', 'RFID túnel CAR', 'Configuración de RFID: túnel CAR', 'ploutbound@inditex.cloud'),
  n3('N3 Ambas', 'fleetmngr', 'FLEETMNGR', 'Fleet Manager', 'Controla los AGV internos', 'LDDfleetmanager@inditex.com'),
  n3('N3 Ambas', 'techottimms', 'TECHOTTIMMS', 'IMMS', 'Gestión y monitorización de inventario', 'dlcesequiposgagetronics@getronics.com'),
  n3('N3 Ambas', 'era', 'ERA', 'ERA', 'E-commerce online returns: devoluciones legacy', 'lddsisubackstock@inditex.com'),
  // N3 SISU
  n3('N3 SISU', 'sisuinbnd', 'SISUINBND', 'SISU Inbound', 'Entradas de SISU', 'LddSisuInbound@inditex.com'),
  n3('N3 SISU', 'sisupac', 'SISUPAC', 'SISU Packing', 'Empaquetado de SISU y de SISU Repairs', 'LddSisuPacking@inditex.com'),
  n3('N3 SISU', 'sisuorderm', 'SISUORDERM', 'SISU Order Management', 'Gestión de pedidos de centros fullsisu', 'LddSisuOrderManagement@inditex.com'),
  n3('N3 SISU', 'sisuordt', 'SISUORDT', 'SISU Order Tracking', 'Buscador de pedidos de centros fullsisu', 'LddSisuOrderManagement@inditex.com'),
  n3('N3 SISU', 'sisusort', 'SISUSORT', 'SISU Sorting', 'Clasificación de pedidos SISU', 'LddSisuSorting@inditex.com'),
  n3('N3 SISU', 'sisuarch', 'SISUARCH', 'SISU Arquitectura', 'Arquitectura y dispositivos de SISU', 'LddsisuArqui@inditex.com'),
  n3('N3 SISU', 'sisupick', 'SISUPICK', 'SISU Picking', 'Picado de SISU', 'LddSisuPicking@inditex.com'),
  n3('N3 SISU', 'sisustock', 'SISUSTOCK', 'SISU Stock Core', 'Mapas de stock de fullsisu y funciones core', 'LddSisuStock@inditex.com'),
  n3('N3 SISU', 'sisustockg', 'SISUSTOCKG', 'SISU Stock Gestión', 'Incidencias y auditorías de stock fullsisu', 'LddSisuStock@inditex.com'),
  n3('N3 SISU', 'sisuvmngr', 'SISUVMNGR', 'SISU Virtual Manager', 'Gestión lógica y virtual del stock: housekeeping, automatic IC, SISU Count', 'LddSisuVirtualM@inditex.com'),
  n3('N3 SISU', 'sisubckstk', 'SISUBCKSTK', 'SISU Backstock', 'Devoluciones de SISU', 'lddsisubackstock@inditex.com'),
  n3('N3 SISU', 'sisuperfor', 'SISUPERFOR', 'SISU Performance', 'Informes de rendimiento de SISU', 'LddSisuPerformance@inditex.com'),
  n3('N3 SISU', 'ioplplat', 'IOPLPLAT', 'SISU Plataforma/Contenedores', 'Gestión de bultos y contenedores en SISU', 'LddSisuInbound@inditex.com'),
  // N2, en ITSMECOM (EcomFFM Data es N3, pero se escala como los N2)
  n2('stock', 'N2 Stock Solutions', 'Stock Solutions', 'Soluciones de stock de pedidos no IOP', 'jsdsoportestocksolutions'),
  n2('aftersales', 'N2 EcomAftersales Orders & Returns', 'Aftersales', 'Gestión de pedidos de centros no Full SISU', 'jsdsoporteecomaftersalesordersreturns'),
  n2('courier', 'N2 Courier Support', 'TEC', 'Etiquetas y rutas de transporte', 'jsdsoportecourier'),
  n2('commitment', 'N2 Commitment', 'Commitment', 'Compromisos de mercados', 'jsdsoportecommitment'),
  n2('delivery', 'N2 Delivery Transport', 'Delivery', 'Distribución de pedidos', 'jsdsoportedeliverytransport'),
  n2('experiencias', 'N2 Experiencias', 'Experiencias', 'Mensajes regalo', 'jsdsoporteexperiencias'),
  n2('ffmdata', 'N3 EcomFFM Data', 'Data', 'Datos de informes PBI', 'jsddesarrolloecomffmdata'),
  n2('returns', 'N2 Soporte Returns', 'Devoluciones', 'Backend de devoluciones', 'jsdsoportereturns'),
  // Sin catálogo en la #185
  // Los que se escalan creando un Remedy, sin los pasos de SIA: un aviso pide el Remedy creado (remedyTicket), con el
  // formulario si lo hay (form: Maestros, en IOP Support). vendorPrefix: cómo va ese Remedy en el nº de ticket de
  // proveedor externo («ITS: MAE: INC…», «teleco: INC…»); vendorTag: lo que va ahí sin ticket (AS400).
  { id: 'maestros', name: 'Maestros · N2', level: 'N2', via: 'IOP', opens: 'remedy', remedyTicket: true, form: 'https://apps.inditex.com/iopsupport/web/catalog/helix/13711', vendorPrefix: 'ITS: MAE' },
  { id: 'teleco', name: 'Teleco · N2', level: 'N2', via: 'SIGLO', opens: 'remedy', remedyTicket: true, vendorPrefix: 'teleco' },
  { id: 'as400', name: 'AS400 · N2', level: 'N2', via: 'Correo', opens: 'remedy', vendorTag: 'ITS: AS4' },
  { id: 'operaciones', name: 'Operaciones/Implantaciones · N2', level: 'N2', via: 'Correo', opens: 'none' },
];

// El tag de escalado de cada equipo N3 SISU para la alerta de MoninBot (create alert) cuando requiere llamada a N3.
// Sisu Shipment (Sisu_Shipments), Sisu Auth (Sisu_Login) y Sisu Cloud (Sisu_Cloud) no tienen destino en el catálogo
// de la #185.
const ALERT_TAGS = {
  wosshpeshp: 'Ships_eCOM', era: 'Sisu_Backstock', techottimms: 'Logistics_IMMSWEB', ioplplat: 'Logistics_Platform', sisubckstk: 'SISU_Backstock', sisustock: 'Sisu_Stock', sisustockg: 'Sisu_Stock', sisusort: 'Sisu_Sorting', sisupick: 'Sisu_Picking', sisupac: 'Sisu_Packing',
  sisuorderm: 'Sisu_Ordermanagement', sisuordt: 'Sisu_Ordermanagement', sisuinbnd: 'Sisu_Inbound', sisuarch: 'SISU_Architecture',
};
// Los teléfonos de la guardia N3 de cada equipo, para la llamada a N3 fuera de horario de oficina: [{ phone, label?,
// fallback? }]. label: de qué guardia es (cuando hay varias); fallback: solo si falla la alerta de MoninBot.
const GUARD_PHONES = {
  sgaewmsap: [{ phone: '619 384 372' }], sgamsrap: [{ phone: '615 908 701' }], sgamssap: [{ phone: '638 538 257' }],
  wospac: [{ phone: '608 253 851' }], wosinbrcp: [{ phone: '608 101 670' }], 'ploutbnd-car': [{ phone: '689 899 460' }],
  'ploutbnd-gls': [{ phone: '639 337 055' }], techmobile: [{ phone: '689 253 220' }],
  wosshpeshp: [{ phone: '608 460 023', fallback: true }],
  'sgarfidin-inbound': [{ phone: '689 253 220' }], 'sgarfidin-car': [{ phone: '689 253 220' }],
  fleetmngr: [{ phone: '692 961 159', label: 'APL' }, { phone: '698 166 588', label: 'Cloud' }],
};
// Sin guardia N3 (ahora mismo, ninguno).
const NO_GUARD = new Set([]);

// Sin tag a propósito (de momento): módulos sin impacto operacional importante, así que su alerta no debe ser importante.
const LOW_IMPACT = new Set(['sisuvmngr', 'sisuperfor']);
for (const d of DESTINATIONS) {
  if (ALERT_TAGS[d.id]) d.alertTag = ALERT_TAGS[d.id];
  if (LOW_IMPACT.has(d.id)) d.lowImpact = true;
  if (GUARD_PHONES[d.id]) d.guardPhones = GUARD_PHONES[d.id];
  if (NO_GUARD.has(d.id)) d.noGuard = true;
}

