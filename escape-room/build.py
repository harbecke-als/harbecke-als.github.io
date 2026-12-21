#!/usr/bin/env python3
"""Baut aus einer Raumdatei und vorlage.html die fertige Escape-Room-Seite.

Aufruf (im Hauptordner des Repositorys):
  python3 escape-room/build.py escape-room/raeume/<raum>.json
  python3 escape-room/build.py escape-room/raeume/<raum>.json --geheim /pfad/codes.json

Mit --geheim werden Codes und Weiter-Codes gehasht in die Raumdatei geschrieben.
Die Datei codes.json gehört NICHT ins Repository, denn es ist öffentlich.
Format: [{"r1": ["CODE", "WEITERCODE"], ...}, ...]  – eine Liste mit einem Eintrag je Gruppe.
"""
import argparse, hashlib, json, pathlib, re, sys

HIER = pathlib.Path(__file__).parent
sha = lambda s: hashlib.sha256(s.encode()).hexdigest()

def verschluesseln(raum, geheim):
    raum["hash"], raum["weiter"], raum["schluessel"] = [], [], []
    for g, codes in enumerate(geheim, 1):
        h, w, e = {}, {}, {}
        for r, (code, wort) in codes.items():
            pre = f"{raum['salz']}g{g}:"
            h[r] = sha(f"{pre}{r}:{code}")
            w[r] = sha(f"{pre}{r}:w:{wort}")
            key = bytes.fromhex(sha(f"{pre}k:{r}:{code}"))
            e[r] = bytes(a ^ b for a, b in zip(wort.encode("latin-1"), key)).hex()
        raum["hash"].append(h); raum["weiter"].append(w); raum["schluessel"].append(e)

def altes_css(s):
    """Ersatzfarben für Browser ohne light-dark() (Safari/iPadOS vor 17.5): vor jede
    Deklaration mit light-dark(a,b) kommt dieselbe mit a, Variablen über @supports."""
    ld = re.compile(r"light-dark\(([^,()]+),([^()]+)\)")
    var = re.compile(r"(--[a-z]+):light-dark\(([^,()]+),([^()]+)\)")
    paare = var.findall(s)
    s = re.sub(r"(?<=[;{])(background):(light-dark\([^()]+\))", lambda m: f"{m[1]}:{ld.sub(r'\1', m[2])};{m[0]}", s)
    hell = ";".join(f"{n}:{a}" for n, a, _ in paare)
    ersatz = f"@supports not (color:light-dark(red,red)){{:root{{color-scheme:light;{hell}}}}}\n"
    return s.replace("*{box-sizing", ersatz + "*{box-sizing", 1)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("raum"); ap.add_argument("--geheim")
    a = ap.parse_args()
    pfad = pathlib.Path(a.raum)
    raum = json.loads(pfad.read_text("utf-8"))
    if a.geheim:
        verschluesseln(raum, json.loads(pathlib.Path(a.geheim).read_text("utf-8")))
        pfad.write_text(json.dumps(raum, ensure_ascii=False, indent=1) + "\n", "utf-8")
    if not raum.get("hash"):
        sys.exit("Die Raumdatei enthält keine Hashes. Bitte einmal mit --geheim aufrufen.")
    s = (HIER / "vorlage.html").read_text("utf-8")
    seite = raum["seite"]
    daten = {k: v for k, v in raum.items() if k not in ("seite", "datei")}
    js = json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    ersetzen = {k.upper(): v for k, v in seite.items()}
    fehlt = set(re.findall(r"\{\{([A-Z]+)\}\}", s)) - set(ersetzen) - {"DATEN"}
    if fehlt: sys.exit(f"In 'seite' fehlen: {', '.join(sorted(fehlt))}")
    s = re.sub(r"\{\{([A-Z]+)\}\}", lambda m: js if m[1] == "DATEN" else ersetzen[m[1]], s)
    s = altes_css(s)
    ziel = HIER.parent / raum["datei"]
    ziel.write_text(s, "utf-8")
    print(f"{ziel.name}: {len(s) // 1024} KB, {len(raum['gruppen'])} Gruppen, {len(raum['raetsel'])} Rätsel")

if __name__ == "__main__":
    main()
