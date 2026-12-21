# arranca

**De usar un chatbot a construir con Claude Code, Codex u OpenCode, en 9 lecciones cortas en tu terminal.**

![demo de arranca](docs/demo.gif)

Si sabes usar ChatGPT, Claude o Gemini, ya tienes la mitad. `arranca` te enseña la otra mitad sin que tengas que leer documentación en inglés: qué es un agente de código, cómo se usa la terminal, cuál agente elegir, cómo hacer tu primer pedido, cómo revisar lo que hizo y cómo pedir de forma directa.

No son solo textos: `arranca` revisa tu equipo, crea tu carpeta de proyecto, comprueba que el agente construyó lo que le pediste y te hace preguntas para que practiques. Tu avance se guarda, así que puedes salir y volver cuando quieras.

## Empezar

Necesitas [Node.js](https://nodejs.org) 20 o más nuevo (es lo mismo que piden los agentes para instalarse). Después, en la terminal:

```bash
npx github:victorbarrera1/arranca
```

O instálalo para usarlo siempre:

```bash
npm install -g github:victorbarrera1/arranca
arranca
```

¿No sabes cómo abrir la terminal? En Windows busca "Terminal" o "PowerShell" en el menú inicio. En Mac, abre "Terminal" desde Spotlight (Cmd + Espacio).

## Las lecciones

| # | Lección | Qué haces |
|---|---|---|
| 1 | Chatbot o agente | Entiendes qué cambia cuando la IA trabaja en tus archivos. |
| 2 | La terminal sin miedo | Aprendes las 3 órdenes que necesitas. |
| 3 | Revisa tu equipo | `arranca` comprueba Node, git y qué agentes tienes. |
| 4 | Elige tu agente | Comparas Claude Code, Codex y OpenCode: qué cuenta piden y cómo se instalan. |
| 5 | Tu carpeta de proyecto | `arranca` crea tu carpeta para trabajar. |
| 6 | Tu primer pedido | Le pides al agente una página y `arranca` comprueba que la construyó. |
| 7 | Revisa lo que hizo | Aprendes a revisar y a volver atrás. |
| 8 | Pide de forma directa | La receta de un buen pedido y 4 preguntas para practicar. |
| 9 | Dale reglas a tu agente | Creas tu primer `AGENTS.md` o `CLAUDE.md`. |

```bash
arranca           # sigue donde quedaste
arranca lista     # tu avance
arranca 6         # repite una lección
arranca reiniciar # empieza de cero (no toca tus carpetas)
```

## Qué agente elegir

| | Claude Code | Codex | OpenCode |
|---|---|---|---|
| Hecho por | Anthropic | OpenAI | Código abierto |
| Cuenta | Suscripción de Claude o clave de API | Plan de ChatGPT con Codex o clave de API | Gratis; usa modelos de varios proveedores |
| Instalar | `npm install -g @anthropic-ai/claude-code` | `npm install -g @openai/codex` | `npm install -g opencode-ai` |
| Instrucciones | `CLAUDE.md` | `AGENTS.md` | `AGENTS.md` |

Los precios y planes cambian seguido: revisa la página de cada uno antes de pagar.

## Después de arranca

Forma parte de una serie para aprender a desarrollar con agentes desde cero:

- [retoagente](https://github.com/victorbarrera1/retoagente): retos con corrección automática para practicar.
- [directo](https://github.com/victorbarrera1/directo): revisa tus pedidos antes de enviarlos.
- [quehizo](https://github.com/victorbarrera1/quehizo): mira qué cambió el agente y vuelve atrás sin saber git.
- [instructivo](https://github.com/victorbarrera1/instructivo): crea y revisa tus `AGENTS.md` y `CLAUDE.md`.

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md). Lo más útil: contarnos en qué lección te perdiste.

## Licencia

[MIT](LICENSE)
