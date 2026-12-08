# Bild-Prompts: Figuren, Szene und UI

Prompts für eine Bild-KI (ChatGPT, Gemini, Midjourney), um Figuren, Baukasten-Teile, Szene, Requisiten und
UI-Screens im Stil **Noir-Papiertheater** zu erzeugen, weiterentwickelt: mehr Textur, echter Papier-Look, mehr
Tiefe. Grundlage ist [das Design-Dokument](superpowers/specs/2026-12-01-visual-design-design.md).

Die Prompts sind auf Englisch, weil Bild-KIs damit zuverlässiger arbeiten. Die Erklärungen sind auf Deutsch.

## Warum es nach KI-Slop aussieht und was dagegen hilft

| Typisches KI-Merkmal | Was die Prompts dagegen tun |
| --- | --- |
| Glatte Verläufe, Glanz, Airbrush-Haut | Nur mattes Papier, flache Farbflächen, Verläufe ausdrücklich verboten |
| Perfekt symmetrische Puppengesichter | Wenige Papierstücke pro Gesicht, leicht schief, "von Hand geschnitten" |
| Zu viele Details, alles gleich scharf | Wenige grosse Formen, Details nur an Kanten und Textur |
| "Cinematic": Glow, Bokeh, Lens Flare | Eine Lampe, kurze echte Schatten zwischen Papierebenen, keine Effekte |
| Bunt, jede Figur in anderem Stil | Feste Palette mit 5 Farben, ein Stil-Referenzbild für alles |
| Steril, nichts ist echt | Konkrete Materialien und Fehler: Scherenkanten, Papierfasern, Musterklammern, Bleistiftstriche |

**Wichtig:**
- **Konsistenz kommt vom Referenzbild:** Ohne ein Stil-Referenzbild sieht jedes Bild anders aus. Darum zuerst Schritt 1 und das beste Bild danach bei **jedem** weiteren Prompt mitgeben.
  - ChatGPT und Gemini: Bild anhängen und dazuschreiben "Use the attached image as the style reference."
  - Midjourney: `--sref <Bild-URL>`, für dieselbe Figur zusätzlich `--cref <Bild-URL>`
- **Bild-KI liefert Vorlagen, keine fertigen Spiel-Dateien:** Die Teile müssen danach in Figma oder Inkscape nachgezeichnet werden, damit Kiefer, Augen und Farben im Spiel animierbar bleiben (siehe Design-Dokument). Die Bilder sind Vorlage und Massstab, nicht das Endprodukt.

## Ablauf

1. Stil-Referenz erzeugen, 3 bis 4 Varianten, die beste auswählen
2. Szene und Requisiten
3. Pro Figur ein Figuren-Blatt mit 4 Ausdrücken (4 Figuren)
4. Baukasten-Teile-Blatt als Vorlage zum Nachzeichnen
5. UI-Screens (7 Stück)
6. Jedes Bild mit der Slop-Checkliste unten prüfen, schlechte verwerfen statt nachbessern

---

## 0. Stil-Block

Diesen Block an **jeden** Prompt unten anhängen (bei Midjourney die Negativ-Liste als `--no …`).

```text
STYLE: Handmade paper cut-out diorama, photographed straight from the front like a small paper theatre stage.
Every element is cut from real matte paper and card: construction paper, kraft paper, tracing paper, old
newsprint. Visible scissor and craft-knife edges, slightly uneven; a thin light cut edge on dark paper; tiny
fibres where paper was torn. Layers stand a few millimetres apart and cast short, soft, real shadows on the
layer behind. Simple even light from one warm lamp above. Limited palette, five colours only: ink black-brown
#1B1714, slate blue-grey #262B33, warm table brown #4A3B30, aged paper cream #EFE6D2, one accent of dull brick
red #8E2A1E; skin tones are muted paper colours. Shapes are simple and a little naive, as if a skilled art
student cut them by hand in an afternoon: slightly asymmetric, no perfect circles, faces built from a few flat
paper pieces. Mood: 1940s British film noir, rainy November night, quiet and a little absurd. Inspired by
1920s paper-cut silhouette animation and mid-century cut-paper poster design.

AVOID: 3D render, CGI, clay, plastic, glossy, gradients, airbrush, smooth skin, pores, hyper-detailed,
photorealistic people, anime, chibi, big shiny eyes, symmetrical stock faces, cinematic lighting, bokeh, lens
flare, glow, neon, vignette, HDR, dramatic god rays, text, logos, watermark, picture frame, extra fingers.
```

