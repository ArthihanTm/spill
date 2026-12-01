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

- TypeScript
- WebLLM mit WebGPU (Modell wird am Anfang getestet)
- Fälle als JSON-Dateien
- Spielstand im Browser (localStorage)
- Hosting auf GitHub Pages
- UI-Framework noch offen
