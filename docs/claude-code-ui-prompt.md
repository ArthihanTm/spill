# Prompt für Claude Code: UI/UX von Spill

Diesen Prompt in eine neue Claude-Code-Sitzung im Spill-Repo kopieren (alles im Codeblock).

```text
Du gestaltest und baust das UI/UX des Browser-Detektivspiels "Spill" fertig. Ziel: ein komplettes, schönes,
spielbares Erlebnis im Stil "Noir-Papiertheater", das nicht nach generischer KI-Oberfläche aussieht.

## Erst lesen, dann planen

Lies zuerst und fasse in wenigen Sätzen zusammen, was du verstanden hast:
- README.md, ETAPPEN.md
- docs/superpowers/specs/2026-12-01-visual-design-design.md (das Design-Dokument, verbindlich)
- docs/fall-format.md und src/cases/ashford-emerald.json (der Fall)
- src/screens/ (LoadingScreen, InterrogationScreen), src/paper/ (Papierbühne und -puppen), src/dialog/,
  src/scene/ambient.tsx, src/theme/tokens.css, src/app.css
- src/game/ (Spielzustand, Beweis-Regeln rules.ts, Anklage accusation.ts, prompt.ts, useInterrogation.ts)
- design/ (Bildvorlagen: figuren/, buehne/, requisiten/requisiten-freigestellt.png, referenzen/)

Danach: Schlag 2 bis 3 Richtungen für das Gesamt-Layout vor (kurz, mit ASCII-Skizze), empfiehl eine, und warte
auf meine Wahl, bevor du grössere Umbauten machst.

## Was es schon gibt (nicht neu bauen, sondern weiterverwenden)

- Ladebildschirm "Pulling the case files…" mit Aktenstapel und Fortschritt, Demo-Knopf ohne WebGPU.
- Verhör: Reiter pro Verdächtigem, Papierbühne (Raum hinten, Tisch mit Aschenbecher und Tasse vorne),
  Papierpuppe mit Kiefer, der sich beim Sprechen um die Messing-Klammer dreht, vier Ausdrücke, Dialogbox mit
  Schreibmaschinen-Schrift, Eingabezeile, Schalter "Ambient effects".
- Spiellogik ist fertig und getestet: presentEvidence() (Beweis zeigen), accuse() (Anklage), GameState,
  statePrompts(), expressionFor(). Die UI ruft diese Funktionen auf, sie entscheidet nichts selbst.

## Was fehlt (das ist deine Aufgabe)

1. Start / Fall-Intro (Issue #29): aufgeschlagene Fallakte mit Setting, Tat und Aufgabe aus caseData.intro,
   Stempel "OPEN", Knopf "Start the interrogation". Danach erst das Modell laden oder parallel laden.
2. Beweise (Issue #23): Beweiskarten aus GameState.foundEvidence, Karte wählen und der aktiven Figur zeigen
   → presentEvidence(). Reaktion (rule.reaction) erscheint als kursive Erzähl-Zeile in der Dialogbox, die Puppe
   wechselt in den Schock-Zustand (450 ms), dann in den neuen Ausdruck. Neue Beweise "fliegen" sichtbar in die
   Sammlung. Ohne Wirkung: kurze Rückmeldung ("Victor shrugs.") statt nichts.
3. Notizbuch (Issue #36): pro Figur die bisherigen Aussagen (aus useInterrogation.history), Widersprüche
   markierbar (roter Faden / Strich). Erst nur manuell markieren, keine KI-Auswertung.
4. Anklage (Issue #28): Verdächtigen wählen, Beweise beilegen, Bestätigen → accuse(). Klar machen, dass es
   nur einen Versuch gibt.
5. Auflösung: getippter Abschlussbericht mit result.text, Stempel "CASE CLOSED" oder "CASE LOST", Zeitablauf
   aus solution.timeline, Knopf "Play again".
6. Navigation dazwischen: Verhör ↔ Beweise ↔ Notizbuch ohne Seitenwechsel, Anklage jederzeit erreichbar.
7. Kleine UX-Lücken im Verhör: sichtbares "denkt nach…", während das Modell rechnet; Fehlerzustand, wenn eine
   Antwort scheitert; Tastatur-Kürzel (z. B. 1–4 für Verdächtige); Zähler, wie viele Fragen man gestellt hat.

## Gestaltung

- Alles ist aus Papier: Reiter sind Karteireiter, Knöpfe sind Stempel oder getippte Etiketten, Panels sind
  Karten und Aktenmappen, Hervorhebungen sind roter Stift oder roter Faden.
- Farben nur aus src/theme/tokens.css. Schrift: Special Elite für Namen, Dialog, Knöpfe; für lange Texte
  (Auflösung, Notizbuch) darf eine ruhigere Schreibmaschinen- oder Serifenschrift dazukommen.
- Nutze die Bildvorlagen in design/requisiten/requisiten-freigestellt.png (Foto, Notiz, Aktenstapel) für
  Beweiskarten und Akten. Ausschneiden mit transparentem Hintergrund, als WebP unter src/assets/.
- Bewegungen sind Papier-Bewegungen: Karten schieben, Stempel knallen, Akte klappt auf. Kurz (150–400 ms),
  ruhig, nie verspielt-hüpfend.

Anti-Slop, ausdrücklich verboten: Verläufe, Glassmorphism, weiche generische Schatten, Pillen-Knöpfe mit
grossen Rundungen, Emojis, Icons im Stil einer Business-App, Inter/Roboto als Hauptschrift, zentrierte
Hero-Layouts mit Untertitel, alles gleich gross und gleich wichtig.

## Harte Regeln

- Spieltexte auf Englisch. Code-Kommentare auf Englisch.
- Nur transform und opacity animieren. prefers-reduced-motion respektieren, Dauer-Effekte hängen am
  Ambient-Schalter (useAmbient()).
- Muss auf 1280 × 720 (Fensterhöhe ca. 650 px) komplett nutzbar sein, ohne dass die Eingabe verschwindet.
- Alles per Tastatur bedienbar, sichtbarer Fokus, Kontrast Text mindestens 4.5:1, Dialog mit aria-live.
- Keine neuen grossen Abhängigkeiten ohne Rückfrage. React 19, Vite, TypeScript, vorhandene Struktur.
- Die KI entscheidet nichts: Beweis-Wirkung, Ausdruck und Anklage kommen immer aus src/game/.

## Arbeitsweise

- Eigener Branch (z. B. feature/ui-screens), kleine Commits pro Ansicht.
- Testgetrieben mit Vitest und Testing Library: erst der fehlschlagende Test, dann der Code.
  Bestehende Tests müssen grün bleiben (npm test), dazu npm run lint und npm run build.
- Nach jeder Ansicht im Browser prüfen: npm run dev, dann http://localhost:5173/spill/?model=fake
  (Demo ohne Modell), bei 1280 × 800 und 1280 × 650, auch mit "prefers-reduced-motion".
  Screenshots ansehen und kritisch beurteilen, nicht nur "läuft".
- Am Ende: kurze Liste, was fertig ist, was du bewusst weggelassen hast und was du entschieden hast.

## Fertig, wenn

- Ein ganzer Durchlauf geht ohne Entwicklerwissen: Start → Intro → Verhör → Beweise zeigen → Notizbuch →
  Anklage → Auflösung → Play again.
- Jede Ansicht hat Leer-, Lade- und Fehlerzustand, wo es einen geben kann.
- Alle Tests, Lint und Build sind grün, und die Ansichten sind im Browser geprüft.
```
