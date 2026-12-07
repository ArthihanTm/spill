# Spill

Ein Detektivspiel im Browser, bei dem man die Verdächtigen mit KI verhört.

Man bekommt einen Fall, verhört die Verdächtigen im Chat, sammelt Beweise und klagt am Ende jemanden an.
Der Fall ist als feste Daten (JSON) geschrieben: Täter, Alibis und Wissen jeder Figur. Die KI spielt nur die
Figuren und kennt jeweils nur deren eigenes Wissen. Ob ein Beweis eine Figur überführt, entscheidet der Code,
nicht die KI.

Das Sprachmodell läuft lokal im Browser (WebLLM mit WebGPU). Kein Server, keine Kosten pro Anfrage.

## Team

- Nicola Morganti: Spiellogik und Fall-Design
- Arthihan Thirumal: KI-Integration und Frontend

## Technik

- Spielsprache: Englisch (Texte, Fälle und Antworten der Figuren)
- TypeScript
- React mit Vite
- WebLLM mit WebGPU (Modell wird am Anfang getestet)
- Fälle als JSON-Dateien
- Spielstand im Browser (localStorage)
- Hosting auf GitHub Pages

## Entwicklung

Voraussetzung: Node.js 22 oder neuer.

```bash
npm install
npm run dev      # Entwicklungsserver
npm run build    # Typprüfung und Build nach dist/
npm run lint     # Linting mit oxlint
npm test         # Tests (Spiellogik und Fälle) mit vitest
npm run preview  # Build lokal ansehen
```

## Online

- Spiel: https://arthihantm.github.io/spill/
- Modelltest (Etappe 0): https://arthihantm.github.io/spill/modeltest.html — lädt ein WebLLM-Modell, stellt die Fragen aus
  [`docs/modelltest.md`](docs/modelltest.md) und erzeugt eine Ergebniszeile für die Tabelle dort. Lokal unter
  `http://localhost:5173/spill/modeltest.html`.

Jeder Push auf `main` wird automatisch getestet, gebaut und auf GitHub Pages veröffentlicht
(`.github/workflows/deploy.yml`).
