"""Termes d'anonymisation fictifs dans les carnets de démonstration (FR et EN), v4.6.0.

Léa GARNIER a déjà son nom et son manager ; Karim, Nantes et Nova Conseil restent
volontairement « À vérifier », pour que la visite montre comment les ajouter.
Tout est inventé. Relançable sans effet de bord. Usage : python tools/demo_termes.py
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
LE = "2026-11-02T18:00:00.000Z"


def main():
    for name in ("carnet-demo.json", "carnet-demo-en.json"):
        path = ROOT / "app" / name
        d = json.loads(path.read_text(encoding="utf-8"))
        pid = next(e["pid"] for e in d["entrees"] if e["id"] == 245)
        p = next(x for x in d["personnes"] if x["id"] == pid)
        prenom, nom = p["nom"].split(" ", 1)
        nom = nom.title()
        p["anon"] = {"v": 2, "e": [
            {"m": "[Client]", "f": [prenom, nom, f"{prenom} {nom}"], "c": 1, "d": LE},
            {"m": "[Manager]", "f": ["Bertrand"], "d": LE},
        ], "i": [], "x": {}}
        path.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
        print(f"{path.relative_to(ROOT)} : termes de {p['nom']}")


if __name__ == "__main__":
    main()
