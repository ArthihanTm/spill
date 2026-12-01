# Visuelles Design: Noir-Papiertheater

Stand: 2026-12-01. Gilt für alle Ansichten von Spill. Spieltexte sind auf Englisch, dieses Dokument ist auf Deutsch.

## Absicht

Spill soll wie ein Spiel aussehen, nicht wie eine Webseite mit Chatfenster. Die Verdächtigen sind sichtbar
da: Man sieht sie sprechen, blinzeln, nervös werden. Jeder Fall bringt neue Figuren mit. Das Ziel ist ein
Design, das "möglichst schön" ist und trotzdem von zwei Schülern gebaut werden kann.

## Ziele

- Ein durchgehender Stil: **Noir-Papiertheater**. Jede Ansicht ist eine kleine Bühne aus ausgeschnittenem Papier.
- Figuren sind Papierpuppen, die beim Sprechen den Unterkiefer bewegen.
- Text erscheint in einer dunklen Dialogbox mit Schreibmaschinen-Schrift.
- Neue Figuren entstehen aus einem Baukasten, ohne neue Zeichnungen pro Fall.
- Animationen machen jeden wichtigen Moment spürbar (Beweis, Lüge, Anklage).

## Nicht-Ziele

- Keine Stimme, keine Sprachausgabe. "Sprechen" heisst Mundbewegung plus Text.
- Kein 3D, kein WebGL, keine Spiel-Engine.
- Keine Handy-Ansicht (laut Projektantrag Out of Scope).

## Anti-Ziele (wäre ein Fehlschlag, auch wenn es funktioniert)

- Das Spiel ruckelt auf den Schul-Laptops, weil Animationen und Sprachmodell um die Grafikkarte kämpfen.
- Es sieht aus wie eine Chat-App mit Hintergrundbild.
- Jeder neue Fall braucht neue Zeichnungen für jede Figur.
- Lange Antworten der KI sind schwer zu lesen.

## Rahmenbedingungen

- React + Vite + TypeScript, statisch auf GitHub Pages.
- Das Sprachmodell (WebLLM) nutzt die GPU. Animationen deshalb nur mit CSS und SVG, nur `transform` und `opacity` animieren.
- Gestaltet für Laptop-Breite (ab ca. 1280 × 720), getestet auf den Schul-Laptops.
- `prefers-reduced-motion` wird respektiert: dann keine Dauer-Animationen, nur kurze Übergänge.

## Ansätze

### Zeichenstil der Figuren

| Ansatz | Vorteil | Nachteil |
| --- | --- | --- |
| Noir-Illustration (Vektor, harte Schatten) | Wirkt hochwertig, passt zur Akte | Weniger eigen |
| **Papier-Ausschnitt (Puppe)** | Charmant, eigener Look, Kiefer-Animation sehr einfach | Braucht Papier-Textur, um echt zu wirken |
| Pixel-Art | Leicht von Hand zu zeichnen, Retro-Stimmung | Passt schlecht zur Noir-Akte |

**Gewählt (Team):** Papier-Ausschnitt für Figuren und Szene, kombiniert mit der dunklen
Schreibmaschinen-Dialogbox aus der Noir-Illustration.

### Wie die Papierteile entstehen

| Ansatz | Vorteil | Nachteil |
| --- | --- | --- |
| **Am Computer zeichnen (Figma/Inkscape → SVG) + echte Papier-Textur** | Baukasten bleibt möglich, Farben per Daten änderbar, sieht nach Papier aus | Etwas Übung im Zeichenprogramm nötig |
| Echt ausschneiden und einscannen | Am einzigartigsten | Feste Farben, viel Bastel- und Freistellarbeit, Baukasten kaum möglich |
| Direkt im Code als einfache Formen | Am schnellsten | Sieht am schlichtesten aus |

**Gewählt (Entscheidung Claude, Team kann widersprechen):** Am Computer zeichnen plus Papier-Textur.
Nur so funktionieren Baukasten, Farbwechsel und Kiefer-Animation zusammen.

## Szene: das Verhör

