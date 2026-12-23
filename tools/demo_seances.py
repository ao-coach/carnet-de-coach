"""Suivi des séances dans les carnets de démonstration (FR et EN), v4.2.0, étendu en v4.4.0.

Ajoute, pour Léa GARNIER (cliente en cours, séances 5 à 7) et Sophie LEMAIRE :
accords, engagements, pistes à explorer, auto-modélisation, notes d'entretien
avec titres et repliables, et deux notes de supervision libres (l'une déjà vue
en supervision). Depuis la 4.4.0 : journal des engagements, versions de la
modélisation globale, « Ce qui a changé », focus et plan de session. Tous les noms sont fictifs.

Relançable sans effet de bord : les éléments sont réécrits à chaque passage
(identifiants fixes « demo-… »).

Usage :
    python tools/demo_seances.py
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = {"fr": ROOT / "app" / "carnet-demo.json", "en": ROOT / "app" / "carnet-demo-en.json"}

LEA, SOPHIE = 9, 1
S5, S6, S7, SUP = 241, 243, 245, 263  # séances 5, 6, 7 de Léa ; supervision du 6 octobre

TRAME = (
    "Durée de la séance et heure de fin\nConfidentialité\nObjectif de la séance : qu'est-ce que tu veux en repartir ?\n"
    "Rôles : tu choisis le sujet, je pose les questions\nEn fin de séance : un engagement concret",
    "Session length and end time\nConfidentiality\nGoal of the session: what do you want to leave with?\n"
    "Roles: you choose the topic, I ask the questions\nAt the end: one concrete commitment",
)
ACC_LEA = (TRAME[0] + "\nContrat de 8 séances : il en reste une, on prépare la suite", TRAME[1] + "\n8-session contract: one left, let's prepare what comes next")

NOTES = {
    S7: (
        "# Séance 7\nSujet : préparer l'entretien avec son N+1.\n▸ ## Ce qu'elle a dit du N+1\n  « Il ne me laisse jamais finir. »\n"
        "  - coupe la parole en réunion\n  - ne répond pas à ses mails\n  ▸ Mon hypothèse\n    La même scène qu'avec son père ?\n"
        "▾ ## Ressenti de fin\n  Plus légère, veut agir cette semaine.\n---\n**Prochaine fois** : revenir sur « je dois tout porter ».",
        "# Session 7\nTopic: preparing the conversation with her manager.\n▸ ## What she said about her manager\n  “He never lets me finish.”\n"
        "  - interrupts her in meetings\n  - does not answer her emails\n  ▸ My hypothesis\n    The same scene as with her father?\n"
        "▾ ## How she felt at the end\n  Lighter, wants to act this week.\n---\n**Next time**: come back to “I have to carry everything”.",
    ),
    S6: (
        "▸ Équilibre des temps de vie\n  Exploré : elle protège désormais ses mercredis.\n---\nCe qu'elle veut : être entendue en réunion.",
        "▸ Work-life balance\n  Explored: she now protects her Wednesdays.\n---\nWhat she wants: to be heard in meetings.",
    ),
}

# (id, k, fr, en, pid, eid, le, st, extra)
ITEMS = [
    ("demo-e1", "eng", "Tenir un journal des réunions où elle se tait", "Keep a log of the meetings where she stays silent", LEA, S5, "2026-09-26", "termine", {"j": [(S6, "termine", "Tenu dix jours : elle se tait surtout quand son N+1 est là", "Kept for ten days: she mostly goes silent when her manager is there")], "clos": "2026-10-13", "cid": S6}),
    ("demo-e2", "eng", "Demander un entretien de recadrage à son N+1", "Ask her manager for a one-to-one to reset expectations", LEA, S6, "2026-10-13", "cours", {"j": [(S7, "cours", "Mail envoyé, pas encore de réponse", "Email sent, no answer yet")]}),
    ("demo-e3", "eng", "Écrire les trois points à dire au N+1 avant jeudi", "Write down the three points to tell her manager before Thursday", LEA, S7, "2026-10-26", "nondem", {}),
    ("demo-e4", "eng", "Lui envoyer la fiche « Demander un entretien »", "Send her the “Asking for a one-to-one” sheet", LEA, S7, "2026-10-26", "nondem", {"moi": True}),
    ("demo-p1", "piste", "Équilibre des temps de vie", "Work-life balance", LEA, S5, "2026-09-26", "exploree", {"clos": "2026-10-13", "cid": S6}),
    ("demo-p2", "piste", "Son rapport à l'autorité", "Her relationship with authority", LEA, S6, "2026-10-13", "ouvert", {}),
    ("demo-p3", "piste", "« Je dois tout porter » : d'où vient cette croyance ?", "“I have to carry everything”: where does this belief come from?", LEA, S7, "2026-10-26", "ouvert", {}),
    ("demo-a1", "amel", "Moins reformuler, plus questionner", "Reframe less, ask more", LEA, S6, "2026-10-13", "vu", {"clos": "2026-10-26", "cid": S7}),
    ("demo-a2", "amel", "Laisser plus de silence après une question forte", "Leave more silence after a powerful question", LEA, S7, "2026-10-26", "ouvert", {}),
    ("demo-r1", "rea", "Reformulation du « je dois » : elle a souri, déclic visible. À refaire.", "Reframing her “I must”: she smiled, a visible shift. Do it again.", LEA, S7, "2026-10-26", "ouvert", {}),
    ("demo-d1", "diff", "Je me suis senti pris dans son urgence ; j'ai proposé une solution trop vite.", "I got caught up in her urgency and offered a solution too soon.", LEA, S7, "2026-10-26", "ouvert", {"sup": True}),
    ("demo-n1", "note", "Comment poser une limite quand une cliente m'écrit entre les séances ?", "How do I set a boundary when a client messages me between sessions?", None, None, "2026-11-02", "ouvert", {"sup": True}),
    ("demo-n2", "note", "Est-ce que je propose des outils trop vite en séance 1 ?", "Do I offer tools too early in session 1?", None, None, "2026-09-30", "ouvert", {"sup": True, "sid": SUP}),
]
RETOUR = ("demo-n2", "Rester dans l'exploration jusqu'à la séance 2.", "Stay in exploration until session 2.")
# champs de saisie de la 4.4.0 : (fr, en)
CHAMPS = {
    S6: {"chg": ("« J'ai dit non à une réunion du mercredi, et rien ne s'est écroulé. »", "“I said no to a Wednesday meeting, and nothing fell apart.”")},
    S7: {
        "chg": ("Elle prend la parole en premier dans une réunion sur deux.", "She now speaks first in one meeting out of two."),
        "focus": ("- Moins reformuler, plus questionner\n- Rester dans son rythme", "- Reframe less, ask more\n- Stay at her pace"),
        "plan": ("Revenir sur le journal des réunions\nPréparer l'entretien avec le N+1", "Go back over the meeting log\nPrepare the conversation with her manager"),
    },
}
FOC = {S7: [(("Moins reformuler, plus questionner", "Reframe less, ask more"), 2, ("Trois questions de suite sans reformuler", "Three questions in a row without reframing")),
            (("Rester dans son rythme", "Stay at her pace"), 1, ("J'ai accéléré à la fin", "I sped up at the end"))]}
GLOB = [
    ("demo-g1", S6, "# Fil rouge\nÊtre entendue sans devoir tout porter.\n\n## Croyances\n- « Si je ne le fais pas, personne ne le fera »",
     "# Common thread\nBeing heard without having to carry everything.\n\n## Beliefs\n- “If I don't do it, nobody will”"),
    ("demo-g2", S7, "# Fil rouge\nÊtre entendue sans devoir tout porter.\n\n## Croyances\n- « Si je ne le fais pas, personne ne le fera »\n- « Je dois tout porter »\n\n▸ ## Ses mots\n  - « ça me serre » : quand elle se tait\n  - « je respire » : quand elle a posé une limite\n---\n**Ressource** : ses mercredis protégés",
     "# Common thread\nBeing heard without having to carry everything.\n\n## Beliefs\n- “If I don't do it, nobody will”\n- “I have to carry everything”\n\n▸ ## Her words\n  - “it tightens”: when she stays silent\n  - “I can breathe”: when she has set a boundary\n---\n**Resource**: her protected Wednesdays"),
]
SOPHIE_ENG = ("demo-e9", "Préparer son pitch pour le comité de direction", "Prepare her pitch for the leadership committee")


def main():
    for lang, path in FILES.items():
        i = 0 if lang == "fr" else 1
        d = json.loads(path.read_text(encoding="utf-8"))
        E = {e["id"]: e for e in d["entrees"]}
        d["config"]["accords"] = TRAME[i]
        lea = next(p for p in d["personnes"] if p["id"] == LEA)
        lea["accords"] = ACC_LEA[i]
        for eid, txt in NOTES.items():  # ajoutées après les notes existantes, une seule fois
            old = E[eid].get("notes", "")
            if txt[i] not in old:
                E[eid]["notes"] = (old.rstrip() + "\n---\n" if old.strip() else "") + txt[i]
        E[S7]["accords"] = ACC_LEA[i]
        for eid, ch in CHAMPS.items():
            for k, v in ch.items():
                E[eid][k] = v[i]
        for eid, fo in FOC.items():
            E[eid]["foc"] = [{"t": t[i], "r": n, "c": c[i]} for (t, n, c) in fo]
        d["globales"] = [g for g in d.get("globales", []) if not str(g.get("id", "")).startswith("demo-")] + [
            {"id": gid, "pid": LEA, "eid": q, "d": E[q]["date"], "t": t[i], "maj": E[q]["date"] + "T18:00:00.000Z"} for (gid, q, *t) in GLOB]
        L = [x for x in d.get("suivi", []) if not str(x.get("id", "")).startswith("demo-")]
        for (iid, k, fr, en, pid, eid, le, st, extra) in ITEMS:
            extra = dict(extra)
            if k == "eng":
                extra["j"] = [{"eid": q, "d": E[q]["date"], "st": s2, "c": c[i], "maj": E[q]["date"] + "T18:00:00.000Z"} for (q, s2, *c) in extra.get("j", [])]
            L.append({"id": iid, "k": k, "t": (fr, en)[i], "pid": pid, "eid": eid, "le": le, "st": st, **extra, "maj": le + "T18:00:00.000Z"})
        last_s = max((e for e in d["entrees"] if e.get("pid") == SOPHIE and e["type"] == "session"), key=lambda e: e["date"])
        L.append({"id": SOPHIE_ENG[0], "k": "eng", "t": SOPHIE_ENG[1 + i], "pid": SOPHIE, "eid": last_s["id"], "le": last_s["date"], "st": "nondem", "j": [], "maj": last_s["date"] + "T18:00:00.000Z"})
        d["suivi"] = L
        sup = E[SUP]
        sup["retours"] = [r for r in sup.get("retours", []) if r.get("si") != RETOUR[0]] + [{"si": RETOUR[0], "t": RETOUR[1 + i]}]
        path.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
        print(f"{path.relative_to(ROOT)} : {len(L)} éléments de suivi, notes de {len(NOTES)} séances")


if __name__ == "__main__":
    main()
