"""Générateur des carnets de démonstration (FR et EN) au format 3.0.0 : XP de pratique.

Part des carnets existants (Camille Martin, personnes, cercles, recommandations,
contacts réseau, saisies, actions : tout est gardé) et produit les données XP :
  - compétence « Facultés commerciales » / « Sales skills » (identifiant fc) ;
  - e.xp de chaque saisie qui rapporte des XP (10 min = 1 XP × multiplicateur fixe :
    séance et conversation ×2, supervision ×3, débrief ×1 ; arrondi au plus proche),
    environ 60 % sur le focus, le reste sur une ou deux autres compétences
    (tirées au hasard, graine = identifiant de la saisie) ;
  - XP de Facultés commerciales (0 à 5) et commentaire sur chaque rencontre réseau,
    invitation et proposition, avec une aisance qui progresse au fil des mois ;
  - deux transferts dans l'historique ;
  - deux saisies récentes laissées à répartir (visibles avec le module compétences) ;
  - tous les modules activés (3.2.0) ;
  - version_schema 4, plus aucune note de 1 à 5 (ni ais, ni ais_v2) ;
  - 3.5.0 : une seule catégorie « Pratique délibérée » (l'ancien objectif « Pratiquer délibérément »
    est renommé, ses actions en cours reçoivent leur action de bibliothèque, comme catPdMerge) ;
  - 3.5.0 : chaque action de la bibliothèque a son action dans le plan (comme planLink) : créées
    ici, plus écrites à la main ;
  - 3.5.0 : expérience d'avant l'outil déclarée pour 2025 (pratique de la certification), volumes par
    année, XP laissés à répartir (comme avSync).
Tous les noms sont fictifs.

Déterministe et relançable : chaque valeur dépend de l'identifiant de la saisie,
jamais des XP déjà présents.

Usage :
    python tools/demo_xp.py
"""
import json
import pathlib
import random

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = {"fr": ROOT / "app" / "carnet-demo.json", "en": ROOT / "app" / "carnet-demo-en.json"}

MULT = {"session": 2, "conversation": 2, "supervision": 3, "debrief": 1}
COM = ("reseau", "invitation", "proposition")
FC = {"fr": "Facultés commerciales", "en": "Sales skills"}
FOCUS = "m3"

# commentaires des Facultés commerciales, du plus difficile (0-1) au plus aisé (4-5)
COMS = {
    "fr": {
        "bas": [
            "Difficile de parler de mon métier sans me justifier ; j'ai changé de sujet trop vite.",
            "J'ai hésité à proposer une conversation, j'ai laissé passer le moment.",
            "Mal à l'aise quand on m'a demandé mes tarifs : réponse floue.",
            "Je me suis surtout écouté parler ; peu de questions sur ses enjeux.",
        ],
        "moyen": [
            "Facile de créer le lien ; plus difficile de proposer la suite clairement.",
            "J'ai posé de bonnes questions, mais j'ai trop expliqué le coaching.",
            "L'invitation est sortie naturellement, la relance un peu moins.",
            "À l'aise sur le fond, encore hésitant au moment de conclure.",
        ],
        "haut": [
            "Invitation faite simplement, sans rien vendre : il a dit oui tout de suite.",
            "J'ai annoncé mon prix calmement et laissé le silence faire son travail.",
            "Conversation fluide, curiosité sincère ; la proposition est venue d'elle.",
            "J'ai demandé une recommandation sans gêne : deux noms en retour.",
        ],
    },
    "en": {
        "bas": [
            "Hard to talk about my work without justifying myself; I changed the subject too fast.",
            "I hesitated to offer a conversation and let the moment pass.",
            "Uneasy when asked about my rates: a vague answer.",
            "I mostly listened to myself talk; few questions about their challenges.",
        ],
        "moyen": [
            "Easy to build rapport; harder to suggest a clear next step.",
            "I asked good questions, but over-explained coaching.",
            "The invitation came naturally, the follow-up less so.",
            "At ease on substance, still hesitant when it came to closing.",
        ],
        "haut": [
            "Invitation made simply, without selling anything: an immediate yes.",
            "I stated my price calmly and let the silence do its work.",
            "Smooth conversation, genuine curiosity; the proposal came from them.",
            "I asked for a referral without awkwardness: two names in return.",
        ],
    },
}
TRANSFERTS = {
    "fr": [
        {"id": 1, "date": "2026-03-20", "de": "m1", "vers": "m3", "xp": 20, "motif": "L'atteinte de l'objectif passait surtout par mes questions"},
        {"id": 2, "date": "2026-09-28", "de": "m5", "vers": "m2", "xp": 12, "motif": "Supervision : c'était de l'écoute, pas de la présence"},
    ],
    "en": [
        {"id": 1, "date": "2026-03-20", "de": "m1", "vers": "m3", "xp": 20, "motif": "Reaching the goal came mostly from my questions"},
        {"id": 2, "date": "2026-09-28", "de": "m5", "vers": "m2", "xp": 12, "motif": "Supervision: it was listening, not presence"},
    ],
}


