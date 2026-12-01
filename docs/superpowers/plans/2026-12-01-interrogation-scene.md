# Verhör-Szene (Noir-Papiertheater) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine spielbare Demo der Verhör-Szene: Papierpuppe aus dem Figuren-Baukasten, deren Kiefer synchron zu gestreamtem Text klappt, Dialogbox, Tisch mit Kaffee, Aschenbecher und Zigarette, die die vergangene Zeit zeigen.

**Architecture:** Reine Funktionen (`tableTime`, `toPuppetState`) und Hooks (`useStreamedText`, `useBlink`, `useAmbient`) tragen die Logik und sind mit Vitest getestet. React-Komponenten rendern SVG-Ebenen; alle Animationen sind CSS-Klassen auf `transform`/`opacity`. Text kommt als `AsyncIterable<string>`; in diesem Plan aus `fakeStream`, später aus WebLLM über dieselbe Schnittstelle.

**Tech Stack:** React 19, Vite 8, TypeScript, oxlint, Vitest + Testing Library + jsdom (neu).

**Spec:** `docs/superpowers/specs/2026-12-01-visual-design-design.md`

## Global Constraints

- Nur `transform` und `opacity` animieren, keine Filter, keine Schatten-Animationen.
- `prefers-reduced-motion`: Dauer-Animationen aus, Text erscheint sofort.
- Dauer-Animationen (Regen, Lampe, Rauch, Dampf) per Schalter "Ambient effects" abschaltbar.
- Gestaltet für Laptop-Breite ab 1280 × 720.
- Kein 3D, kein WebGL, keine Stimme.
- Spieltexte auf Englisch (Namen, Dialog, Buttons, Platzhalter).
- Schnittkante aller Papierteile: 3 px, `#FFF8EC`.
- Schrift: Special Elite (Google Fonts) für Namen, Dialog, Reiter, Buttons.
- Farben exakt aus der Spec-Tabelle "Farben" (`ink #1B1714`, `wall #262B33`, `wall-dark #1E2229`, `table #4A3B30`, `paper #EFE6D2`, `paper-edge #FFF8EC`, `dialog #0F0C0A`, `dialog-border #5A4A3A`, `red #8E2A1E`, `lamp #F2D49B` bei 14 %, `glass #B87430/#D99A45/#E2AE63`, `ash #6E675E/#9A948A/#C9C3B8`).
- Ausdrücke `neutral | nervous | angry | caught` und Zustände `idle | thinking | talking | shock` kommen aus dem Code, nie aus der KI.
- Kontrast Dialogtext auf Dialogbox mindestens 4.5:1. Alles per Tastatur bedienbar.

## Review Focus

1. Neue Frage oder Verdächtigen-Wechsel, während noch Text streamt: alter Text stoppt sofort, kein Mischtext, Kiefer hört auf. Test in Task 2 und Task 8.
2. `look` verweist auf eine unbekannte Teil-ID (Tippfehler im Fall-JSON): Figur rendert mit Standard-Teil statt abzustürzen. Test in Task 3.
3. Sehr lange Antwort (600+ Zeichen): Dialogbox scrollt in sich selbst, Eingabezeile bleibt sichtbar. Test in Task 5.
4. Stream bricht mit Fehler ab oder liefert gar nichts: Phase wird `done`, Teiltext bleibt stehen, Kiefer stoppt. Test in Task 2.
5. `localStorage` nicht verfügbar (privates Fenster): Ambient-Schalter funktioniert trotzdem im Speicher. Test in Task 7.

## Nicht in diesem Plan

- Endgültige Zeichnungen: Die Teil-Komponenten enthalten Platzhalter-Formen im Stil der Mockups. Arthihan ersetzt sie später durch Figma/Inkscape-SVGs, ohne die Schnittstellen zu ändern.
- Papier-Textur, WebLLM, andere Ansichten (Laden, Start, Anklage, Notizbuch), anklickbare Gegenstände als Hinweise (braucht Beweis-Logik aus Etappe 3).

## Dateistruktur