---

## 1. Stil-Referenz

```text
A single test scene to define the art style: one paper puppet of a middle-aged man in a dark overcoat sits
behind a wooden table made of kraft paper, in a small interrogation room at night. Behind him a dark paper
wall with a torn top edge and a window with rain made of thin strips of tracing paper. A hanging lamp throws
a cone of light cut from tracing paper. On the table an amber glass ashtray and a white coffee cup. The
puppet's jaw is a separate paper piece held by a small brass split pin. Aspect ratio 16:9.
[STIL-BLOCK]
```

---

## 2. Szene und Requisiten

**Bühne (leer, ohne Figur):**

```text
Wide shot of an empty paper theatre stage: the interrogation room of an English country house on a rainy
November night. Layers from back to front: dark slate back wall with a torn, uneven top edge; a window with a
cream paper frame and falling rain made of thin tracing-paper strips; a hanging lamp with a cone of light from
semi-transparent tracing paper; an empty wooden chair behind the table (a suspect will be added later); a
long table of warm brown kraft paper in the foreground with a light cut edge. Leave the centre of the stage
behind the table free for the puppet. Aspect ratio 16:9.
[STIL-BLOCK]
```

**Requisiten-Blatt (einzeln, zum Nachzeichnen):**

```text
Flat lay from straight above on a plain cream paper background: separate paper props laid out with space
between them, nothing overlapping, all at the same scale:
1. heavy amber glass ashtray, built from layered translucent amber paper, thick rim with three cigarette rests,
   grey paper ash inside, two cigarette butts (one with a red lipstick mark), one burning cigarette resting in a
   rest with a tiny red-orange tip and a curl of smoke from tracing paper;
2. white paper coffee cup with a dull red stripe on a saucer, dark coffee inside;
3. the same cup half empty, no steam;
4. two evidence cards: a small photo card and a handwritten note card;
5. a small stack of buff case files tied with string.
[STIL-BLOCK]
```

---

## 3. Figuren-Blätter (pro Figur ein Bild)

Vorlage. `[FIGUR]` durch einen der vier Blöcke darunter ersetzen:

```text
Character sheet of one paper puppet, front view, head and upper body, on a plain cream paper background.
Four versions side by side, identical body and hair, only the face changes:
1. neutral, 2. nervous (eyebrows raised at the inner ends, small pupils, a sweat drop cut from blue tracing
paper), 3. angry (eyebrows pulled down, mouth pressed thin), 4. caught (eyes wide, white paper around the
pupils, mouth open).
The jaw is a separate paper piece held by a small brass split pin so the mouth can open; show it slightly
open in version 4. Faces are made of very few flat paper pieces: no shading on the skin, no nose drawn in
detail, eyes are small cut shapes.
[FIGUR]
[STIL-BLOCK]
```

**Daniel Ashford:**

```text
CHARACTER: Daniel Ashford, 34, the charming nephew and heir, always short of money. Tweed jacket in slate blue,
white shirt, loosened dark red tie, messy light-brown hair, a confident half-smile in the neutral version.
Well dressed but a little careless.
```

**Clara Wren:**

```text
CHARACTER: Clara Wren, 61, housekeeper who has run the house for twenty-three years. Grey hair in a neat bun,
small round glasses, plain dark brown dress with a cream apron, small earrings. Kind, sharp-eyed, a little
flustered.
```

**Victor Hale:**

```text
CHARACTER: Victor Hale, 52, elegant London antiques dealer and old family friend. Charcoal overcoat, black
fedora with a dull red band, neat grey moustache, the silver handle of his black walking cane visible at
the side. Polite, smooth, slightly too composed.
```

