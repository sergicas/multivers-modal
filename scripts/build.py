#!/usr/bin/env python3
"""Genera els fitxers que surten del codi font. Només cal el Python que porta Xcode.

  python3 scripts/build.py              refà js/bundle.js, la marca de versió d'index.html i el
                                        dossier d'auditoria (cal fer-ho abans de publicar la web)
  python3 scripts/build.py --check      falla si res d'això no està al dia, si falta un fitxer
                                        o si la pàgina carrega res d'internet
  python3 scripts/build.py --www CARPETA  crea la web completa per a l'app d'iPhone
                                        (Xcode ho fa sol en compilar)
"""
import datetime
import hashlib
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# L'ordre importa: cada mòdul només fa servir els anteriors.
MODULES = ["sound", "logic-engine", "graph-view", "practice", "missions-data", "app"]
BUNDLE = ROOT / "js" / "bundle.js"
INDEX = ROOT / "index.html"
DOSSIER = ROOT / "AUDITORIA.md"
DOSSIER_COPY = ROOT / "auditoria.txt"  # la mateixa cosa, amb el nom que es pot obrir des de la web
STAMP = re.compile(r"Versió del (\d\d\.\d\d\.\d{4}) · ([0-9a-f]{6})")
# La marca també va a l'adreça del CSS i del JS: així el navegador no en fa servir mai de vells.
LINKS = re.compile(r'"(css/styles\.css|js/bundle\.js)(?:\?v=[0-9a-f]*)?"')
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


def stamp_index(bundle):
    """index.html amb la marca de versió: la data i un codi que surt del contingut de l'app."""
    page = read(INDEX)
    found = STAMP.findall(page)
    if len(found) != 1:
        sys.exit("error: index.html ha de tenir una sola marca «Versió del DD.MM.AAAA · codi»")
    date, old_code = found[0]
    digest = hashlib.sha256(LINKS.sub(r'"\1"', STAMP.sub("", page)).encode("utf-8"))
    digest.update(bundle.encode("utf-8"))
    for path in sorted([*(ROOT / "css").rglob("*"), *(ROOT / "assets").rglob("*")]):
        if path.is_file() and path.name != ".DS_Store":
            digest.update(path.relative_to(ROOT).as_posix().encode("utf-8") + path.read_bytes())
    code = digest.hexdigest()[:6]
    if code != old_code:
        date = datetime.date.today().strftime("%d.%m.%Y")
    return LINKS.sub(rf'"\1?v={code}"', STAMP.sub(f"Versió del {date} · {code}", page))


def make_dossier(path, generated):
    """El dossier porta una còpia de cada fitxer font: es refà a partir dels fitxers d'ara."""
    def section(match):
        source = ROOT / match[2]
        text = generated.get(source) or read(source)
        return match[1] + text.strip("\n") + match[4]

    text = re.sub(r"(### Fitxer: `([^`]+)`\n```\w+\n)(.*?)(\n```\n)", section, read(path), flags=re.S)
    date, code = STAMP.search(generated[INDEX]).groups()
    return re.sub(r"(?m)^- \*\*Versió:\*\* .*$", f"- **Versió:** {date} · {code}", text)


def generate(bundle):
    """Tots els fitxers que surten d'uns altres: {camí: contingut que ha de tenir}."""
    generated = {BUNDLE: bundle, INDEX: stamp_index(bundle)}
    dossier = make_dossier(DOSSIER, generated)
    return {**generated, DOSSIER: dossier, DOSSIER_COPY: dossier}


def stale(generated):
    return [str(path.relative_to(ROOT)) for path, text in generated.items()
            if not path.exists() or read(path) != text]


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


def make_www(dest, bundle, index):
    # Només s'esborra una carpeta anomenada «www», per no buidar-ne cap altra per error.
    if dest.name != "www" or dest.is_symlink():
        sys.exit(f"error: la carpeta de destinació s'ha de dir «www»: {dest}")
    if dest.exists():
        shutil.rmtree(dest)
    ignore = shutil.ignore_patterns(".DS_Store")
    (dest / "js").mkdir(parents=True)
    (dest / "index.html").write_bytes(index.encode("utf-8"))
    shutil.copytree(ROOT / "css", dest / "css", ignore=ignore)
    shutil.copytree(ROOT / "assets", dest / "assets", ignore=ignore)
    (dest / "js" / "bundle.js").write_bytes(bundle.encode("utf-8"))
    check_files(dest, bundle)


def main(args):
    bundle = make_bundle()
    check_files(ROOT, bundle)
    generated = generate(bundle)
    old = stale(generated)
    if not args:
        for path, text in generated.items():
            path.write_bytes(text.encode("utf-8"))
        print(f"Refet: {', '.join(old)}" if old else "Ja estava tot al dia")
        print(STAMP.search(generated[INDEX])[0])
    elif args == ["--check"]:
        if old:
            sys.exit(f"error: no està al dia: {', '.join(old)}; executa python3 scripts/build.py")
        print("Tot està al dia")
    elif len(args) == 2 and args[0] == "--www":
        make_www(Path(args[1]).absolute(), bundle, generated[INDEX])
        if old:
            print(f"warning: no està al dia: {', '.join(old)}; l'app sí, però la web pública no. "
                  "Executa python3 scripts/build.py")
        print(f"www generada a {args[1]}")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