| Datei | Verantwortung |
| --- | --- |
| `src/test/setup.ts` | jest-dom Matcher |
| `src/theme/tokens.css` | Farb-Tokens, Schrift, reduced motion |
| `src/scene/tableTime.ts` | Fragen-Anzahl → Zustand des Tisches |
| `src/dialog/useStreamedText.ts` | Stream → Text und Phase |
| `src/character/types.ts` | `CharacterLook`, `Expression`, `PuppetState` |
| `src/character/puppetState.ts` | Phase + Schock → `PuppetState` |
| `src/character/parts/*.tsx` | Teil-Varianten pro Teil-Art, Registry |
| `src/character/Puppet.tsx`, `puppet.css` | Puppe zusammensetzen, Animationen |
| `src/character/useBlink.ts` | Zufälliges Blinzeln |
| `src/dialog/DialogBox.tsx`, `dialog.css` | Dialogbox |
| `src/scene/props/Ashtray.tsx`, `CoffeeCup.tsx` | Tisch-Requisiten |
| `src/scene/ambient.tsx` | Ambient-Schalter mit Kontext |
| `src/scene/InterrogationScene.tsx`, `scene.css` | Bühne mit allen Ebenen |
| `src/demo/fakeStream.ts`, `demoSuspects.ts` | Platzhalter-Text und Demo-Figuren |
| `src/App.tsx` | Demo zusammenstecken |

---

### Task 1: Test-Werkzeug, Design-Tokens und Tisch-Zeit

**Files:**
- Modify: `package.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/index.css`
- Delete: `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`
- Create: `src/test/setup.ts`, `src/theme/tokens.css`, `src/scene/tableTime.ts`
- Test: `src/scene/tableTime.test.ts`

**Interfaces:**
- Produces: `npm test` (Vitest, jsdom); CSS-Variablen `--ink`, `--wall`, `--wall-dark`, `--table`, `--paper`, `--paper-edge`, `--dialog`, `--dialog-border`, `--red`, `--font-type`; `interface TableTime { cigaretteLeft: number; butts: number; coffeeLevel: number; steaming: boolean }`; `tableTime(questionsAsked: number): TableTime`

- [ ] **Step 1: Test-Abhängigkeiten installieren und einrichten**

Run: `npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom`
In `vite.config.ts` `/// <reference types="vitest/config" />` und `test: { environment: 'jsdom', setupFiles: ['src/test/setup.ts'] }` ergänzen (`base: '/spill/'` bleibt). `package.json`: `"test": "vitest run"`. `src/test/setup.ts` importiert `@testing-library/jest-dom/vitest`.

- [ ] **Step 2: Vite-Demo entfernen, Tokens anlegen**

Dateien unter "Delete" löschen. `src/index.css` leert sich bis auf `@import './theme/tokens.css';` und `body { margin: 0; background: var(--ink); }`. `tokens.css` definiert die Farben aus Global Constraints als `:root`-Variablen und `--font-type: 'Special Elite', 'Courier Prime', monospace`. In `index.html` Google-Fonts-Link für Special Elite.

- [ ] **Step 3: Failing test schreiben**

```ts
import { describe, it, expect } from 'vitest'
import { tableTime } from './tableTime'

describe('tableTime', () => {
  it('starts with a fresh cigarette, two butts, full steaming coffee', () => {
    expect(tableTime(0)).toEqual({ cigaretteLeft: 1, butts: 2, coffeeLevel: 1, steaming: true })
  })
  it('burns the cigarette over six questions', () => {
    const t = tableTime(3)
    expect(t.cigaretteLeft).toBeCloseTo(0.5)
    expect(t.butts).toBe(2)
    expect(t.coffeeLevel).toBeCloseTo(0.7)
    expect(t.steaming).toBe(true)
  })
  it('stops steaming after four questions', () => {
    expect(tableTime(4).steaming).toBe(false)
  })
  it('adds a butt and lights a new cigarette every six questions', () => {
    const t = tableTime(6)
    expect(t.cigaretteLeft).toBe(1)
    expect(t.butts).toBe(3)
    expect(t.coffeeLevel).toBeCloseTo(0.4)
  })
  it('caps butts at 8 and coffee at 0.1', () => {
    const t = tableTime(100)
    expect(t.butts).toBe(8)
    expect(t.coffeeLevel).toBeCloseTo(0.1)
  })
  it('treats negative or non-finite input as 0', () => {
    expect(tableTime(-1)).toEqual(tableTime(0))
    expect(tableTime(Number.NaN)).toEqual(tableTime(0))
  })
})
```

