import { OPEN_STATES, DONE_STATES, PENDING } from './constantes-estados.js';

export const FLAG = {
  SISU: 1, PRIO: 2, PETREQ: 4, AUTO_NOTICE: 8, REPROCESS: 16, IA_SOLVED: 32, IA_FAIL_TAG: 64, DB2_LOCK: 128,
  MAJOR: 256, REOPENED: 512, CALL: 1024, IA: 2048, HITL_OK: 4096, IA_FAIL: 8192, RECURRENCE: 16384, NO_RESOLUTION: 32768,

  IA_NOTE: 65536, THIRD_PARTY: 131072, BAD_ESCALATION: 262144, JIRA_OPEN: 524288, CLOSED_BEFORE_JIRA: 1048576, MISROUTED: 2097152, JIRA_DISCARDED: 4194304, JIRA_MOVED: 8388608,
};

export const STAMP = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)/;

export const SCOPE = { OUT: 0, SGA: 1, SISU: 2, REQUEST: 3 };

export const OPERATIONS = [['ECOM ZARA', 'ECOM Zara'], ['ECOM CADENAS', 'ECOM Cadenas'], ['ECOM BRANDS', 'ECOM Cadenas'], ['ECOM', 'ECOM (otros)'],
  ['PAQUETERIA', 'Paquetería'], ['PRENDA COLGADA', 'Prenda colgada'], ['TALLER', 'Taller / REOP'], ['ALMACEN', 'Almacén local / manual'],
  ['SERVICIOS CENTRALES', 'Servicios centrales'], ['SS. CC', 'Servicios centrales'], ['COMUNICACIONES', 'Comunicaciones'], ['PROYECTO', 'Proyectos de implantación']];

export const VENDOR_TYPES = new Set(['TEC', 'OPE', 'DFT', 'IOP', 'MAE', 'TGW', 'KNAPP', 'JIRA', 'SGE', 'MI']);

export const VPREFIX = /^\s*([A-Za-z]{2,6})\s*:/;

export const IGNORED_PREFIX = /^\s*(?:ITD|ITS)\s*:\s*/i;

const JIRA = /\b([A-Z][A-Z0-9]{2,12})-(\d{1,7})\b/;

export const JIRA_ALL = new RegExp(JIRA.source, 'g');

export const ASSIGNED = OPEN_STATES[0];

export const IN_PROGRESS = OPEN_STATES[1];

export const PENDING_ST = OPEN_STATES[2];

export const RESOLVED = DONE_STATES[0];

export const THIRD_PARTY = PENDING.vendor[0];

export const CLIENT_ACTION = PENDING.client[0];

export const NOTE_TAG = /^\s*\[([^\]]{2,25})\]/;

export const IA_NOTE_TAGS = ['ANALISIS_IA', 'DIAGNOSTICO_IA', 'ANTECEDENTES_IA'];

export const FIRST_NOTE = /^\s*\[SITUACI[OÓ]N INICIAL\]/i;
