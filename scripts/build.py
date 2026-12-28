#!/usr/bin/env python3
"""Genera els fitxers que surten del codi font. Només cal el Python que porta Xcode.

  python3 scripts/build.py              refà js/bundle.js (cal fer-ho abans de publicar la web)
  python3 scripts/build.py --check      falla si js/bundle.js no està al dia
                                        o si la pàgina carrega res d'internet
  python3 scripts/build.py --www CARPETA  crea la web completa per a l'app d'iPhone
                                        (Xcode ho fa sol en compilar)
"""
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# L'ordre importa: cada mòdul només fa servir els anteriors.
MODULES = ["sound", "logic-engine", "graph-view", "practice", "missions-data", "app"]
BUNDLE = ROOT / "js" / "bundle.js"
IMPORT = re.compile(r"^import[\s\S]*?from\s*['\"]\./([\w-]+)\.js['\"];\n", re.M)


def read(path):
    return path.read_bytes().decode("utf-8")


def make_bundle():
    out = '(function() {\n"use strict";\n\n'
    done = set()
    for name in MODULES:
        source = read(ROOT / "js" / f"{name}.js")
        missing = set(IMPORT.findall(source)) - done
        if missing:
            sys.exit(f"error: js/{name}.js importa {sorted(missing)}, que no va abans a MODULES")
        source = re.sub(r"^export ", "", IMPORT.sub("", source), flags=re.M)
        if re.search(r"^(import|export)\b", source, re.M):
            sys.exit(f"error: js/{name}.js té un import o export que build.py no sap convertir")
        out += f"// ===== js/{name}.js =====\n{source}\n\n"
        done.add(name)
    return out + "})();\n"


def bundle_is_current(bundle):
    return BUNDLE.exists() and read(BUNDLE) == bundle


def check_files(base, bundle):
    """Tot el que carrega la pàgina ha de ser un fitxer local que existeixi."""
    page = read(base / "index.html")
    refs = re.findall(r'<(?:link|script|img)\b[^>]*?\b(?:src|href)="([^"#?]+)', page)
    refs += re.findall(r"['\"](assets/[^'\"?#]+)['\"]", bundle)
    for css in sorted((base / "css").glob("*.css")):
        for ref in re.findall(r"url\(\s*['\"]?([^'\")?#]+)", read(css)):
            refs.append(ref if re.match(r"[a-z]+:|//", ref) else f"css/{ref}")
    for ref in refs:
        if ref.startswith("data:"):
            continue
        if re.match(r"[a-z]+:|//", ref):
            sys.exit(f"error: la pàgina carrega un fitxer d'internet: {ref}")
        if not (base / ref).is_file():
            sys.exit(f"error: falta el fitxer {ref}")


def make_www(dest, bundle):
    # Només s'esborra una carpeta anomenada «www», per no buidar-ne cap altra per error.
    if dest.name != "www" or dest.is_symlink():
        sys.exit(f"error: la carpeta de destinació s'ha de dir «www»: {dest}")
    if dest.exists():
        shutil.rmtree(dest)
    ignore = shutil.ignore_patterns(".DS_Store")
    (dest / "js").mkdir(parents=True)
    shutil.copy(ROOT / "index.html", dest)
    shutil.copytree(ROOT / "css", dest / "css", ignore=ignore)
    shutil.copytree(ROOT / "assets", dest / "assets", ignore=ignore)
    (dest / "js" / "bundle.js").write_bytes(bundle.encode("utf-8"))
    check_files(dest, bundle)


def main(args):
    bundle = make_bundle()
    check_files(ROOT, bundle)
    if not args:
        BUNDLE.write_bytes(bundle.encode("utf-8"))
        print("js/bundle.js refet")
    elif args == ["--check"]:
        if not bundle_is_current(bundle):
            sys.exit("error: js/bundle.js no està al dia; executa python3 scripts/build.py")
        print("js/bundle.js està al dia")
    elif len(args) == 2 and args[0] == "--www":
        make_www(Path(args[1]).absolute(), bundle)
        if not bundle_is_current(bundle):
            print("warning: js/bundle.js no està al dia; l'app sí, però la web pública no. "
                  "Executa python3 scripts/build.py")
        print(f"www generada a {args[1]}")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