- [ ] **Step 4: Test laufen lassen**

Run: `npm test -- src/scene/tableTime.test.ts`
Expected: FAIL, `tableTime` nicht gefunden.

- [ ] **Step 5: `tableTime(questionsAsked: number): TableTime` implementieren**

Werte: `q` = ganzzahlig, mindestens 0. `cigaretteLeft = 1 - (q % 6) / 6`, `butts = min(2 + floor(q / 6), 8)`, `coffeeLevel = max(1 - 0.1 * q, 0.1)`, `steaming = q < 4`.

- [ ] **Step 6: Tests, Build und Lint**

Run: `npm test && npm run build && npm run lint`
Expected: alle Tests grün, Build ohne Fehler, Lint ohne Fehler. `App.tsx` darf vorerst einen leeren `<main />` rendern, damit der Build ohne die gelöschten Assets läuft.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Add Vitest, design tokens and table time logic"
```

---

### Task 2: Gestreamter Text

**Files:**
- Create: `src/dialog/useStreamedText.ts`, `src/demo/fakeStream.ts`
- Test: `src/dialog/useStreamedText.test.tsx`, `src/demo/fakeStream.test.ts`

**Interfaces:**
- Produces: `type StreamPhase = 'idle' | 'thinking' | 'talking' | 'done'`; `useStreamedText(stream: AsyncIterable<string> | null): { text: string; phase: StreamPhase; error: boolean }`; `fakeStream(text: string, opts?: { thinkMs?: number; wordMs?: number }): AsyncIterable<string>` (Standard `thinkMs` 700, `wordMs` 90)

- [ ] **Step 1: Failing tests schreiben**

Mit einem Test-Helfer `controlledStream()`, der Chunks per `push(s)`, `end()` und `fail()` freigibt. Tests:
- `null` → `{ text: '', phase: 'idle', error: false }`
- neuer Stream ohne Chunk → `phase: 'thinking'`
- nach `push('I was ')`, `push('home.')` → `text: 'I was home.'`, `phase: 'talking'`
- nach `end()` → `phase: 'done'`
- `end()` ohne einen Chunk → `phase: 'done'`, `text: ''`
- `push('Partial')` dann `fail()` → `text: 'Partial'`, `phase: 'done'`, `error: true`
- Stream A wechselt zu Stream B, danach `push` auf A → Text enthält nichts von A, nur B
- `fakeStream('I was home.', { thinkMs: 0, wordMs: 0 })` liefert zusammengefügt genau `'I was home.'`

- [ ] **Step 2: Tests laufen lassen**

Run: `npm test -- src/dialog src/demo`
Expected: FAIL, Module fehlen.

- [ ] **Step 3: `useStreamedText` und `fakeStream` implementieren**

`useStreamedText`: in `useEffect` pro Stream eine Lauf-ID; Chunks einer veralteten ID ignorieren und im Cleanup `iterator.return?.()` aufrufen. `fakeStream`: async generator, wartet `thinkMs`, gibt Wörter inklusive folgendem Leerzeichen mit `wordMs` Abstand aus.

- [ ] **Step 4: Tests laufen lassen**

Run: `npm test -- src/dialog src/demo`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/dialog src/demo
git commit -m "Add streamed text hook and fake stream"
```

---

### Task 3: Figuren-Baukasten und Puppe

**Files:**
- Create: `src/character/types.ts`, `src/character/puppetState.ts`, `src/character/parts/index.ts`, `src/character/parts/body.tsx`, `head.tsx`, `hair.tsx`, `eyes.tsx`, `brows.tsx`, `jaw.tsx`, `accessories.tsx`, `src/character/Puppet.tsx`
- Test: `src/character/puppetState.test.ts`, `src/character/parts/index.test.ts`, `src/character/Puppet.test.tsx`

