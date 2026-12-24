"""Résumé et transcript fictifs dans les carnets de démonstration (FR et EN), v4.5.0.

Pour la séance 7 de Léa GARNIER (avec ses repères), sa séance 6 et leur première conversation. Dans un vrai carnet, ces textes vivent dans un fichier
à part (dossier « seances ») ; la démonstration n'a pas de dossier, ils sont donc portés
par `demo_textes` et lus en mémoire (voir src/js/04b-textes.js). Tout est inventé.

Relançable sans effet de bord. Usage :
    python tools/demo_textes.py
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = [ROOT / "app" / "carnet-demo.json", ROOT / "app" / "carnet-demo-en.json"]
S7, DOC = 245, "xde30000000000000000000a7"

# (secondes, C = coach / L = Léa, français, anglais)
TOURS = [
    (6, "C", "Bonjour Léa. On a jusqu'à 11 h 30. Avec quoi veux-tu repartir aujourd'hui ?", "Hello Leah. We have until 11:30. What do you want to leave with today?"),
    (41, "L", "Avec les trois choses que je veux dire à Bertrand jeudi. Et une façon de ne pas me faire couper.", "The three things I want to tell Bertrand on Thursday. And a way not to be cut off."),
    (118, "C", "Trois choses, et ne pas être coupée. Par quoi on commence ?", "Three things, and not being cut off. Where do we start?"),
    (146, "L", "Par le journal des réunions, je crois. J'ai noté chaque fois que je me suis tue.", "With the meeting log, I think. I wrote down every time I kept quiet."),
    (233, "C", "Qu'est-ce que tu y vois ?", "What do you see in it?"),
    (262, "L", "Que je parle en premier une réunion sur deux. En septembre, c'était jamais.", "That I speak first in one meeting out of two. In September it was never."),
    (395, "C", "Une sur deux. Qu'est-ce qui est différent, ces jours-là ?", "One out of two. What is different on those days?"),
    (437, "L", "J'ai préparé une phrase avant d'entrer. Une seule. Et je la dis avant que quelqu'un d'autre s'installe.", "I prepared one sentence before going in. Just one. And I say it before anyone else settles in."),
    (612, "C", "Et avec Bertrand ?", "And with Bertrand?"),
    (640, "L", "Avec lui, je n'ai jamais de phrase. J'arrive avec un dossier de vingt pages, et il me coupe à la deuxième minute.", "With him I never have a sentence. I come with a twenty-page file, and he cuts me off after two minutes."),
    (820, "C", "Vingt pages. À quoi elles te servent ?", "Twenty pages. What are they for?"),
    (871, "L", "À prouver que j'ai bien travaillé. C'est idiot : il ne les lit pas.", "To prove I worked hard. It's silly: he doesn't read them."),
    (1105, "C", "Prouver. Prends ton temps avec ce mot.", "Prove. Take your time with that word."),
    (1190, "L", "Je dois tout porter, et en plus montrer que je porte. C'est épuisant, dit comme ça.", "I have to carry everything, and on top of that show that I'm carrying it. It's exhausting, put like that."),
    (1422, "C", "Qui t'a demandé de tout porter ?", "Who asked you to carry everything?"),
    (1467, "L", "Personne. Quand j'ai repris l'équipe de Nantes, j'ai dit oui à tout, et c'est resté.", "Nobody. When I took over the Nantes team I said yes to everything, and it stuck."),
    (1810, "C", "Et si tu ne portais que tes trois points, jeudi ?", "What if you only carried your three points on Thursday?"),
    (1866, "L", "Alors ce serait : l'équipe a besoin d'une priorité, pas de cinq. Je veux un tête-à-tête par mois. Et je ne reprends pas le projet Nova Conseil.", "Then it would be: the team needs one priority, not five. I want a one-to-one every month. And I'm not taking the Nova Conseil project back."),
    (2204, "C", "Tu remarques quelque chose, en les disant ?", "Do you notice anything as you say them?"),
    (2251, "L", "Je n'ai rien justifié. Et je suis droite sur ma chaise.", "I didn't justify anything. And I'm sitting up straight."),
    (2590, "C", "Laquelle des trois est la plus difficile à dire ?", "Which of the three is hardest to say?"),
    (2633, "L", "Nova Conseil. Karim compte sur moi, et j'ai peur que Bertrand entende que je n'y arrive pas.", "Nova Conseil. Karim is counting on me, and I'm afraid Bertrand will hear that I can't cope."),
    (3015, "C", "Qu'est-ce que tu voudrais qu'il entende ?", "What would you like him to hear?"),
    (3062, "L", "Que je choisis. Que si je fais tout, je le fais mal.", "That I'm choosing. That if I do everything, I do it badly."),
    (3398, "C", "Et s'il te coupe ?", "And if he cuts you off?"),
    (3441, "L", "Je dis : « Laisse-moi finir, j'en ai pour une minute. » Je l'ai dit à voix haute dans ma voiture, ce matin.", "I say: “Let me finish, I need one minute.” I said it out loud in my car this morning."),
    (3777, "C", "Tu veux l'essayer ici ?", "Do you want to try it here?"),
    (3829, "L", "Laisse-moi finir, j'en ai pour une minute. Oui. C'est plus simple que ce que je croyais.", "Let me finish, I need one minute. Yes. It's simpler than I thought."),
    (4260, "C", "Qu'est-ce que tu décides ?", "What do you decide?"),
    (4312, "L", "J'écris mes trois points avant mercredi soir, une ligne chacun. Pas de dossier. Et je t'envoie un mot après, à l'adresse habituelle.", "I'll write my three points by Wednesday evening, one line each. No file. And I'll send you a note afterwards, at the usual address."),
    (4705, "C", "Je t'envoie la fiche « Demander un tête-à-tête ». Avec quoi tu repars ?", "I'll send you the “Asking for a one-to-one” sheet. What are you leaving with?"),
    (4758, "L", "Avec trois phrases, et l'impression d'avoir posé un sac. Si tu veux me joindre avant jeudi : lea.garnier@exemple.fr, ou le 06 00 00 00 00.", "With three sentences, and the feeling of having put a bag down. If you want to reach me before Thursday: leah.garnier@example.com."),
    (5148, "C", "Merci Léa. À la prochaine séance, on revient sur « je dois tout porter ».", "Thank you Leah. Next session, we come back to “I have to carry everything”."),
]
RESUME = (
    "# Séance 7 : dire trois choses, pas vingt pages\n**Objectif** : préparer l'entretien de jeudi avec Bertrand, sans se faire couper.\n\n"
    "▾ ## Ce qui s'est joué\n- Le journal des réunions montre un progrès : elle parle en premier une fois sur deux.\n- Le dossier de vingt pages sert à prouver, pas à être lu.\n"
    "- « Je dois tout porter, et en plus montrer que je porte. »\n\n▾ ## Ses trois points\n- Une priorité pour l'équipe, pas cinq.\n- Un tête-à-tête par mois.\n- Elle ne reprend pas le projet Nova Conseil.\n\n"
    "▸ ## Pour moi, coach\n- Le silence après « prouver » a ouvert la suite.\n- J'ai proposé l'essai à voix haute un peu tôt.\n---\n## Mots à garder\n« L'impression d'avoir posé un sac. »",
    "# Session 7: three things, not twenty pages\n**Goal**: prepare Thursday's conversation with Bertrand, without being cut off.\n\n"
    "▾ ## What happened\n- The meeting log shows progress: she speaks first one time out of two.\n- The twenty-page file is there to prove, not to be read.\n"
    "- “I have to carry everything, and on top of that show that I'm carrying it.”\n\n▾ ## Her three points\n- One priority for the team, not five.\n- A one-to-one every month.\n- She is not taking the Nova Conseil project back.\n\n"
    "▸ ## For me, the coach\n- The silence after “prove” opened up what followed.\n- I suggested trying it out loud a little early.\n---\n## Words to keep\n“The feeling of having put a bag down.”",
)

# grands temps de la séance 7
REPERES = [(6, "Avec quoi repartir", "What to leave with"), (233, "Le journal des réunions", "The meeting log"), (612, "Bertrand et les vingt pages", "Bertrand and the twenty pages"),
           (1105, "Prouver, tout porter", "Proving, carrying everything"), (1810, "Ses trois points", "Her three points"), (2590, "Le plus difficile à dire", "The hardest one to say"), (4260, "Décision et suite", "Decision and next steps")]
# autres séances, plus courtes : {saisie: (fichier, résumé fr, résumé en, transcript)}
AUTRES = {
    243: ("xde30000000000000000000a6",
          "# Séance 6 : dire non une fois\n- Elle a refusé une réunion sans se justifier.\n- Bertrand n'a rien dit : elle s'attendait à une dispute.\n## Engagement\n- Noter chaque réunion où elle se tait.",
          "# Session 6: saying no once\n- She turned down a meeting without justifying herself.\n- Bertrand said nothing: she expected an argument.\n## Commitment\n- Write down every meeting where she keeps quiet.",
          [(8, "C", "Où en es-tu de ton non ?", "Where are you with your no?"),
           (34, "L", "Je l'ai dit. À une réunion de deux heures, sans explication.", "I said it. To a two-hour meeting, with no explanation."),
           (905, "C", "Et qu'est-ce qui s'est passé ?", "And what happened?"),
           (948, "L", "Rien. Bertrand a dit d'accord. J'avais préparé trois excuses pour rien.", "Nothing. Bertrand said fine. I had prepared three excuses for nothing."),
           (2710, "C", "Qu'est-ce que tu veux observer d'ici la prochaine fois ?", "What do you want to observe before next time?"),
           (2755, "L", "Les réunions où je me tais. Je les note, sans me juger.", "The meetings where I keep quiet. I write them down, without judging myself.")]),
    232: ("xde30000000000000000000a1",
          "# Première conversation\n- Elle a repris l'équipe de Nantes et dit oui à tout.\n- Elle veut retrouver sa place en réunion, surtout devant Bertrand.\n- Envie de commencer par une séance d'essai.",
          "# First conversation\n- She took over the Nantes team and said yes to everything.\n- She wants her place back in meetings, above all in front of Bertrand.\n- Keen to start with a trial session.", None),
}


def main():
    for i, path in enumerate(FILES):
        d = json.loads(path.read_text(encoding="utf-8"))
        e = next(x for x in d["entrees"] if x["id"] == S7)
        assert e["dur"] * 60 > TOURS[-1][0]
        le = e["date"] + "T18:00:00.000Z"
        t = lignes(e, TOURS, i)
        e["tx"] = {"id": DOC, "r": True, "t": True}
        d["demo_textes"] = {DOC: {"r": RESUME[i], "rm": le, "t": t, "tm": le, "p": [[s, x[i]] for (s, *x) in REPERES]}}
        for n, (doc, *r, tr) in AUTRES.items():
            a = next(x for x in d["entrees"] if x["id"] == n)
            le = a["date"] + "T18:00:00.000Z"
            a["tx"] = {"id": doc, "r": True, "t": bool(tr)}
            d["demo_textes"][doc] = {"r": r[i], "rm": le, "t": lignes(a, tr, i) if tr else "", "tm": le if tr else ""}
        path.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
        print(f"{path.relative_to(ROOT)} : textes de trois échanges")


def lignes(e, tours, i):
    return "\n\n".join([f"# Transcription brute - {e['date']} 10h00"] + [
        f"**[{s // 3600:02d}:{s % 3600 // 60:02d}:{s % 60:02d}] {'Coach' if w == 'C' else '[Client]'} :** {x[i]}" for (s, w, *x) in tours])


if __name__ == "__main__":
    main()