**Sophie Lin:**

```text
CHARACTER: Sophie Lin, 24, music student hired to play the piano at the dinner. Straight black bob, dark plum
dress with a simple collar, small gold earrings. Quiet and observant, a little shy.
```

---

## 4. Baukasten-Teile

Vorlage zum Nachzeichnen in Figma oder Inkscape.

```text
Flat lay from straight above on a plain cream paper background: a parts kit for paper puppets, every part
cut out separately and laid out in rows with clear space between them, nothing overlapping, all at the same
scale, front view:
row 1: five head shapes (round, long, square, narrow, heart-shaped) in plain skin-tone paper, no faces;
row 2: eight hair pieces and hats (short crop, messy, bob, bun, side parting, bald patch, fedora with band,
flat cap);
row 3: eyes in four expressions (neutral, nervous, angry, caught) and matching eyebrows;
row 4: three separate jaw pieces with a small hole for a split pin, and a dark mouth opening piece;
row 5: five upper bodies (overcoat, tweed jacket, dress with apron, plain dress, waistcoat);
row 6: accessories: round glasses, earrings, moustache, pipe, tie, cane handle.
Each part has a thin light cut edge. No shading, no text, no labels.
[STIL-BLOCK]
```

---

## 5. UI-Screens

Bild-KIs schreiben Text oft fehlerhaft. Darum nur kurze, englische Beschriftungen vorgeben und Tippfehler später
im Code korrigieren. Die Screens sind Vorlagen für Layout und Stimmung, gebaut wird im Code.

Vorlage. `[SCREEN]` durch einen der sieben Blöcke ersetzen:

```text
Screen mockup of a desktop browser game called "Spill", 16:9, 1280 x 720, flat front view, no browser chrome.
Every interface element is made of paper too: tabs are paper index tabs, buttons are stamped or typed paper
labels, panels are cards and folders, the dialog box is a strip of black card with cream typewriter text.
Typewriter font for all text, short English labels only, large readable text.
[SCREEN]
[STIL-BLOCK]
```

**Ladebildschirm:**

```text
SCREEN: Loading screen. Centre: the title "Spill" in large typewriter letters, below it "The Ashford Emerald".
A stack of buff case files that grows, half filled. Under it "Pulling the case files..." and a thin red progress
strip of paper. Dark ink background.
```

**Start und Fall-Intro:**

```text
SCREEN: Case introduction. An open case folder fills the screen: on the left page a paper-clipped photo of a
country house in the rain and an empty safe, on the right page a typed report with the headings "The crime"
and "Your task", and a red stamp "OPEN". Bottom right a paper button "Start the interrogation".
```

**Verhör:**

```text
SCREEN: Interrogation. Top: four paper index tabs with suspect names, the active one in cream, one red tab
"Evidence" on the right. Centre: the paper theatre stage with one suspect puppet behind the table, lamp,
rainy window, ashtray and coffee cup. Below: a strip of black card with the speaker's name in small caps and
two lines of typewriter dialogue. Bottom: a cream paper input field "Ask Victor Hale something..." and a red
stamped button "Show evidence".
```

**Beweise:**

```text
SCREEN: Evidence. A table seen from above with evidence cards laid out like a collection: a silver cufflink in
a small paper bag, a photo of muddy footprints, a torn printed email taped together, a crumpled handwritten
note, a phone call log on a card. Each card has a typed label. One card is lifted and slid towards the
suspect, with a paper button "Show to Victor Hale".
```

**Notizbuch:**

```text
SCREEN: Detective notebook. An open lined paper notebook with handwritten-looking typed notes per suspect,
short quotes in speech marks. Two statements are connected by a red thread and marked with a red pencil
cross: "Contradiction". Paper tabs for each suspect on the edge of the notebook.
```

**Anklage:**

```text
SCREEN: Accusation. Four suspect cards in a row like personnel files, one is selected and slightly lifted.
Below a tray where the player places evidence cards. A big red rubber stamp "CHARGED" hovers above the
selected file, ready to come down. Paper button "Accuse".
```

**Auflösung:**