**Interfaces:**
- Consumes: `StreamPhase` (Task 2)
- Produces:
  - `type Expression = 'neutral' | 'nervous' | 'angry' | 'caught'`
  - `type PuppetState = 'idle' | 'thinking' | 'talking' | 'shock'`
  - `interface CharacterLook { body: string; head: string; hair: string; eyes: string; jaw: string; accessories: string[]; colors: { skin: string; hair: string; clothes: string; accent: string } }` (Form wie Spec-Beispiel)
  - `toPuppetState(phase: StreamPhase, shocked: boolean): PuppetState`
  - `type PartKind = 'body' | 'head' | 'hair' | 'eyes' | 'brows' | 'jaw' | 'accessory'`
  - `type Part = (props: { expression: Expression; blinking: boolean }) => React.JSX.Element`
  - `resolvePart(kind: PartKind, id: string): Part`
  - `<Puppet look={CharacterLook} expression={Expression} state={PuppetState} blinking={boolean} />`

- [ ] **Step 1: Failing tests schreiben**

- `toPuppetState`: `('talking', true)` → `'shock'`; `('thinking', false)` → `'thinking'`; `('talking', false)` → `'talking'`; `('done', false)` und `('idle', false)` → `'idle'`.
- `resolvePart('hair', 'bob')` gibt die registrierte Variante zurück; `resolvePart('hair', 'typo')` gibt die Standard-Variante zurück und ruft `console.warn` genau einmal pro unbekannter ID auf.
- `Puppet`: rendert `<svg viewBox="0 0 200 240">` mit `data-state` gleich `state` und `data-expression` gleich `expression`; setzt `--skin`, `--hair`, `--clothes`, `--accent` als Inline-Style aus `look.colors`; das Kiefer-Element hat die Klasse `puppet__jaw`; Look mit unbekannter `hair`-ID rendert ohne Fehler.

- [ ] **Step 2: Tests laufen lassen**

Run: `npm test -- src/character`
Expected: FAIL, Module fehlen.

- [ ] **Step 3: Typen, `toPuppetState` und Teile implementieren**

Jede Teil-Datei exportiert ein `Record<string, Part>` mit dem Schlüssel `default` plus mindestens einer weiteren Variante (Startumfang: `body`: `default`, `coat`; `head`: `default`, `long`; `hair`: `default`, `bob`, `fedora`; `eyes`: `default`, `round`; `brows`: `default`; `jaw`: `default`, `narrow`; `accessory`: `default` (leer), `earring`). Alle Teile zeichnen im gemeinsamen Raster `0 0 200 240` mit Platzhalter-Polygonen im Mockup-Stil, Füllung aus `var(--skin)` usw., Rand `stroke="#FFF8EC" strokeWidth={3}`. `eyes` und `brows` zeichnen je Ausdruck eine andere Form; `eyes` zeichnet bei `blinking` geschlossene Striche. Hinter dem Kiefer liegt ein dunkles Rechteck `#3B1F1F` als Mundöffnung.

- [ ] **Step 4: `Puppet` implementieren**

Reihenfolge der Ebenen: body, Mundöffnung, head, hair, eyes, brows, accessories, jaw (`<g className="puppet__jaw">`), Schweisstropfen (`puppet__sweat`), "!"-Marke (`puppet__bang`: Kreis `#FFF8EC` r=16 oben rechts neben dem Kopf, "!" in `#8E2A1E`). Wurzel-`<svg className="puppet">`.

- [ ] **Step 5: Tests laufen lassen**

