// Las lecciones de arranca. Cada una es una función que conversa con la
// persona y devuelve true cuando la lección queda completa.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { AGENTES, comoInstalarGit, nodeSirve, versionDe } from './equipo.js';
import { guardarEstado } from './estado.js';
import { c, confirmar, elegir, escribir, preguntar, seguir } from './terminal.js';

async function pagina(titulo, lineas) {
  escribir('');
  if (titulo) escribir(c.negrita(titulo));
  for (const l of lineas) escribir(l);
  escribir('');
  await seguir();
}

/** Pregunta de alternativas. Da dos oportunidades y siempre explica. */
export async function quiz(pregunta, opciones, correcta, explicacion) {
  for (let intento = 1; intento <= 2; intento += 1) {
    const elegida = await elegir(pregunta, opciones);
    if (elegida === correcta) {
      escribir(c.verde(`✓ ¡Bien! ${explicacion}`));
      return true;
    }
    if (intento === 1) escribir(c.amarillo('✗ Casi. Inténtalo otra vez.'));
  }
  escribir(c.amarillo(`La respuesta era la ${correcta + 1}: ${explicacion}`));
  return false;
}

export const PEDIDO_PRIMERO =
  'Crea index.html en esta carpeta, un solo archivo sin librerías: una página llamada "Mis metas 2027" con un título grande y una lista de 5 metas de ejemplo, cada una con una casilla para marcarla como cumplida. Está listo cuando abro index.html en el navegador y puedo marcar las casillas. No crees otros archivos.';

