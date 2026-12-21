import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BIN = fileURLToPath(new URL('../bin/arranca.js', import.meta.url));

function entorno(instalados = 'git,codex') {
  const base = mkdtempSync(join(tmpdir(), 'arranca-cli-'));
  const env = { ...process.env, NO_COLOR: '1', ARRANCA_ESTADO: join(base, 'estado.json'), ARRANCA_INSTALADOS: instalados };
  const correr = (args, respuestas = []) => {
    const r = spawnSync(process.execPath, [BIN, ...args], { input: respuestas.join('\n'), encoding: 'utf8', env });
    return { codigo: r.status, salida: r.stdout + r.stderr };
  };
  const estado = () => JSON.parse(readFileSync(env.ARRANCA_ESTADO, 'utf8'));
  return { base, correr, estado };
}

function paginaConMetas(carpeta) {
  mkdirSync(carpeta, { recursive: true });
  writeFileSync(join(carpeta, 'index.html'), `<h1>Mis metas 2027</h1>${'<input type="checkbox">'.repeat(5)}`);
}

test('ayuda, versión y argumento desconocido', () => {
  const { correr } = entorno();
  assert.match(correr(['--ayuda']).salida, /arranca lista/);
  assert.match(correr(['--version']).salida, /^\d+\.\d+\.\d+/);
  assert.equal(correr(['volar']).codigo, 1);
  assert.equal(correr(['99']).codigo, 1);
});

test('una lección suelta se marca como completa', () => {
  const { correr, estado } = entorno();
  const r = correr(['1'], ['', '2']);
  assert.equal(r.codigo, 0);
  assert.match(r.salida, /¡Bien!/);
  assert.deepEqual(estado().completadas, ['agente']);
  assert.match(correr(['lista']).salida, /1\/9 lecciones[\s\S]*✓\s+1\./);
});

test('si fallas el quiz dos veces igual te explica la respuesta', () => {
  const { correr } = entorno();
  const r = correr(['1'], ['', '1', '3']);
  assert.match(r.salida, /Casi/);
  assert.match(r.salida, /La respuesta era la 2/);
});

test('elegir agente avisa cómo instalar el que falta', () => {
  const { correr, estado } = entorno('git');
  const r = correr(['4'], ['1', '']);
  assert.match(r.salida, /npm install -g @anthropic-ai\/claude-code/);
  assert.match(r.salida, /Todavía no lo encuentro/);
  assert.equal(estado().agente, 'claude');
});

test('revisar el equipo avisa si falta git', () => {
  const { correr } = entorno('');
  assert.match(correr(['3'], ['']).salida, /Falta git/);
});

test('el primer pedido no se completa si el agente no creó index.html', () => {
  const { base, correr } = entorno();
  correr(['5'], ['', join(base, 'proyecto'), '']);
  const r = correr(['6'], ['', '', '', '']);
  assert.equal(r.codigo, 1);
  assert.match(r.salida, /Todavía no veo index\.html/);
  assert.match(r.salida, /arranca 6/);
});

test('el recorrido completo de principio a fin', () => {
  const { base, correr, estado } = entorno();
  const carpeta = join(base, 'proyecto');
  paginaConMetas(carpeta);
  const respuestas = [
    ...['', '2', ''], // 1: página, quiz, seguir
    ...['', '2', ''], // 2
    ...['', ''], // 3: seguir, seguir
    ...['2', ''], // 4: elige Codex (instalado)
    ...['', carpeta, '', ''], // 5
    ...['', '', '', ''], // 6: página, terminó, seguir, seguir
    ...['', '2', ''], // 7
    ...['', '2', '2', '2', '2', '', ''], // 8: página, 4 preguntas, seguir, seguir
    ...['', ''], // 9: página, crear AGENTS.md
  ];
  const r = correr([], respuestas);
  assert.equal(r.codigo, 0, r.salida);
  assert.match(r.salida, /Acertaste 4 de 4/);
  assert.match(r.salida, /¡Terminaste arranca!/);
  assert.equal(estado().completadas.length, 9);
  assert.equal(estado().agente, 'codex');
  assert.ok(existsSync(join(carpeta, 'AGENTS.md')), 'Codex lee AGENTS.md');
  assert.match(correr([]).salida, /¡Terminaste arranca!/);
});

test('puedes parar entre lecciones y seguir después', () => {
  const { correr, estado } = entorno();
  const r = correr([], ['', '2', 'n']);
  assert.match(r.salida, /Cuando vuelvas, escribe arranca/);
  assert.deepEqual(estado().completadas, ['agente']);
  assert.match(correr([], ['', '2', 'n']).salida, /Lección 2 de 9/);
});

test('reiniciar borra el avance solo si confirmas', () => {
  const { correr, estado } = entorno();
  correr(['1'], ['', '2']);
  correr(['reiniciar'], ['n']);
  assert.equal(estado().completadas.length, 1);
  assert.match(correr(['reiniciar'], ['s']).salida, /Avance borrado/);
  assert.match(correr(['lista']).salida, /0\/9/);
});
