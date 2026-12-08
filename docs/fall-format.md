# Fall-Format

Ein Fall ist eine JSON-Datei in `src/cases/`. Die verbindliche Definition sind die TypeScript-Typen in
[`src/game/types.ts`](../src/game/types.ts). Weil die Typen keine String-Literal-Unions verwenden, prüft schon
`npm run build`, ob eine importierte Fall-Datei die richtige Form hat. Die Prüfung beim Laden zur Laufzeit
(fehlende IDs, falsche Verweise) gehört zu Issue #10.

Alle Texte im Fall sind auf **Englisch**, weil das die Spielsprache ist.

## Grundidee

- Der Fall steht vollständig in den Daten: Tat, Täter, Wissen jeder Figur, Beweise, Lösung.
- Die KI bekommt pro Figur **nur** deren eigenes Wissen (`knowledge`, `secrets`, `lies`) und deren aktuellen
  Zustand. Ein Unschuldiger kann den Täter nicht verraten, weil er ihn nicht kennt.
- Was ein Beweis bei einer Figur auslöst, steht in `rules` und wird vom Code entschieden, nicht von der KI.
- `solution` und `resolution` landen nie in einem Prompt.

## Aufbau

```jsonc
{
  "id": "ashford-emerald",
  "title": "The Ashford Emerald",
  "intro": { "setting": "...", "crime": "...", "task": "..." },
  "characters": [ /* Figur, siehe unten */ ],
  "evidence":   [ /* Beweis, siehe unten */ ],
  "rules":      [ /* Regel, siehe unten */ ],
  "solution":   { "culprit": "victor", "requiredEvidence": ["cufflink", "buyer_email"], "motive": "...", "method": "...", "timeline": [] },
  "resolution": { "solved": "...", "insufficientEvidence": "...", "wrongSuspect": { "daniel": "..." } }
}
```

### `intro`

Text für den Startbildschirm: Ort (`setting`), was passiert ist (`crime`) und was der Spieler tun soll (`task`).
Darf die Lösung nicht verraten.

### Figur (`characters[]`)

| Feld | Bedeutung |
| --- | --- |
| `id` | Kurze ID, z. B. `"daniel"`. Wird in Regeln und Lösung verwendet. |
| `name`, `role`, `age`, `description` | Öffentlich, für die Übersicht der Verdächtigen. |
| `personality`, `speechStyle`, `behaviour` | Charakter, Sprechweise und Verhalten. Nur für den Prompt. |
| `knowledge` | Was die Figur weiss und auf Nachfrage erzählt. |
| `secrets` | Was die Figur weiss, aber nicht von sich aus sagt (siehe unten). |
| `lies` | Was die Figur falsch behauptet, und ab welchem Zustand sie damit aufhört. |
| `initialState` | Zustand am Anfang, muss in `states` vorkommen. |
| `states` | Mögliche Zustände. Sobald die Figur einen Zustand erreicht, wird sein `prompt` an ihren Prompt angehängt und bleibt auch in späteren Zuständen drin (`statePrompts`). So vergisst die Figur nicht, was sie schon zugegeben hat. Optional pro Zustand: `expression` (`neutral`, `nervous`, `angry`, `caught`) für das Gesicht der Puppe. Ohne Angabe: `neutral` im Anfangszustand, sonst `nervous`. |
| `look` | Optional. Aussehen der Papierpuppe: `body`, `head`, `hair`, `eyes`, `jaw`, `accessories` und `colors` (`skin`, `hair`, `clothes`, `accent`). Mögliche Teile stehen in `src/character/parts/`. Ohne Angabe bekommt jede Figur ein eigenes Standard-Aussehen. |

**Geheimnis (`secrets[]`)**

- `askedAbout`: Die Figur gibt es zu, wenn der Spieler direkt nach diesem Thema fragt.
- `inStates`: Die Figur gibt es zu, sobald sie in einem dieser Zustände ist (also nach einem Beweis).
- Keines von beiden: Die Figur verrät es im Verhör nie (z. B. die Schuld des Täters).

**Lüge (`lies[]`)**

`topic` ist das Thema, `claim` die falsche Aussage, `truth` die Wahrheit. In den Zuständen aus `droppedIn`
sagt die Figur die Wahrheit. Ein leeres `droppedIn` heisst: Die Figur bleibt bei der Lüge.

### Beweis (`evidence[]`)

| Feld | Bedeutung |
| --- | --- |
| `id`, `name`, `description` | ID und Text für die Anzeige. |
| `location` | Wo der Beweis gefunden wurde. |
| `availableFromStart` | `true`: Der Spieler hat ihn von Anfang an (Tatort). `false`: Eine Regel gibt ihn frei. |

### Regel (`rules[]`)

Eine Regel sagt: Wenn der Spieler Beweis `evidence` der Figur `character` zeigt, dann ...

| Feld | Bedeutung |
| --- | --- |
| `requiresState` | Optional. Regel greift nur, wenn die Figur in einem dieser Zustände ist. |
| `setState` | Optional. Neuer Zustand der Figur. |
| `revealsEvidence` | Optional. Beweise, die der Spieler dadurch bekommt. |
| `reaction` | Kurzer Erzähltext für den Chat, z. B. *"Daniel goes pale."* |

Pro Kombination aus Beweis und Figur greift höchstens eine Regel (die erste passende), und jede Regel greift nur
einmal. Gibt es keine passende Regel, passiert spielerisch nichts, die Figur reagiert nur im Chat.

### Lösung (`solution`)

`culprit` ist der Täter, `requiredEvidence` die Beweise, die man bei der Anklage vorlegen muss.
`motive`, `method` und `timeline` sind für uns als Autoren und für die Auflösung.

### Auflösung (`resolution`)

Texte am Ende: `solved` (richtiger Täter mit Beweisen), `insufficientEvidence` (richtiger Täter ohne genug
Beweise) und `wrongSuspect` (ein Text pro unschuldiger Figur).