export const LECCIONES = [
  {
    id: 'agente',
    titulo: 'Chatbot o agente: cuál es la diferencia',
    minutos: 3,
    async correr() {
      await pagina('Un chatbot te contesta. Un agente hace.', [
        'En un chatbot escribes, te responde con texto y tú copias y pegas.',
        'Un agente de código (Claude Code, Codex, OpenCode) trabaja dentro de una carpeta de tu computador:',
        `  ${c.verde('•')} lee tus archivos,`,
        `  ${c.verde('•')} crea y cambia archivos,`,
        `  ${c.verde('•')} corre comandos para probar lo que hizo,`,
        `  ${c.verde('•')} y te pide permiso antes de hacer algo delicado.`,
        '',
        'Lo que ya sabes de chatbots sirve: le hablas en español normal.',
        'Lo nuevo es que ahora sus respuestas son archivos reales. Por eso conviene pedir con precisión.',
      ]);
      return quiz(
        '¿Qué hace un agente de código que un chatbot normal no hace?',
        ['Responde en español', 'Crea y cambia archivos en tu computador', 'Busca en internet'],
        1,
        'El agente trabaja directo en tus archivos; por eso puede construir cosas de verdad.',
      ).then(() => true);
    },
  },
  {
    id: 'terminal',
    titulo: 'La terminal sin miedo',
    minutos: 3,
    async correr() {
      await pagina('Ya estás en una terminal.', [
        'La terminal es una ventana donde escribes órdenes en vez de hacer clic. Esta que estás usando es una.',
        'Solo necesitas tres órdenes para empezar:',
        `  ${c.cian('cd carpeta')}     entrar a una carpeta (cd .. para volver atrás)`,
        `  ${c.cian(process.platform === 'win32' ? 'dir' : 'ls')}             ver qué hay en la carpeta`,
        `  ${c.cian('claude')} / ${c.cian('codex')} / ${c.cian('opencode')}   abrir tu agente en la carpeta donde estás`,
        '',
        'Truco: la tecla Tab completa nombres y la flecha arriba repite la orden anterior.',
      ]);
      await quiz(
        'Quieres que el agente trabaje en la carpeta "mi-web". ¿Qué haces primero?',
        ['Abrir el agente y decirle "ve a mi-web"', 'Escribir cd mi-web y después abrir el agente', 'Copiar los archivos al escritorio'],
        1,
        'El agente trabaja en la carpeta donde lo abres. Primero entras con cd.',
      );
      return true;
    },
  },
  {
    id: 'equipo',
    titulo: 'Revisa tu equipo',
    minutos: 3,
    async correr() {
      escribir('');
      escribir(c.negrita('Revisemos qué tienes instalado.'));
      const node = process.versions.node;
      escribir(
        nodeSirve(node)
          ? `  ${c.verde('✓')} Node.js ${node}: sirve para instalar los agentes.`
          : `  ${c.amarillo('!')} Node.js ${node}: es antiguo. Instala la versión LTS desde https://nodejs.org`,
      );
      const git = versionDe('git');
      escribir(
        git
          ? `  ${c.verde('✓')} git: guarda el historial de tus archivos para poder volver atrás.`
          : `  ${c.amarillo('!')} Falta git (guarda el historial para poder volver atrás). Instálalo con:\n      ${comoInstalarGit()}`,
      );
      for (const a of AGENTES) {
        const v = versionDe(a.comando);
        escribir(v ? `  ${c.verde('✓')} ${a.nombre} instalado` : `  ${c.tenue('○')} ${a.nombre} no está instalado`);
      }
      escribir('');
      escribir(c.tenue('No necesitas los tres: con uno basta. En la siguiente lección eliges.'));
      await seguir();
      return true;
    },
  },
  {
    id: 'elegir',
    titulo: 'Elige tu agente',
    minutos: 4,
    async correr(estado) {
      escribir('');
      escribir(c.negrita('Los tres hacen lo mismo en lo básico. Cambia quién lo hace y cómo se paga.'));
      for (const a of AGENTES) {
        escribir('');
        escribir(`${c.cian(a.nombre)} ${c.tenue(`(${a.empresa})`)}`);
        escribir(`  ${a.cuenta}`);
        escribir(`  Se instala con: ${c.negrita(a.instalar)}`);
        escribir(`  Se abre con: ${c.negrita(a.comando)}   ·   Lee sus instrucciones de: ${a.archivo}`);
      }
      escribir('');
      const i = await elegir('¿Cuál vas a usar?', AGENTES.map((a) => a.nombre));
      const agente = AGENTES[i];
      estado.agente = agente.id;
      guardarEstado(estado);
      if (versionDe(agente.comando)) {
        escribir(c.verde(`✓ Ya tienes ${agente.nombre}. La primera vez que lo abras te pedirá iniciar sesión.`));
      } else {
        escribir(`Instálalo en otra ventana de terminal con:`);
        escribir(`  ${c.negrita(agente.instalar)}`);
        escribir(c.tenue('Después escribe el comando para abrirlo e inicia sesión. Luego vuelve aquí.'));
        await seguir('Presiona Enter cuando esté instalado (o para seguir de todas formas)');
        escribir(
          versionDe(agente.comando)
            ? c.verde(`✓ ${agente.nombre} quedó instalado.`)
            : c.amarillo(`! Todavía no lo encuentro. Puedes seguir y volver a esta lección con: arranca 4`),
        );
      }
      return true;
    },
  },
  {
    id: 'carpeta',
    titulo: 'Tu carpeta de proyecto',
    minutos: 2,
    async correr(estado) {
      await pagina('Cada proyecto vive en su propia carpeta.', [
        'Así el agente solo ve lo que tiene que ver, y tus otros archivos quedan tranquilos.',
        'Nunca abras un agente en tu carpeta personal completa ni en el escritorio.',
      ]);
      const propuesta = estado.carpeta || join(homedir(), 'mi-primer-proyecto');
      const respuesta = await preguntar('¿Dónde creo tu carpeta?', { porDefecto: propuesta });
      const carpeta = resolve(respuesta.replace(/^~(?=$|[/\\])/, homedir()));
      if (!existsSync(carpeta)) mkdirSync(carpeta, { recursive: true });
      estado.carpeta = carpeta;
      guardarEstado(estado);
      escribir(c.verde(`✓ Tu carpeta: ${carpeta}`));
      escribir(`Para entrar a ella desde otra terminal: ${c.negrita(`cd "${carpeta}"`)}`);
      await seguir();
      return true;
    },
  },
  {
    id: 'primero',
    titulo: 'Tu primer pedido',
    minutos: 10,
    async correr(estado) {
      const agente = AGENTES.find((a) => a.id === estado.agente) || AGENTES[0];
      const carpeta = estado.carpeta || join(homedir(), 'mi-primer-proyecto');
      await pagina('Hora de construir algo.', [
        'Abre OTRA ventana de terminal (deja esta abierta) y escribe:',
        `  ${c.negrita(`cd "${carpeta}"`)}`,
        `  ${c.negrita(agente.comando)}`,
        '',
        'Cuando el agente esté listo, pégale este pedido:',
        '',
        c.cian(PEDIDO_PRIMERO),
        '',
        'Si te pide permiso para crear un archivo, léelo y acepta.',
      ]);
      const archivo = join(carpeta, 'index.html');
      for (let intento = 1; intento <= 3; intento += 1) {
        await seguir('Presiona Enter cuando el agente diga que terminó');
        if (existsSync(archivo)) {
          const html = readFileSync(archivo, 'utf8');
          const casillas = (html.match(/type=["']?checkbox/gi) || []).length;
          escribir(c.verde('✓ Encontré index.html.'));
          escribir(
            casillas >= 5
              ? c.verde(`✓ Tiene ${casillas} casillas para marcar.`)
              : c.amarillo(`! Tiene ${casillas} casillas. Dile al agente: "faltan casillas, quiero 5 metas con su casilla".`),
          );
          escribir(`Ábrela en el navegador: haz doble clic en ${archivo}`);
          await seguir();
          return true;
        }
        escribir(c.amarillo(`! Todavía no veo index.html en ${carpeta}.`));
        escribir(c.tenue('¿Abriste el agente dentro de esa carpeta? Revisa con cd y vuelve a pedírselo.'));
      }
      escribir('Puedes volver a esta lección cuando quieras con: arranca 6');
      return false;
    },
  },
  {
    id: 'revisar',
    titulo: 'Revisa lo que hizo',
    minutos: 3,
    async correr(estado) {
      const carpeta = estado.carpeta;
      const archivos = carpeta && existsSync(carpeta) ? readdirSync(carpeta).filter((f) => !f.startsWith('.')) : [];
      escribir('');
      escribir(c.negrita('Nunca aceptes un cambio sin mirarlo.'));
      if (archivos.length) escribir(`En tu carpeta hay: ${archivos.join(', ')}`);
      await pagina(null, [
        'Tres formas de revisar, de la más fácil a la más completa:',
        `  ${c.cian('1.')} Pregúntale: "explícame en 3 líneas qué archivos creaste o cambiaste y por qué".`,
        `  ${c.cian('2.')} Abre el resultado tú mismo (la página, el programa) y pruébalo.`,
        `  ${c.cian('3.')} Usa puntos de guardado antes de cada pedido para poder volver atrás.`,
        `     La herramienta ${c.negrita('quehizo')} lo hace sin saber git: github.com/victorbarrera1/quehizo`,
      ]);
      await quiz(
        'El agente cambió 6 archivos y la página ahora se ve rota. ¿Qué haces?',
        ['Le pido que "lo arregle todo"', 'Vuelvo al punto de guardado y pido el cambio de nuevo, más preciso', 'Borro la carpeta y empiezo de cero'],
        1,
        'Volver atrás es gratis si guardaste antes. Después pides lo mismo con más detalle.',
      );
      return true;
    },
  },
  {
    id: 'directo',
    titulo: 'Pide de forma directa',
    minutos: 5,
    async correr() {
      await pagina('La receta de un pedido directo.', [
        `  ${c.cian('Qué')}            qué cosa concreta tiene que existir`,
        `  ${c.cian('Para quién')}     quién lo usa y para qué`,
        `  ${c.cian('Datos')}          qué información entra y sale`,
        `  ${c.cian('Dónde')}          navegador, celular, terminal, Excel`,
        `  ${c.cian('Listo cuando')}   cómo vas a comprobar que funciona`,
        `  ${c.cian('No hagas')}       lo que no debe tocar`,
        '',
        'No hace falta todo siempre. Pero "Listo cuando" casi nunca debería faltar.',
        `Para revisar tus pedidos: ${c.negrita('directo')} (github.com/victorbarrera1/directo)`,
      ]);
      let aciertos = 0;
      const preguntas = [
        [
          '¿Cuál pedido es más directo?',
          ['Hazme una app de gastos bonita', 'Una página para anotar gastos con monto, categoría y fecha; está lista cuando recargo y siguen ahí'],
          1,
          'Dice los datos y cómo comprobar que funciona.',
        ],
        [
          'La página tiene un error. ¿Qué le dices?',
          ['No funciona, arréglalo', 'Al hacer clic en Guardar no pasa nada; debería agregar el gasto a la lista. Arregla solo eso'],
          1,
          'Dice qué pasa, qué esperabas y pone un límite.',
        ],
        [
          '¿Qué agregas al final de un pedido grande?',
          ['"Hazlo rápido"', '"Primero muéstrame tu plan en 3 líneas y espera mi OK"', '"Hazlo lo mejor posible"'],
          1,
          'Ver el plan antes evita que avance en la dirección equivocada.',
        ],
        [
          'Quieres que ordene tu carpeta de fotos. ¿Qué no puede faltar?',
          ['"Que quede ordenado"', '"No borres ningún archivo; primero muéstrame qué movería"', '"Usa inteligencia artificial"'],
          1,
          'Cuando toca tus archivos, los límites son lo más importante.',
        ],
      ];
      for (const [p, ops, ok, exp] of preguntas) if (await quiz(p, ops, ok, exp)) aciertos += 1;
      escribir('');
      escribir(c.negrita(`Acertaste ${aciertos} de ${preguntas.length}.`));
      await seguir();
      return true;
    },
  },
  {
    id: 'reglas',
    titulo: 'Dale reglas a tu agente',
    minutos: 3,
    async correr(estado) {
      const agente = AGENTES.find((a) => a.id === estado.agente) || AGENTES[0];
      await pagina('Lo que no quieres repetir, escríbelo una vez.', [
        'Al abrirse, cada agente busca un archivo de instrucciones en la carpeta:',
        `  ${c.cian('AGENTS.md')} lo leen Codex y OpenCode · ${c.cian('CLAUDE.md')} lo lee Claude Code`,
        'Ahí pones en qué idioma hablarte, cómo se prueba tu proyecto y qué no debe hacer nunca.',
        `Para crearlo con preguntas simples: ${c.negrita('instructivo')} (github.com/victorbarrera1/instructivo)`,
      ]);
      const carpeta = estado.carpeta;
      if (!carpeta || !existsSync(carpeta)) {
        escribir(c.amarillo('! No encuentro tu carpeta de proyecto. Hazla con: arranca 5'));
        return false;
      }
      const ruta = join(carpeta, agente.archivo);
      if (existsSync(ruta)) {
        escribir(c.verde(`✓ Ya tienes ${agente.archivo} en tu carpeta.`));
        return true;
      }
      if (!(await confirmar(`¿Creo un ${agente.archivo} básico en tu carpeta?`, { porDefecto: true }))) {
        escribir('Ok, no creé nada. Puedes pedírselo a tu agente: "crea un AGENTS.md con reglas para este proyecto".');
        return true;
      }
      writeFileSync(
        ruta,
        [
          '# Mi primer proyecto',
          '',
          'Página "Mis metas 2027" en un solo archivo index.html.',
          '',
          '## Cómo trabajar conmigo',
          '',
          '- Respóndeme en español.',
          '- Soy principiante: antes de cada cambio explícame qué vas a hacer, y después qué hiciste.',
          '- Antes de un cambio grande, muéstrame un plan corto y espera mi OK.',
          '',
          '## Reglas',
          '',
          '- No borres archivos sin preguntarme.',
          '- No instales nada sin decirme qué es y por qué.',
          '',
        ].join('\n'),
        'utf8',
      );
      escribir(c.verde(`✓ Creé ${ruta}. Ábrelo y cámbialo cuando quieras: es tuyo.`));
      return true;
    },
  },
];