Aufbau von hinten nach vorne, jede Ebene ein eigenes Papierteil mit weisser Schnittkante (ca. 3 px, `#FFF8EC`):

1. Rückwand aus dunklem Papier, oben mit unregelmässig gerissener Kante.
2. Fenster mit Papierrahmen, dahinter fallender Papier-Regen.
3. Hängende Lampe mit flachem, halbtransparentem Lichtkegel (kein Verlauf).
4. Verdächtiger als Papierpuppe, hinter dem Tisch.
5. Tisch aus braunem Papier im Vordergrund.
6. Auf dem Tisch: Beweiskarten, **Kaffeetasse** (dampft), **Aschenbecher** und **Zigarette** (glimmt, raucht).

Darunter:

- **Dialogbox**: dunkel (`#0F0C0A`) mit dünnem Rahmen, Name in Grossbuchstaben in Hautton-Akzent, Text in Schreibmaschinen-Schrift, erscheint Zeichen für Zeichen.
- **Eingabezeile**: Papierfeld "Ask <Name> something...", daneben ein roter Knopf zum Beweis-Zeigen.
- **Reiter oben**: ein Papier-Reiter pro Verdächtigem, aktiver Reiter hell, rechts ein roter Reiter "Evidence N".

### Aschenbecher (vom Team ausdrücklich gewünscht)

Ein echter Aschenbecher, kein schwarzes Loch:

- Schweres Bernstein-Glas, sichtbare Seitenwand mit Lichtkante, dicker Rand.
- Drei Ablagekerben im Rand.
- Innen graue Asche mit hellen Flocken und Häufchen.
- Zwei bis drei Kippen, eine geknickt.
- Brennende Zigarette in einer Kerbe: Filter nach aussen, Glut über der Schale, glimmt und raucht.

### Tisch zeigt die Zeit (Vorschlag Claude)

Mit jeder Frage brennt die Zigarette ein Stück herunter. Nach einigen Fragen liegt eine Kippe mehr im Aschenbecher,
der Kaffee wird leerer und hört auf zu dampfen. Zeigt ohne Uhr, wie lange das Verhör läuft.

### Gegenstände als Hinweise (Vorschlag Claude)

Gegenstände auf dem Tisch können im Fall-JSON als Hinweis markiert werden (z. B. Kippe mit Lippenstift).
Anklickbar, dann landen sie bei den Beweisen. Die Wirkung entscheidet der Code, wie bei allen Beweisen.

## Figuren-Baukasten

Jede Figur ist aus Teilen zusammengesetzt. Jedes Teil ist ein eigenes SVG mit festen Ankerpunkten.

| Teil | Varianten (Startumfang) | Animiert |
| --- | --- | --- |
| Körper / Kleidung | 5 | Wippen im Leerlauf |
| Kopfform | 5 | – |
| Frisur / Hut | 8 | – |
| Augen | 3 Formen × 4 Ausdrücke | Blinzeln, Ausdruck |
| Augenbrauen | 4 Ausdrücke | Ausdruck |
| Unterkiefer | 3 Formen | Klappt beim Sprechen |
| Accessoire (Brille, Ohrring, Schnurrbart …) | 6 | – |

Farben (Haut, Haare, Kleidung, Akzent) kommen aus den Daten, nicht aus den SVGs.

Beispiel im Fall-JSON pro Figur:

```json
"look": {
  "body": "coat",
  "head": "long",
  "hair": "bob",
  "eyes": "round",
  "jaw": "narrow",
  "accessories": ["earring"],
  "colors": { "skin": "#E8B98F", "hair": "#2E2A28", "clothes": "#6B3D5A", "accent": "#D4A72C" }
}
```

### Ausdrücke

`neutral`, `nervous`, `angry`, `caught`. Der Ausdruck kommt aus dem Spielzustand (Code), nie aus der KI.

### Animationszustände einer Figur