# 3.5.0 : catégorie et lien plan d'action ↔ bibliothèque (mêmes règles que catPdMerge et planLink dans l'application)
PD_OLD = {"fr": "Pratiquer délibérément", "en": "Practise deliberately"}
PCAT = {"fr": "Pratique délibérée", "en": "Deliberate practice"}
L2P = {"cours": "encours", "pause": "pause", "acquise": "realisee"}
LINK_DATE = "2026-10-01"
# 3.5.0 : expérience d'avant l'outil (mêmes clés que l'application : AVK)
AVK = ["h", "delib", "suph", "ses", "conv", "pers", "sup", "inv", "prop", "cli", "ca"]
AVANT = {"2025": {"h": 45, "delib": 20, "suph": 6, "ses": 30, "pers": 6}}


def add_days(s, n):
    import datetime
    return (datetime.date.fromisoformat(s) + datetime.timedelta(days=n)).isoformat()


def cat_pd(lang, d):
    old, lab = PD_OLD[lang], PCAT[lang]
    for p in d["priorites"]:
        if p.get("o") == old:
            p["o"] = lab
    lib = d["pd"]["lib"]
    nc = sum(1 for l in lib if l.get("st") == "cours" and not l.get("horsPlan"))
    for a in d["actions"]:
        if a.get("p") != old:
            continue
        a["p"] = lab
        if a.get("lib") is not None or a.get("s") not in ("encours", "pause"):
            continue
        st = "cours" if a["s"] == "encours" else "pause"
        if st == "cours":
            if nc >= 3:
                st, a["s"] = "pause", "pause"
            else:
                nc += 1
        lid = "cp%s" % a["id"]
        if not any(str(l.get("id")) == lid for l in lib):
            lib.append({"id": lid, "a": a.get("a", ""), "mid": None, "types": ["conversation", "session"], "st": st,
                        "cree": LINK_DATE, "maj": LINK_DATE + "T18:00:00.000Z"})
        a["lib"] = lid
    d["prefs"]["cat_pd"] = 1


def plan_link(lang, d):
    lib = [l for l in d["pd"]["lib"] if l.get("id") is not None]
    ids = {str(l["id"]) for l in lib}
    # actions liées à une action de bibliothèque disparue : retirées
    d["actions"] = [a for a in d["actions"] if a.get("lib") is None or str(a["lib"]) in ids]
    used = {a["id"] for a in d["actions"]}
    for k, l in enumerate(lib):
        if l.get("horsPlan"):
            continue
        st = l.get("st") if l.get("st") in L2P else "pause"
        a = next((x for x in d["actions"] if str(x.get("lib")) == str(l["id"])), None)
        if a is None:
            nid = 101 + k
            while nid in used:
                nid += 1
            used.add(nid)
            a = {"id": nid, "p": PCAT[lang], "a": l.get("a", ""), "d": "", "r": "", "s": L2P[st], "lib": l["id"],
                 "maj": l.get("maj") or LINK_DATE + "T18:00:00.000Z"}
            d["actions"].append(a)
        else:
            a["p"] = PCAT[lang] if a.get("p") not in (PCAT[lang],) else a["p"]
            a["a"] = l.get("a", "")
            a["s"] = L2P[st]


