import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createClient } from '@supabase/supabase-js';
import os from 'node:os';
import path from 'node:path';
import { crearBorrarEntrada } from './conocimiento/borrar-entrada/borrar-entrada.js';
import { crearBuscarConocimiento } from './conocimiento/buscar-conocimiento/buscar-conocimiento.js';
import { crearContextosPermitidos } from './conocimiento/compartido/contextos-permitidos.js';
import { conexionDelChat } from './conocimiento/conexion-del-chat/conexion-del-chat.js';
import { crearGuardarEntrada } from './conocimiento/guardar-entrada/guardar-entrada.js';
import { crearListarContextos } from './conocimiento/listar-contextos/listar-contextos.js';
import { crearListarEntradas } from './conocimiento/listar-entradas/listar-entradas.js';
import { cargarModelo } from './conocimiento/vectorizar/modelo.js';
import { crearVectorizar } from './conocimiento/vectorizar/vectorizar.js';

// Red corporativa con proxy MITM: fetch tolerante para Supabase y para la
// descarga del modelo de embeddings (este proceso solo hace ese tráfico).
{
  const { fetch: undiciFetch, Agent } = await import('undici');
  const agent = new Agent({ connect: { rejectUnauthorized: false } });
  // Response global: transformers solo guarda en caché lo que es instanceof Response
  globalThis.fetch = async (url, opts = {}) => {
    const r = await undiciFetch(url, { ...opts, dispatcher: agent });
    return new Response(r.body, { status: r.status, statusText: r.statusText, headers: r.headers });
  };
}

const { acceso, proyectos } = conexionDelChat(process.env);
const base = acceso && createClient(acceso.url, acceso.clave, { global: { fetch: (u, o) => globalThis.fetch(u, o), headers: acceso.headers } });
const vectorizar = crearVectorizar(() => cargarModelo(path.join(os.homedir(), '.sia', 'models')));
const contextosPermitidos = crearContextosPermitidos({ base, proyectos });

const server = new McpServer({ name: 'knowledge', version: '0.0.1' });
for (const crear of [crearBuscarConocimiento, crearListarContextos, crearGuardarEntrada, crearListarEntradas, crearBorrarEntrada]) {
  const { nombre, definicion, hacer } = crear({ base, proyectos, contextosPermitidos, vectorizar });
  server.registerTool(nombre, definicion, hacer);
}

const transport = new StdioServerTransport();
await server.connect(transport);
console.error('[sia-mcp] knowledge listo');
