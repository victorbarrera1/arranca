"""Genera docs/demo.gif ejecutando comandos reales de arranca.

Uso:  pip install pillow && python scripts/demo_gif.py
"""

import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gif import grabar  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
BIN = ["node", str(RAIZ / "bin" / "arranca.js")]

if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        env = {"ARRANCA_ESTADO": str(Path(tmp) / "estado.json")}
        escenas = [
            {"cmd": "arranca", "argv": BIN, "env": env, "input": "\n2\nn\n", "ultimas": 24, "pausa": 6500},
            {"cmd": "arranca 3", "argv": [*BIN, "3"], "env": env, "input": "\n", "pausa": 4500},
            {"cmd": "arranca 8", "argv": [*BIN, "8"], "env": env, "input": "\n1\n2\n2\n2\n2\n\n", "ultimas": 24, "pausa": 5000},
            {"cmd": "arranca lista", "argv": [*BIN, "lista"], "env": env, "pausa": 4000},
        ]
        grabar(escenas, RAIZ / "docs" / "demo.gif", titulo="arranca")
