"""Annuaire des professionnels dans les carnets de démonstration (FR et EN), v4.3.0.

Donne une fiche pro (p.pro : métiers, approches, thématiques, affinités) à quatre personnes
existantes, ajoute quatre professionnels sans saisie (cercle « Professionnels de l'accompagnement »)
et une dizaine d'orientations datées (DB.orient), envoyées et reçues. « Leadership » reste
volontairement sans professionnel : c'est le trou que montre la vue Thématique du Réseau.
Tous les noms sont fictifs.

Relançable sans effet de bord : les valeurs sont écrites telles quelles à chaque passage.

Usage :
    python tools/demo_annuaire.py
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = {"fr": ROOT / "app" / "carnet-demo.json", "en": ROOT / "app" / "carnet-demo-en.json"}

# libellés (fr, en) ; les problématiques de la démo sont reprises telles quelles
T = {
    "coach": ("Coach", "Coach"), "superv": ("Superviseur", "Supervisor"), "psy": ("Psychologue", "Psychologist"),
    "hypno": ("Hypnothérapeute", "Hypnotherapist"), "couple": ("Thérapeute de couple", "Couples therapist"),
    "sophro": ("Sophrologue", "Sophrologist"), "kine": ("Kinésithérapeute", "Physiotherapist"),
    "os": ("Orienté solution", "Solution-focused"), "tcc": ("TCC", "CBT"), "erick": ("Hypnose ericksonienne", "Ericksonian hypnosis"),
    "attach": ("Thérapie de l'attachement", "Attachment therapy"), "syst": ("Systémique", "Systemic"), "pnl": ("PNL", "NLP"),
    "relax": ("Relaxation", "Relaxation"),
    "conf": ("Confiance en soi", "Self-confidence"), "legit": ("Légitimité", "Legitimacy"), "poste": ("Prise de poste", "New role"),
    "conflits": ("Gestion des conflits", "Conflict management"), "stress": ("Stress", "Stress"), "burn": ("Burn-out", "Burnout"),
    "phob": ("Phobies", "Phobias"), "imp": ("Syndrome de l'imposteur", "Impostor syndrome"), "couplet": ("Couple", "Relationships"),
    "sommeil": ("Sommeil", "Sleep"), "anx": ("Anxiété", "Anxiety"), "dos": ("Douleurs de dos", "Back pain"),
}
CERCLE = ("Professionnels de l'accompagnement", "Helping professionals")

# identifiant -> (quoi fr, quoi en, métiers, approches, thématiques, affinités, pourquoi fr, pourquoi en)
PRO = {
    12: ("Supervision de coachs et coaching de dirigeants", "Supervision of coaches and executive coaching",
         ["superv", "coach"], ["syst"], ["poste", "conflits"], {"a": 5, "c": 3, "p": 4},
         "Pour un dirigeant qui veut un coach plus expérimenté que moi.", "For an executive who wants a more experienced coach than me."),
    19: ("Coach de jeunes managers, en individuel", "Coach for young managers, one to one",
         ["coach"], ["os", "pnl"], ["conf", "imp", "poste"], {"a": 4, "c": 4, "p": 5},
         "Même école que moi, très bonne sur le syndrome de l'imposteur.", "Same school as me, very good on impostor syndrome."),
    25: ("Kinésithérapeute, cabinet de quartier", "Physiotherapist, local practice",
         ["kine"], ["relax"], ["stress", "dos"], {"a": 2, "c": 4, "p": 4},
         "Quand le stress passe par le corps.", "When stress shows in the body."),
    26: ("Coach d'équipes, en formation de superviseure", "Team coach, training as a supervisor",
         ["coach"], ["syst"], ["conflits"], {"a": 4, "c": 3, "p": 3}, "", ""),
}
# nouveaux professionnels, sans saisie : id -> (nom fr, nom en, titre fr, titre en, métiers, approches, thématiques, affinités, pourquoi fr, pourquoi en)
NEW = {
    30: ("Aline ROUSSEAU", "Aline ROUSSEAU", "Psychologue clinicienne", "Clinical psychologist",
         ["psy"], ["tcc"], ["anx", "burn", "conf"], {"a": 3, "c": 5, "p": 4},
         "Pour ce qui relève du soin : épuisement, anxiété installée.", "For what calls for care: exhaustion, settled anxiety."),
    31: ("Bruno LEFÈVRE", "Bruno LEFEVRE", "Hypnothérapeute", "Hypnotherapist",
         ["hypno"], ["erick"], ["phob", "conf", "sommeil"], {"a": 3, "c": 5, "p": 3},
         "Très clair sur ce qu'il ne prend pas ; rappelle sous 48 h.", "Very clear about what he does not take on; calls back within 48 hours."),
    32: ("Céline MOREAU", "Celine MOREAU", "Thérapeute de couple", "Couples therapist",
         ["couple", "psy"], ["attach", "syst"], ["couplet", "conflits"], {"a": 4, "c": 5, "p": 3}, "", ""),
    33: ("David NGUYEN", "David NGUYEN", "Sophrologue", "Sophrologist",
         ["sophro"], ["relax"], ["stress", "sommeil"], {"a": 3, "c": 4, "p": 2}, "", ""),
}
# orientations : (id, date, sens, pro, qui, initiales, thématique, commentaire fr, commentaire en)
ORI = [
    (1, "2025-11-18", "env", 31, None, "M. T.", "phob", "Peur de l'avion, hors coaching", "Fear of flying, outside coaching"),
    (2, "2026-01-22", "env", 30, 5, None, "burn", "Épuisement : le soin d'abord", "Exhaustion: care first"),
    (3, "2026-02-10", "recu", 30, None, None, None, "Une cadre qui veut reprendre confiance après un arrêt", "A manager who wants to regain confidence after sick leave"),
    (4, "2026-03-05", "env", 19, None, "R. P.", "imp", "Trop proche de mon réseau pour que je l'accompagne", "Too close to my network for me to coach"),
    (5, "2026-04-14", "env", 32, 8, None, "conflits", "Le conflit est aussi à la maison", "The conflict is also at home"),
    (6, "2026-05-20", "recu", 19, None, "C. D.", None, "", ""),
    (7, "2026-06-02", "env", 12, 15, None, "poste", "Veut un coach qui a dirigé", "Wants a coach who has led"),
    (8, "2026-07-08", "recu", 31, None, None, "conf", "Prise de parole, après ses séances d'hypnose", "Public speaking, after his hypnosis sessions"),
    (9, "2026-09-16", "env", 33, None, None, "stress", "", ""),
    (10, "2026-10-21", "env", 19, 1, None, "legit", "Pour un groupe de pairs, en plus de nos séances", "For a peer group, alongside our sessions"),
    (11, "2026-10-29", "recu", 12, None, "S. B.", "poste", "Un directeur d'usine", "A plant director"),
]


def pro_obj(i, quoi, met, app, th, aff, why):
    o = {"on": True, "quoi": quoi, "met": [T[k][i] for k in met], "app": [T[k][i] for k in app], "th": [T[k][i] for k in th], "aff": aff}
    if why:
        o["why"] = why
    return o


def main():
    for lang, path in FILES.items():
        i = 0 if lang == "fr" else 1
        d = json.loads(path.read_text(encoding="utf-8"))
        P = {p["id"]: p for p in d["personnes"]}
        for pid, (qf, qe, met, app, th, aff, wf, we) in PRO.items():
            P[pid]["pro"] = pro_obj(i, (qf, qe)[i], met, app, th, aff, (wf, we)[i])
        for pid, (nf, ne, tf, te, met, app, th, aff, wf, we) in NEW.items():
            p = P.get(pid) or {"id": pid}
            p.update({"nom": (nf, ne)[i], "titre": (tf, te)[i], "cercles": [CERCLE[i]], "proximite": "occasionnel", "rythme": 6,
                      "pro": pro_obj(i, (tf, te)[i], met, app, th, aff, (wf, we)[i])})
            if pid not in P:
                d["personnes"].append(p)
        d["orient"] = []
        for oid, date, sens, pro, qui, lib, th, cf, ce in ORI:
            o = {"id": oid, "date": date, "sens": sens, "pro": pro, "qui": qui}
            if lib:
                o["lib"] = lib
            if th:
                o["th"] = T[th][i]
            if (cf, ce)[i]:
                o["com"] = (cf, ce)[i]
            d["orient"].append(o)
        d.setdefault("supprimes", {})["o"] = {}
        path.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
        print(f"{path.relative_to(ROOT)} : {len(PRO) + len(NEW)} professionnels, {len(ORI)} orientations")


if __name__ == "__main__":
    main()
