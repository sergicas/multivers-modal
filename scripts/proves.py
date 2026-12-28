#!/usr/bin/env python3
"""Totes les proves, abans de publicar: python3 scripts/proves.py

Cal Node i les eines d'Xcode (swiftc). Triga menys d'un minut i no toca el progrés desat de ningú.
"""
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
TESTS = SCRIPTS / "proves"


def run(*steps):
    """Executa les ordres una darrere l'altra i s'atura a la primera que falla."""
    out = ""
    for cmd in steps:
        try:
            done = subprocess.run(cmd, capture_output=True, text=True, timeout=240)
        except FileNotFoundError:
            return False, out + f"  ✗ no trobo «{cmd[0]}»\n"
        except subprocess.TimeoutExpired:
            return False, out + "  ✗ temps esgotat\n"
        if done.returncode:
            return False, out + done.stdout + done.stderr
        out += done.stdout
    return True, out


def main():
    build = [sys.executable, str(SCRIPTS / "build.py")]
    with tempfile.TemporaryDirectory() as tmp:
        www, player = Path(tmp) / "www", Path(tmp) / "pantalles"
        node = shutil.which("node") or "/opt/homebrew/bin/node"
        tests = {
            "Fitxers al dia i sense res d'internet": [build + ["--check"]],
            "Lògica": [[node, str(TESTS / "logica.mjs")]],
            "Missions, reptes i preguntes": [[node, str(TESTS / "dades.mjs")]],
            "Pantalles jugades amb el motor de Safari": [
                build + ["--www", str(www)],
                ["swiftc", str(TESTS / "pantalles.swift"), "-o", str(player)],
                [str(player), str(www), str(TESTS / "pantalles.js")],
            ],
        }
        with ThreadPoolExecutor() as pool:
            results = dict(zip(tests, pool.map(lambda steps: run(*steps), tests.values())))
    for name, (ok, out) in results.items():
        print(f"{'✅' if ok else '❌'} {name}")
        if out.strip() and not name.startswith("Fitxers"):
            print(out.rstrip())
        elif not ok:
            print(out.rstrip())
    failed = [name for name, (ok, _) in results.items() if not ok]
    print(f"\nHAN FALLAT {len(failed)} proves: no publiquis." if failed else "\nTot passa: es pot publicar.")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
