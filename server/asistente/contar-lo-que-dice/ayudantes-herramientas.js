import { cortar } from './cortar.js';

const breve = (dichos, tope) => cortar(dichos.filter(Boolean).slice(0, 1).join('').split('\n')[0], tope);

export const resumenDe = ({ antes, campos, tope, despues }, argumentos) => `${antes}${breve(campos.map((campo) => argumentos[campo]), tope)}${despues}`;

export const nombreDe = ({ mcpServerName, mcpToolName, toolName }) => (mcpServerName && mcpToolName ? `mcp__${mcpServerName}__${mcpToolName}` : toolName);

export const sinFicha = ({ mcpServerName, mcpToolName, toolName, toolTitle }) => `Usó ${mcpServerName && mcpToolName ? `${mcpServerName} · ${mcpToolName}` : toolTitle || toolName}`;

export const detalleDe = (nombre, argumentos) => {
  if (nombre === 'bash') return String(argumentos.command ?? '');
  if (nombre === 'edit' && typeof argumentos.old_str === 'string') return `- ${argumentos.old_str}\n+ ${argumentos.new_str}`;
  return JSON.stringify(argumentos, null, 2);
};
