import { z } from 'zod';

export const SIN_BASE = 'No hay base de conocimiento conectada. Cierra este chat y abre uno nuevo con tu sesión iniciada en SIA.';
export const SIN_PROYECTOS = 'No tienes acceso a ningún conocimiento en este chat. Pide a quien gestiona Equipo en SIA que te asigne un proyecto y abre un chat nuevo.';
export const ID = z.number().int().min(1).max(Number.MAX_SAFE_INTEGER);
