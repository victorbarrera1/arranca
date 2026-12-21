// Recuerda qué lecciones terminaste, qué agente elegiste y dónde está tu carpeta.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export function rutaEstado() {
  return process.env.ARRANCA_ESTADO || join(homedir(), '.arranca.json');
}

export function leerEstado() {
  const vacio = { completadas: [], agente: null, carpeta: null };
  if (!existsSync(rutaEstado())) return vacio;
  try {
    return { ...vacio, ...JSON.parse(readFileSync(rutaEstado(), 'utf8')) };
  } catch {
    return vacio;
  }
}

export function guardarEstado(estado) {
  writeFileSync(rutaEstado(), `${JSON.stringify(estado, null, 2)}\n`, 'utf8');
}

export function completar(estado, id) {
  if (!estado.completadas.includes(id)) estado.completadas.push(id);
  guardarEstado(estado);
}