Run: `npm test -- src/character`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/character
git commit -m "Add character parts kit and puppet"
```

---

### Task 4: Puppen-Animationen und Blinzeln

**Files:**
- Create: `src/character/puppet.css`, `src/character/useBlink.ts`
- Modify: `src/character/Puppet.tsx` (CSS importieren)
- Test: `src/character/useBlink.test.ts`

**Interfaces:**
- Consumes: `Puppet` mit `data-state` (Task 3)
- Produces: `useBlink(enabled: boolean, random?: () => number): boolean`

- [ ] **Step 1: Failing test schreiben**

Mit `vi.useFakeTimers()` und `random = () => 0`: Startwert `false`; nach 3000 ms `true`; nach weiteren 120 ms `false`; mit `enabled = false` bleibt es nach 10 000 ms `false`. Mit `random = () => 1` erst nach 6000 ms `true`.

- [ ] **Step 2: Test laufen lassen**

Run: `npm test -- src/character/useBlink.test.ts`
Expected: FAIL

- [ ] **Step 3: `useBlink` implementieren**

Nächstes Blinzeln nach `3000 + random() * 3000` ms, dauert 120 ms. Timer im Cleanup löschen.

- [ ] **Step 4: `puppet.css` schreiben**

Werte aus der Spec: `[data-state='idle']` und `[data-state='thinking']` wippen (`rotate` bis 1.2°, 5 s, Ursprung unten Mitte); `thinking` dreht zusätzlich Augen und Brauen 4 px zur Seite; `[data-state='talking'] .puppet__jaw` klappt mit `translateY(7px)`, 160 ms, `alternate`, endlos; `[data-state='shock']` wackelt 450 ms (`translateX` −6/6/−3/3 px), zeigt `.puppet__sweat` und `.puppet__bang` (`opacity` 0 → 1, 200 ms). Alle Elemente mit `transform-box: fill-box`. Unter `@media (prefers-reduced-motion: reduce)` und unter `.no-ambient` fallen Wippen weg; Kiefer und Schock bleiben, weil sie Spielinformation tragen.

- [ ] **Step 5: Tests, dann Sichtprüfung**

Run: `npm test -- src/character`
Expected: PASS. Sichtprüfung folgt in Task 8.

- [ ] **Step 6: Commit**

```bash
git add src/character
git commit -m "Add puppet animations and blinking"
```

---

### Task 5: Dialogbox

**Files:**
- Create: `src/dialog/DialogBox.tsx`, `src/dialog/dialog.css`
- Test: `src/dialog/DialogBox.test.tsx`

**Interfaces:**
- Produces: `<DialogBox speaker={string} text={string} streaming={boolean} />`

- [ ] **Step 1: Failing tests schreiben**

- Name erscheint in Grossbuchstaben: `speaker="Mrs. Oduya"` → Text `MRS. ODUYA`.
- Text-Bereich hat `aria-live="polite"` und enthält `text`.
- Bei `streaming` ist ein Element `.dialog__caret` sichtbar, sonst nicht.
- Bei 600 Zeichen Text hat der Text-Bereich die Klasse `dialog__text`, deren CSS `max-height` und `overflow-y: auto` setzt (per `getComputedStyle` nicht prüfbar in jsdom, daher Klasse prüfen), und `scrollTop` wird nach dem Update auf `scrollHeight` gesetzt.

- [ ] **Step 2: Tests laufen lassen**

Run: `npm test -- src/dialog/DialogBox.test.tsx`
Expected: FAIL

- [ ] **Step 3: `DialogBox` und `dialog.css` implementieren**

Hintergrund `var(--dialog)`, Rahmen 1 px `var(--dialog-border)`, Schrift `var(--font-type)` 15 px, Zeilenhöhe 1.4, Text `var(--paper)`; Name 12 px, Laufweite .08em, Farbe `#E8B98F`; `.dialog__text` `max-height: 7.5em; overflow-y: auto`. Caret blinkt per `opacity`, unter reduced motion statisch. Kein künstlicher Schreibmaschinen-Effekt: Text wird so angezeigt, wie er aus dem Stream kommt (erfüllt "Text erscheint sofort" bei reduced motion).

- [ ] **Step 4: Tests laufen lassen**

Run: `npm test -- src/dialog`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/dialog
git commit -m "Add noir dialog box"
```

---

### Task 6: Tisch-Requisiten

**Files:**
- Create: `src/scene/props/Ashtray.tsx`, `src/scene/props/CoffeeCup.tsx`, `src/scene/props/props.css`
- Test: `src/scene/props/props.test.tsx`

**Interfaces:**
- Consumes: `TableTime` (Task 1)
- Produces: `<Ashtray butts={number} cigaretteLeft={number} />`, `<CoffeeCup level={number} steaming={boolean} />`; beide rendern ein `<g>` zum Einbetten in die Szenen-SVG.

- [ ] **Step 1: Failing tests schreiben**

- `Ashtray butts={3}` rendert genau 3 Elemente `.ashtray__butt`.
- `Ashtray cigaretteLeft={0.5}`: Papier-Teil `.cigarette__paper` hat die halbe Breite von `cigaretteLeft={1}` (Attribut `width`).
- `Ashtray` rendert immer drei `.ashtray__rest` (Kerben) und genau eine `.cigarette__tip`.
- `CoffeeCup steaming={false}` rendert kein `.coffee__steam`; `steaming` rendert zwei.
- `CoffeeCup level={0.4}`: `.coffee__surface` liegt tiefer als bei `level={1}` (Attribut `cy` grösser).

- [ ] **Step 2: Tests laufen lassen**

Run: `npm test -- src/scene/props`
Expected: FAIL

- [ ] **Step 3: `Ashtray` implementieren**

Aufbau nach Spec-Abschnitt "Aschenbecher": Schatten, Seitenwand aus Bernstein-Glas (`#B87430`) mit Lichtkanten (`#E2AE63`, `#D99A45`), Rand-Ellipse `#D99A45` mit Schnittkante, drei Kerben `#8A5A22`, Innenschale `#6E675E`, Ascheschicht `#9A948A` mit Flocken `#C9C3B8`, Kippen (Filter `#C08A4A`, Papier `#EDE6D6`, Ende `#4A4540`, erste Kippe mit Lippenstift-Ring `#B3261E`, jede zweite geknickt), brennende Zigarette in der rechten Kerbe mit Glut über der Schale, Filter nach aussen. Rauch als zwei Pfade `.smoke` über der Glut. Vorlage: Mockup "spill_table_props_closeup".