def experience(d):
    ent = sorted(e["date"] for e in d["entrees"])
    a = {"mode": "an", "depuis": min(AVANT), "annees": {y: dict(v) for y, v in AVANT.items()}}
    for k in AVK:
        s = sum(v.get(k, 0) for v in AVANT.values())
        if s:
            a[k] = s
    y = max(AVANT)
    first = next((x for x in ent if x.startswith(y)), None)
    a["date"] = add_days(first, -1) if first else y + "-12-31"
    d["coach"]["avant"] = a


def budget(e):
    return round_half_up((e.get("dur") or 0) / 10) * MULT.get(e["type"], 0)


def round_half_up(x):
    # identique à Math.round en JavaScript pour les valeurs positives
    return int(x + 0.5)


def build(lang, d):
    # 4.1.0 : la compétence et les saisies d'entraînement du langage d'influence sont refaites à la fin (influence) :
    # retirées d'abord, pour que la répartition des autres XP reste identique d'une exécution à l'autre
    d["config"]["metriques"] = [m for m in d["config"]["metriques"] if m.get("id") != INF_MID]
    d["entrees"] = [e for e in d["entrees"] if e.get("type") != "entrainement"]
    mets = d["config"]["metriques"]
    if not any(m.get("fc") for m in mets):
        mets.append({"id": "fc", "l": FC[lang], "actif": True, "fc": True, "min": "", "max": ""})
    ids = [m["id"] for m in mets if not m.get("fc") and m.get("actif")]
    d["pd"]["focus"] = [FOCUS]
    E = d["entrees"]
    dates = sorted(e["date"] for e in E)
    d0, d1 = dates[0], dates[-1]
    span = max(1, (int(d1[:4]) - int(d0[:4])) * 12 + int(d1[5:7]) - int(d0[5:7]))
    # deux saisies récentes laissées à répartir (l'une entièrement, l'autre en partie)
    recent = sorted((e for e in E if budget(e) > 0), key=lambda e: (e["date"], e["id"]))[-2:]
    open_ids = {e["id"]: k for k, e in enumerate(recent)}
    for e in E:
        e.pop("ais", None)
        e.pop("ais_v2", None)
        e.pop("xp", None)
        e.pop("fcom", None)
        rnd = random.Random(e["id"] * 7919 + 13)
        if e["type"] in COM:
            # aisance commerciale qui progresse avec les mois
            m = (int(e["date"][:4]) - int(d0[:4])) * 12 + int(e["date"][5:7]) - int(d0[5:7])
            base = 1 + 3 * m / span
            n = max(0, min(5, round_half_up(base + rnd.uniform(-1.3, 1.3))))
            if n:
                e["xp"] = {"fc": n}
            pool = COMS[lang]["bas" if n <= 1 else "moyen" if n <= 3 else "haut"]
            e["fcom"] = pool[rnd.randrange(len(pool))]
            continue
        B = budget(e)
        if not B:
            continue
        if e["id"] in open_ids:
            if open_ids[e["id"]] == 0:
                e["xp"] = {FOCUS: max(1, B // 2)}
            continue
        f = min(B, round_half_up(B * rnd.uniform(0.5, 0.7)))
        others = [k for k in ids if k != FOCUS]
        rnd.shuffle(others)
        others = others[: rnd.choice((1, 2))]
        xp = {FOCUS: f} if f else {}
        rest = B - f
        for i, k in enumerate(others):
            part = rest if i == len(others) - 1 else rest // len(others)
            if part > 0:
                xp[k] = xp.get(k, 0) + part
            rest -= part
        if xp:
            e["xp"] = xp
    d["pd"]["transferts"] = [dict(t, maj=t["date"] + "T18:00:00.000Z") for t in TRANSFERTS[lang]]
    d.setdefault("supprimes", {}).setdefault("t", {})
    d["version_schema"] = 4
    # 3.2.0 : Camille a tous les modules activés (la visite explique le menu « Mon carnet ») ;
    # simple reste écrit, cohérent avec les modules, pour une application plus ancienne
    d.setdefault("prefs", {})["modules"] = {k: True for k in ("coacher", "competences", "activite", "jeu", "influence")}
    d["prefs"]["simple"] = False
    cat_pd(lang, d)
    plan_link(lang, d)
    experience(d)
    influence(lang, d)
    return d


# 4.1.0 : langage d'influence. Citations d'auteurs du domaine public ; métaphores, histoires et sources fictives.
INF_MID = "m6"
INF_CMP = {"fr": "Langage d'influence", "en": "Language of influence"}
INF_C = [  # (FR, EN, auteur FR, auteur EN, vu)
    ("Ce n'est pas parce que les choses sont difficiles que nous n'osons pas, c'est parce que nous n'osons pas qu'elles sont difficiles.",
     "It is not because things are difficult that we do not dare; it is because we do not dare that they are difficult.", "Sénèque", "Seneca", 6),
    ("Ce qui trouble les hommes, ce ne sont pas les choses, mais les jugements qu'ils portent sur les choses.",
     "Men are disturbed not by things, but by the views they take of them.", "Épictète", "Epictetus", 5),
    ("Chaque homme porte la forme entière de l'humaine condition.", "Every man bears the whole form of the human condition.", "Montaigne", "Montaigne", 5),
    ("Rien n'est permanent, sauf le changement.", "Nothing is permanent except change.", "Héraclite", "Heraclitus", 6),
    ("Le cœur a ses raisons que la raison ne connaît point.", "The heart has its reasons which reason knows nothing of.", "Pascal", "Pascal", 4),
    ("Le bonheur de ta vie dépend de la qualité de tes pensées.", "The happiness of your life depends upon the quality of your thoughts.", "Marc Aurèle", "Marcus Aurelius", 5),
    ("Deviens ce que tu es.", "Become who you are.", "Pindare", "Pindar", 6),
    ("Il n'est point de vent favorable pour celui qui ne sait où il va.", "No wind is favourable to the one who does not know where he is going.", "Sénèque", "Seneca", 4),
]
INF_M = [
    ("Un coach, c'est un phare : il n'éclaire pas le bateau, il éclaire la côte.", "A coach is a lighthouse: it does not light the boat, it lights the coast.", "Léa Fontaine", 5),
    ("Changer, c'est comme apprendre à nager : on ne le fait pas au bord du bassin.", "Changing is like learning to swim: you don't do it from the side of the pool.", "", 4),
    ("Une habitude est un sentier : plus on y passe, plus il se dessine.", "A habit is a path: the more you walk it, the clearer it gets.", "Hugo Marchal", 5),
    ("Le doute est une boussole qui tremble : elle indique quand même le nord.", "Doubt is a trembling compass: it still points north.", "", 6),
]
INF_H = [  # (titre, contexte, déclencheur, takeaway, vakog, usage) FR puis EN ; fois racontée
    (("Le jardinier pressé", "Un jardinier tire chaque matin sur ses jeunes pousses pour les aider à grandir. Au bout d'une semaine, elles ont toutes séché.",
      "Un client veut des résultats dès la deuxième séance.", "Le changement a son rythme : on crée les conditions, on ne tire pas dessus.", "VK", "Impatience, envie de brûler les étapes."),
     ("The hurried gardener", "Every morning a gardener pulls on his young shoots to help them grow. After a week, they have all withered.",
      "A client wants results from the second session.", "Change has its own pace: you create the conditions, you don't pull on it.", "VK", "Impatience, wanting to skip steps."), 3),
    (("Les deux tailleurs de pierre", "On demande à deux tailleurs de pierre ce qu'ils font. Le premier : « Je taille une pierre. » Le second : « Je construis une cathédrale. »",
      "Une cliente ne voit plus le sens de son travail.", "Le même geste change de poids selon ce qu'on y relie.", "VA", "Perte de sens, lassitude."),
     ("The two stonecutters", "Two stonecutters are asked what they are doing. The first: “I am cutting a stone.” The second: “I am building a cathedral.”",
      "A client no longer sees the point of her work.", "The same gesture weighs differently depending on what you connect it to.", "VA", "Loss of meaning, weariness."), 2),
    (("La valise trop pleine", "Avant un long voyage, Paul remplit sa valise de tout ce qui pourrait servir. Elle ne ferme plus ; il doit choisir.",
      "Un client veut tout mener de front.", "Choisir, c'est aussi renoncer : la légèreté est une décision.", "VKO", ""),
     ("The overfull suitcase", "Before a long trip, Paul fills his suitcase with everything that might come in handy. It won't close; he has to choose.",
      "A client wants to take on everything at once.", "Choosing also means letting go: lightness is a decision.", "VKO", ""), 0),
]
INF_ELS = [("ctx", "Contexte"), ("dec", "Déclencheur"), ("take", "Takeaway"), ("vak", "VAKOG"), ("use", "Usage")]
INF_ELS_EN = {"ctx": "Context", "dec": "Trigger", "take": "Takeaway", "vak": "VAKOG", "use": "Use"}
INF_DATES = ["2026-10-06", "2026-10-13", "2026-10-21", "2026-10-29", "2026-11-04", "2026-11-07"]


def influence(lang, d):
    en = lang == "en"
    d["config"]["metriques"].insert(len([m for m in d["config"]["metriques"] if not m.get("fc")]),
                                    {"id": INF_MID, "l": INF_CMP[lang], "actif": True, "min": "", "max": ""})
    items, E, eid = [], d["entrees"], 9601
    for i, (f, g, af, ag, vu) in enumerate(INF_C):
        items.append({"id": f"ic{i + 1}", "t": "c", "txt": g if en else f, "aut": ag if en else af, "note": "", "el": {}, "vu": vu, "rac": 0, "xpEl": [], "cree": "2026-10-01"})
    for i, (f, g, src, vu) in enumerate(INF_M):
        items.append({"id": f"im{i + 1}", "t": "m", "txt": g if en else f, "aut": src, "note": "", "el": {}, "vu": vu, "rac": 0, "xpEl": [], "cree": "2026-10-01"})
    k = 0
    for i, (fr, eng, rac) in enumerate(INF_H):
        ti, *vals = eng if en else fr
        el = {key: v for (key, _), v in zip(INF_ELS, vals)}
        filled = [key for key, v in el.items() if v]
        iid = f"ih{i + 1}"
        items.append({"id": iid, "t": "h", "ti": ti, "aut": "Personal" if en else "Personnelle", "note": "", "el": el, "vu": 0, "rac": rac,
                      "xpEl": filled, "cree": INF_DATES[i]})
        E.append({"id": eid, "maj": INF_DATES[i] + "T18:00:00.000Z", "date": INF_DATES[i], "type": "entrainement", "dur": 10 * len(filled), "pid": None,
                  "com": ("Story written: " if en else "Histoire écrite : ") + ti, "inf": iid, "xp": {INF_MID: len(filled)}})
        eid += 1
        for _ in range(rac):
            day = INF_DATES[min(len(INF_DATES) - 1, i + 1 + k % 3)]
            k += 1
            E.append({"id": eid, "maj": day + "T19:00:00.000Z", "date": day, "type": "entrainement", "dur": 5, "pid": None,
                      "com": ("Story told: " if en else "Histoire racontée : ") + ti, "inf": iid, "xp": {INF_MID: 1}})
            items[-1]["racd"] = max(items[-1].get("racd", ""), day)
            eid += 1
    els = [{"id": key, "l": INF_ELS_EN[key] if en else l, "k": "vak" if key == "vak" else "txt"} for key, l in INF_ELS]
    d["influence"] = {"items": items, "els": els, "der": ["ic4", "im4"], "mid": INF_MID, "aff": True}
    d.setdefault("supprimes", {}).setdefault("i", {})


def main():
    for lang, p in FILES.items():
        d = json.loads(p.read_text(encoding="utf-8"))
        build(lang, d)
        txt = json.dumps(d, ensure_ascii=False, indent=1)
        p.write_bytes(txt.encode("utf-8"))
        E = d["entrees"]
        tot = {}
        for e in E:
            for k, v in (e.get("xp") or {}).items():
                tot[k] = tot.get(k, 0) + v
        for t in d["pd"]["transferts"]:
            tot[t["de"]] -= t["xp"]
            tot[t["vers"]] = tot.get(t["vers"], 0) + t["xp"]
        print(lang, p.name, "saisies avec XP :", sum(1 for e in E if e.get("xp")), "totaux :", tot)


if __name__ == "__main__":
    main()
