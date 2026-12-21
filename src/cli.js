import { existsSync, rmSync } from 'node:fs';
import { completar, leerEstado, rutaEstado } from './estado.js';
import { LECCIONES } from './lecciones.js';
import { c, confirmar, escribir } from './terminal.js';

export const VERSION = '0.0.0';

const AYUDA = `arranca: de usar un chatbot a construir con un agente de código, paso a paso.

Uso:
  arranca              sigue donde quedaste
  arranca lista        muestra las lecciones y tu avance
  arranca N            hace la lección N
  arranca reiniciar    borra tu avance y empieza de cero

Opciones:
  -h, --ayuda          muestra esta ayuda
  -v, --version        muestra la versión

Sirve para Claude Code, Codex y OpenCode. Tu avance queda en ~/.arranca.json.`;

function encabezado(i) {
  const l = LECCIONES[i];
  escribir('');
  escribir(c.tenue('─'.repeat(60)));
  escribir(`${c.cian(`Lección ${i + 1} de ${LECCIONES.length}`)}  ${c.negrita(l.titulo)}  ${c.tenue(`~${l.minutos} min`)}`);
  escribir(c.tenue('─'.repeat(60)));
}

function lista(estado) {
  const hechas = LECCIONES.filter((l) => estado.completadas.includes(l.id)).length;
  escribir(`${c.negrita('arranca')}  ${c.tenue(`${hechas}/${LECCIONES.length} lecciones`)}`);
  LECCIONES.forEach((l, i) => {
    const marca = estado.completadas.includes(l.id) ? c.verde('✓') : c.tenue('○');
    escribir(`  ${marca} ${String(i + 1).padStart(2)}. ${l.titulo.padEnd(42)} ${c.tenue(`${l.minutos} min`)}`);
  });
  return 0;
}

function final() {
  escribir('');
  escribir(c.verde(c.negrita('¡Terminaste arranca!')));
  escribir('Ya sabes abrir un agente, pedirle algo de forma directa, revisar lo que hizo y darle reglas.');
  escribir('');
  escribir('Para seguir practicando:');
  escribir(`  ${c.cian('retoagente')}   retos con corrección automática (github.com/victorbarrera1/retoagente)`);
  escribir(`  ${c.cian('directo')}      revisa tus pedidos antes de enviarlos (github.com/victorbarrera1/directo)`);
  escribir(`  ${c.cian('quehizo')}      mira qué cambió el agente y vuelve atrás (github.com/victorbarrera1/quehizo)`);
  escribir(`  ${c.cian('instructivo')}  crea y revisa tus AGENTS.md y CLAUDE.md (github.com/victorbarrera1/instructivo)`);
}

async function hacer(estado, i) {
  encabezado(i);
  const listo = await LECCIONES[i].correr(estado);
  if (listo) {
    completar(estado, LECCIONES[i].id);
    escribir(c.verde(`✓ Lección ${i + 1} completa.`));
  }
  return listo;
}

async function seguirDondeQuede(estado) {
  let i = LECCIONES.findIndex((l) => !estado.completadas.includes(l.id));
  if (i === -1) {
    final();
    return 0;
  }
  if (estado.completadas.length === 0) {
    escribir(c.negrita('Hola. En unos 30 minutos vas a pasar de usar un chatbot a construir algo con un agente de código.'));
    escribir(c.tenue('Puedes salir cuando quieras con Ctrl+C: tu avance se guarda.'));
  }
  while (i !== -1) {
    const listo = await hacer(estado, i);
    i = LECCIONES.findIndex((l) => !estado.completadas.includes(l.id));
    if (i === -1) break;
    if (!listo) return 1;
    if (!(await confirmar(`¿Seguimos con la lección ${i + 1}?`, { porDefecto: true }))) {
      escribir(`Cuando vuelvas, escribe ${c.negrita('arranca')} y sigues desde ahí.`);
      return 0;
    }
  }
  final();
  return 0;
}

export async function main(argv) {
  const [primero] = argv;
  if (primero === '-v' || primero === '--version') {
    escribir(VERSION);
    return 0;
  }
  if (primero === '-h' || primero === '--ayuda' || primero === '--help') {
    escribir(AYUDA);
    return 0;
  }
  const estado = leerEstado();
  if (!primero) return seguirDondeQuede(estado);
  if (primero === 'lista') return lista(estado);
  if (primero === 'reiniciar') {
    if (await confirmar('¿Borro tu avance? (tus carpetas y archivos no se tocan)')) {
      if (existsSync(rutaEstado())) rmSync(rutaEstado());
      escribir(c.verde('✓ Avance borrado. Escribe arranca para empezar.'));
    }
    return 0;
  }
  const n = Number.parseInt(primero, 10);
  if (n >= 1 && n <= LECCIONES.length) {
    const listo = await hacer(estado, n - 1);
    return listo ? 0 : 1;
  }
  escribir(c.rojo(`No entendí "${primero}".`));
  escribir(AYUDA);
  return 1;
}