- [ ] **Step 4: `CoffeeCup` implementieren**

Untertasse, Tasse `var(--paper)` mit rotem Streifen `var(--red)`, Henkel, Kaffee-Oberfläche `#3B2416` deren `cy` mit `level` sinkt, zwei Dampf-Pfade `.coffee__steam`.

- [ ] **Step 5: `props.css`**

Glut glimmt (`.cigarette__tip`, Farbwechsel ist hier erlaubt, da `fill` auf einem 3-px-Element billig ist, Zyklus 2.4 s), Rauch und Dampf steigen (`translateY` bis −46 px, `opacity` 0 → .6 → 0, 3.2 s, zweiter Pfad 1.6 s versetzt). Unter `.no-ambient` und reduced motion: Rauch und Dampf aus, Glut statisch.

- [ ] **Step 6: Tests laufen lassen**

Run: `npm test -- src/scene/props`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/scene/props
git commit -m "Add ashtray and coffee cup props"
```

---

### Task 7: Bühne und Ambient-Schalter

**Files:**
- Create: `src/scene/ambient.tsx`, `src/scene/InterrogationScene.tsx`, `src/scene/scene.css`
- Test: `src/scene/ambient.test.tsx`, `src/scene/InterrogationScene.test.tsx`

**Interfaces:**
- Consumes: `Puppet`, `Expression`, `PuppetState`, `CharacterLook` (Task 3), `Ashtray`, `CoffeeCup` (Task 6), `TableTime` (Task 1)
- Produces:
  - `<AmbientProvider>`; `useAmbient(): { ambient: boolean; setAmbient(on: boolean): void }`; Speicher-Schlüssel `spill.ambient`; Startwert gespeicherter Wert, sonst `!matchMedia('(prefers-reduced-motion: reduce)').matches`
  - `<InterrogationScene look={CharacterLook} expression={Expression} state={PuppetState} blinking={boolean} table={TableTime} />`

- [ ] **Step 1: Failing tests schreiben**

- `useAmbient`: `setAmbient(false)` schreibt `'false'` unter `spill.ambient`; neuer Provider liest es wieder.
- Wenn `localStorage.getItem` und `setItem` werfen: Startwert aus `matchMedia`, `setAmbient(false)` ändert den Wert trotzdem, kein Fehler.
- Mit gemocktem `matchMedia` (reduced motion) und leerem Speicher: `ambient` ist `false`.
- `InterrogationScene`: Wurzel hat die Klasse `no-ambient` genau dann, wenn `ambient` false ist; enthält genau ein `.puppet`, ein `.ashtray`, ein `.coffee`, ein `.scene__window` und ein `.scene__lamp`.

- [ ] **Step 2: Tests laufen lassen**

Run: `npm test -- src/scene`
Expected: FAIL

- [ ] **Step 3: `ambient.tsx` implementieren**

Jeder Speicher-Zugriff in `try/catch`.

- [ ] **Step 4: `InterrogationScene` und `scene.css` implementieren**

Eine SVG `viewBox="0 0 640 250"`, Ebenen in Spec-Reihenfolge: Rückwand `var(--wall)` mit gerissener Kante `var(--wall-dark)`, Fenster mit Papierrahmen und Regen (`.scene__rain`, `translateY` −40 → 40 px, 1.1 s linear), Lampe (`.scene__lamp`, schwingt 2°, 6 s) mit Lichtkegel `#F2D49B` bei `opacity: .14`, Puppe als verschachtelte `<svg x="160" y="70" width="140" height="180">` hinter dem Tisch (`Puppet` bekommt dafür optionale Props `x`, `y`, `width`, `height`, die es an die Wurzel-`<svg>` weitergibt), Tisch `var(--table)` mit Schnittkante, darauf zwei Beweiskarten, `Ashtray` links, `CoffeeCup` rechts. Regen und Lampe unter `.no-ambient` und reduced motion still.