```text
SCREEN: Resolution. A final typed police report on cream paper with a red "CASE CLOSED" stamp at an angle, a
small paper-cut portrait of the culprit clipped to the corner, and a short timeline of the evening typed in
a column. Paper button "Play again".
```

---

## Slop-Checkliste

Ein Bild fliegt raus, wenn eins davon zutrifft:

- Irgendwo glänzt etwas, oder es gibt einen Farbverlauf auf Haut oder Kleidung.
- Das Gesicht ist perfekt symmetrisch oder hat gezeichnete Poren und Schattierung.
- Man sieht nicht sofort, dass es Papier ist: keine Schnittkanten, keine Fasern, keine Ebenen.
- Mehr als die 5 Farben plus Hauttöne.
- Leuchten, Lichtstrahlen, Unschärfe-Hintergrund oder Vignette.
- Die Figur passt nicht zur Stil-Referenz aus Schritt 1.
- Text ist falsch geschrieben und lässt sich nicht leicht im Code ersetzen (nur bei UI-Screens).

---

# Runde 2: Vorlagen zum Ausschneiden

Ergebnisse von Runde 1 und Entscheidung: [design/referenzen/README.md](../design/referenzen/README.md).

Ziel von Runde 2: Bilder, die man **direkt in Ebenen schneiden** kann. Die echte Papierstruktur bleibt so erhalten,
statt beim Nachzeichnen in Figma verloren zu gehen. Jede Figur besteht im Spiel aus drei Ebenen:

| Ebene | Wozu |
| --- | --- |
| Körper | Bleibt still, wippt nur leicht |
| Kopf ohne Kiefer, 5 Versionen | 4 Ausdrücke plus Augen zu (zum Blinzeln) |
| Kiefer, 4 Versionen, plus dunkle Mundöffnung | Der Code schiebt den Kiefer beim Sprechen nach unten |

**So geht's:**
- **Referenzbild anhängen:** Bei jedem Prompt das Blatt dieser Figur aus Runde 1 anhängen (`design/referenzen/runde-1/…`). In Midjourney geht das mit `--cref` und `--sref`.
- **Hintergrund:** Die Blätter haben einen flachen grauen Hintergrund ohne Schatten. Damit lassen sich die Teile mit jedem Freistell-Werkzeug sauber ausschneiden.
- **Anhängen:** Den Stil-Block (Abschnitt 0) und den Zusatz unten an jeden Prompt hängen.
- **Speichern:** Gute Ergebnisse in `design/referenzen/runde-2/` ablegen.

## Zusatz zum Stil-Block (Runde 2)

```text
CONSISTENCY: Match the attached reference image exactly: same paper texture (medium, matte, visible fibres,
not fuzzy), same face construction (an oval face of flat paper with small ears, a tiny cut nose, small eyes
cut from dark paper, no eyeliner, no blush), same proportions and same colours. The look is a hand-cut paper
puppet for an adult detective game, calm and slightly melancholic, not cute and not childlike.
CUT-OUT SHEET: Lay every piece flat with generous space between pieces, nothing overlapping, all at exactly
the same scale. Background: plain flat light grey #D6D6D6, no texture, no shadows, even light, so the pieces
can be cut out cleanly. Keep the thin light cut edge on every piece.
```

## A. Ebenen-Blatt pro Figur

Vorlage. `[FIGUR]` durch einen der vier Blöcke darunter ersetzen:

```text
Production sheet for one paper puppet, front view, every piece separated:
ROW 1: the body alone: shoulders and upper torso with the clothes, cut off at the neck, no head.
ROW 2: the head WITHOUT the jaw (forehead, eyes, eyebrows, nose, ears, hair and accessories; the face ends
just above the mouth with a straight horizontal cut) in five versions, identical except for eyes and
eyebrows: 1 neutral, 2 nervous (inner eyebrows raised, small pupils, a sweat drop of blue tracing paper),
3 angry (eyebrows pulled down), 4 caught (eyes wide with white paper around the pupils), 5 eyes closed
(two thin curved lines, for blinking).
ROW 3: the jaw piece alone (lower face from the mouth to the chin, with a small brass split pin at the top
edge where it is fixed to the head) in four versions that differ only in the mouth: 1 neutral, 2 nervous
(wavy mouth), 3 angry (thin pressed mouth), 4 caught (mouth open). Next to them a dark brown mouth-opening
piece the size of the mouth, which sits behind the jaw.
All head versions have the same outline, all jaw versions have the same outline, and every jaw fits exactly
under the head's straight cut.
[FIGUR]
[STIL-BLOCK]
[ZUSATZ RUNDE 2]
```

