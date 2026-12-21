import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { completar, leerEstado } from '../src/estado.js';

test('guarda las lecciones completas sin repetirlas', () => {
  process.env.ARRANCA_ESTADO = join(mkdtempSync(join(tmpdir(), 'arranca-')), 'e.json');
  const estado = leerEstado();
  assert.deepEqual(estado, { completadas: [], agente: null, carpeta: null });
  completar(estado, 'agente');
  completar(estado, 'agente');
  assert.deepEqual(leerEstado().completadas, ['agente']);
});

test('un archivo dañado empieza de cero', () => {
  const ruta = join(mkdtempSync(join(tmpdir(), 'arranca-')), 'e.json');
  writeFileSync(ruta, 'no es json');
  process.env.ARRANCA_ESTADO = ruta;
  assert.deepEqual(leerEstado().completadas, []);
});