- [ ] **Step 5: Tests laufen lassen**

Run: `npm test -- src/scene`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/scene
git commit -m "Add interrogation stage and ambient toggle"
```

---

### Task 8: Demo zusammenstecken

**Files:**
- Create: `src/demo/demoSuspects.ts`, `src/app.css`
- Modify: `src/App.tsx`, `src/main.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: alles aus Task 1 bis 7
- Produces: `interface Suspect { id: string; name: string; look: CharacterLook; answers: string[]; reaction: string }`; `demoSuspects: Suspect[]` (drei Figuren: Victor Hale, Mrs. Oduya, Jonny Rook, Texte wie in den Mockups, englisch)

- [ ] **Step 1: Failing tests schreiben**

`App` mit `fakeStream` auf `thinkMs: 0, wordMs: 0` (per Prop oder Modul-Mock):
- Reiter für alle drei Verdächtigen; aktiver Reiter hat `aria-selected="true"`.
- Frage tippen und Enter (oder Button "Ask") → Dialogbox zeigt die erste Antwort der Figur, Name in Grossbuchstaben.
- Jede gestellte Frage erhöht die Fragen-Anzahl der aktiven Figur: nach 4 Fragen kein `.coffee__steam` mehr.
- Button "Show evidence" → `.puppet` hat `data-state="shock"`, dann erscheint `reaction` im Dialog, danach `data-state="idle"` und `data-expression="caught"`.
- Reiter-Wechsel während Text streamt (mit `wordMs` > 0 und Fake-Timern) → Dialog zeigt nur Text der neuen Figur.
- Leere Eingabe startet keinen Stream.
- Checkbox "Ambient effects" schaltet `no-ambient` auf der Szene.

- [ ] **Step 2: Tests laufen lassen**

Run: `npm test -- src/App.test.tsx`
Expected: FAIL

- [ ] **Step 3: `demoSuspects` und `App` implementieren**

Zustand in `App`: aktive Figur, pro Figur `questionsAsked` und `expression`, aktueller Stream, `shocked`. Puppen-Zustand über `toPuppetState(phase, shocked)`, Blinzeln über `useBlink(true)`. Szene in `<AmbientProvider>` (in `main.tsx`). Fragen-Anzahl ist pro Figur getrennt. Antwort-Index = `questionsAsked % answers.length`. "Show evidence": `shocked` 450 ms auf `true`, dann `reaction` streamen, `expression` auf `caught`. Layout nach Mockup: Reiter oben (aktiv `var(--paper)`, inaktiv `#3A332C`, rechts roter Reiter "Evidence"), Szene, Dialogbox, Eingabezeile (Platzhalter `Ask <Name> something...`, roter Button "Show evidence"), darunter Checkbox "Ambient effects". Rahmen `var(--ink)`, Breite höchstens 960 px, zentriert.

- [ ] **Step 4: Tests, Build, Lint**

Run: `npm test && npm run build && npm run lint`
Expected: alles grün.

- [ ] **Step 5: Sichtprüfung im Browser**

Run: `npm run dev`, Seite unter `http://localhost:5173/spill/` öffnen. Prüfen: Kiefer klappt nur während Text kommt; Figur blinzelt; Rauch, Dampf, Regen, Lampe bewegen sich; nach Schalter aus stehen sie still; "Show evidence" wackelt, Schweisstropfen erscheint; Reiter-Wechsel mitten im Text stoppt alten Text; Tastatur: Tab erreicht Reiter, Eingabe, Buttons, Checkbox. Mit DevTools "Emulate prefers-reduced-motion" prüfen.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Wire up interrogation scene demo"
```