**Daniel Ashford** (Änderung: Jacke schieferblau):

```text
CHARACTER: Daniel Ashford, 34, charming nephew, always short of money. Slate-blue tweed jacket with a fine
fleck, cream shirt, loosened dull red tie, messy light-brown hair. Match the attached Daniel sheet, but the
jacket is slate blue, not grey, and the paper is a little less fuzzy.
```

**Clara Wren** (Änderung: Dutt):

```text
CHARACTER: Clara Wren, 61, housekeeper. Grey hair pinned up in a neat bun at the back of the head, small round
glasses, small brass earrings, dark brown dress with a collar, cream apron. Match the attached Clara sheet,
but the hair is in a bun.
```

**Victor Hale** (Änderung: Klammer am Kiefer):

```text
CHARACTER: Victor Hale, 52, elegant London antiques dealer. Black fedora with a dull red band, grey hair at the
temples, neat grey moustache, charcoal overcoat, brown waistcoat, dark tie, small red lapel pin. Leave the
cane out of the body piece; draw the cane handle as its own separate piece. Match the attached Victor sheet,
but the brass split pin sits on the jaw, not on the cheek.
```

**Sophie Lin** (Änderung: weniger niedlich, mehr Papierstruktur):

```text
CHARACTER: Sophie Lin, 24, music student and pianist. Straight black bob, dark plum dress with a round collar
and three small red buttons, small gold earrings. Match the attached Sophie sheet, but with the same visible
paper texture as the other characters, smaller simpler eyes without eyeliner, and a quieter, more serious
face.
```

## B. Bühne ohne bewegliche Teile

Der Hintergrund bleibt still. Lampe, Lichtkegel, Regen, Rauch und Dampf kommen als eigene Ebenen dazu und werden im
Code animiert. Stil-Referenz und leere Bühne aus Runde 1 anhängen.

```text
The same interrogation room as the attached style reference, straight front view, empty, 16:9: dark slate
wall with a torn top edge, a door on the left, wainscoting strips along the lower wall, a window on the right
with dark EMPTY panes (no rain), the ceiling area stays empty (NO lamp, NO light cone, NO glow), an empty
wooden chair behind the table, and the table in front made of kraft-paper planks with a light cut edge.
Keep the centre between table and wall free for the puppet. Even, flat light everywhere, no bright spot,
no shadow from a lamp.
[STIL-BLOCK]
```

## C. Bewegliche Teile der Bühne

```text
Cut-out sheet of separate paper pieces for animation:
1. a hanging lamp shade of dark paper with its cord, front view;
2. the cone of light of that lamp as a separate piece of semi-transparent cream tracing paper, wide at the
   bottom, with soft torn edges;
3. ten thin strips of tracing paper for rain, different lengths;
4. two curls of smoke and two curls of steam cut from tracing paper.
[STIL-BLOCK]
[ZUSATZ RUNDE 2]
```

## D. Aschenbecher, neu

```text
A single heavy round ashtray seen slightly from above, made from layered translucent amber tracing paper over
amber card: a smooth thick round rim (NOT faceted, no carved planes, no polygon look), three U-shaped
cigarette rests in the rim, inside a bed of grey ash made from soft torn and crumpled grey tissue paper
(irregular soft clumps, no star shapes), two cigarette butts (one with a red lipstick mark on the filter), and
one cigarette resting in a rest with a tiny red-orange paper tip. Match the paper style of the attached props
sheet.
[STIL-BLOCK]
[ZUSATZ RUNDE 2]
```
