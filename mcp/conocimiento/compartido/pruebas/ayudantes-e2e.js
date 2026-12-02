import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { leido } from './ayudantes.js';
import { CLAVE_DE_BASE, FALSOS, PROYECTOS, SERVIDOR, TABLAS, TOKENS, URL_DE_BASE } from './constantes.js';

export const abrirMcp = async (t, hallazgos = {}) => {
  const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-e2e-mcp-'));
  const estado = path.join(casa, 'tablas.json');
  fs.writeFileSync(estado, JSON.stringify(TABLAS));
  const falsa = { url: URL_DE_BASE, clave: CLAVE_DE_BASE, tokens: TOKENS, tablas: TABLAS, hallazgos, estado };
  const cliente = new Client({ name: 'e2e', version: '0.0.1' });
  t.after(async () => {
    await cliente.close();
    fs.rmSync(casa, { recursive: true, force: true });
  });
  await cliente.connect(new StdioClientTransport({
    command: process.execPath,
    args: ['--import', FALSOS, SERVIDOR],
    env: { HOME: casa, USERPROFILE: casa, SIA_SUPABASE_URL: URL_DE_BASE, SIA_SUPABASE_KEY: CLAVE_DE_BASE, SIA_ACCESS_TOKENS: TOKENS, SIA_ALLOWED_PROJECTS: PROYECTOS.join(','), SIA_E2E_BASE: JSON.stringify(falsa) },
    stderr: 'ignore',
  }));
  return {
    llamar: async (name, argumentos = {}) => leido(await cliente.callTool({ name, arguments: argumentos })),
    tablas: () => JSON.parse(fs.readFileSync(estado, 'utf8')),
  };
};