| Zustand | Wann | Was passiert |
| --- | --- | --- |
| `idle` | Nichts passiert | Leichtes Wippen (ca. 5 s), Blinzeln alle 3–6 s zufällig |
| `thinking` | Modell rechnet, noch kein Text | Blick zur Seite, Finger trommeln oder Zug an der Zigarette |
| `talking` | Text streamt | Kiefer klappt (ca. 160 ms), stoppt genau wenn der Text fertig ist |
| `shock` | Beweis trifft (Code entscheidet) | Wackeln (ca. 450 ms), Schweisstropfen, "!"-Marke, Wechsel zu `caught` oder `nervous` |

Kiefer und Text laufen synchron, weil der Kiefer genau so lange klappt, wie Tokens vom Modell ankommen.

## Weitere Ansichten (Vorschlag Claude, gleicher Stil)

| Ansicht | Idee |
| --- | --- |
| Modell laden | "Pulling the case files…", Aktenstapel wächst als Fortschritt, Hinweis bei fehlendem WebGPU |
| Start / Fall-Einführung | Akte klappt auf, Fotos und Tatort-Text rutschen heraus |
| Verdächtige | Papier-Personalakten nebeneinander, Stempel "INTERVIEWED" nach dem ersten Verhör |
| Beweise | Karten auf dem Tisch, Beweis zeigen = Karte schiebt sich zur Figur |
| Notizbuch (Etappe 6) | Papier-Notizbuch, Widersprüche bekommen roten Strich |
| Anklage | Roter Stempel "CHARGED" knallt auf die Akte, kurzes Wackeln |
| Auflösung | Letzter Bericht als getippte Seite |

## Farben

| Token | Wert | Verwendung |
| --- | --- | --- |
| `ink` | `#1B1714` | Grundfläche, Rahmen der App |
| `wall` | `#262B33` | Rückwand Verhörraum |
| `wall-dark` | `#1E2229` | Gerissene Kante oben |
| `table` | `#4A3B30` | Tisch |
| `paper` | `#EFE6D2` | Helles Papier, Eingabefeld, aktive Reiter |
| `paper-edge` | `#FFF8EC` | Schnittkanten |
| `dialog` | `#0F0C0A` | Dialogbox |
| `dialog-border` | `#5A4A3A` | Rahmen Dialogbox |
| `red` | `#8E2A1E` | Akzent: Stempel, Beweis-Knopf, Hutband |
| `lamp` | `#F2D49B` (ca. 14 % Deckkraft) | Lichtkegel |
| `glass` | `#B87430` / `#D99A45` / `#E2AE63` | Aschenbecher |
| `ash` | `#6E675E` / `#9A948A` / `#C9C3B8` | Asche |

## Schrift

- **Special Elite** (Google Fonts): Namen, Dialogtext, Reiter, Stempel, Buttons.
- Falls der Dialogtext bei langen Antworten schlecht lesbar ist: **Courier Prime** als Ersatz für den Fliesstext (Entscheidung beim Bauen nach Test).

## Leistung und Barrierefreiheit

- Nur `transform` und `opacity` animieren, keine Filter, keine Schatten-Animationen.
- Dauer-Animationen (Regen, Lampe, Rauch, Dampf) mit einem Schalter "Ambient effects" abschaltbar.
- `prefers-reduced-motion`: Dauer-Animationen aus, Text erscheint sofort.
- Kontrast Dialogtext auf Dialogbox mindestens 4.5:1.
- Alles per Tastatur bedienbar (Reiter, Eingabe, Beweis zeigen, Anklage).

## Zuständigkeit

| Bereich | Wer |
| --- | --- |
| Figuren-Teile, Szene, Requisiten zeichnen (SVG) | Arthihan, Nicola hilft beim Look der Fall-Figuren |
| Baukasten-Komponente, Animationen, Dialogbox | Arthihan |
| `look` pro Figur im Fall-JSON, Requisiten als Hinweise | Nicola |

## Offen für die Umsetzung

- Genaue Ankerpunkte und Grössen der Teile.
- Welche Papier-Textur (eigener Scan oder freie Textur mit passender Lizenz).
- Ob der Baukasten als SVG-Sprites oder als React-Komponenten pro Teil gebaut wird.
- Timing-Feinschliff aller Animationen nach Test auf den Schul-Laptops.
