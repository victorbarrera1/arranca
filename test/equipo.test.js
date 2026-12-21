import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AGENTES, comoInstalarGit, nodeSirve, versionDe } from '../src/equipo.js';

test('los tres agentes tienen comando, instalación y archivo de instrucciones', () => {
  assert.deepEqual(
    AGENTES.map((a) => a.comando),
    ['claude', 'codex', 'opencode'],
  );
  for (const a of AGENTES) {
    assert.match(a.instalar, /^npm install -g /);
    assert.match(a.archivo, /^(AGENTS|CLAUDE)\.md$/);
    assert.ok(a.cuenta);
  }
});

test('Node 20 o más nuevo sirve', () => {
  assert.equal(nodeSirve('18.20.0'), false);
  assert.equal(nodeSirve('20.0.0'), true);
  assert.equal(nodeSirve('24.1.0'), true);
});

test('cómo instalar git según el sistema', () => {
  assert.match(comoInstalarGit('win32'), /winget/);
  assert.match(comoInstalarGit('darwin'), /xcode-select/);
  assert.match(comoInstalarGit('linux'), /apt/);
});

test('versionDe se puede simular para probar', () => {
  process.env.ARRANCA_INSTALADOS = 'git';
  assert.equal(versionDe('git'), 'instalado');
  assert.equal(versionDe('claude'), null);
  delete process.env.ARRANCA_INSTALADOS;
});

test('versionDe encuentra programas reales y no se cae con los que no existen', () => {
  assert.ok(versionDe('node'));
  assert.equal(versionDe('programa-que-no-existe-123'), null);
});
