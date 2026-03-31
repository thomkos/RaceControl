# RaceControl Diagram

Een lokale (offline-first) flowchart/diagram applicatie als Whimsical-alternatief voor Visio.

## Hoe te runnen

**Vereisten:** Node.js 18+

```bash
cd diagram-app
npm install
npm run dev
```

Open vervolgens http://localhost:5173 in je browser.

## Hoe te builden

```bash
npm run build
```

De productie-build verschijnt in `dist/`. Open `dist/index.html` direct in de browser
(geen server nodig) of host via een simpele HTTP-server:

```bash
npm run preview
```

## Sneltoetsen

| Toets | Actie |
|-------|-------|
| V | Select-tool |
| R | Rectangle plaatsen |
| D | Diamond plaatsen |
| C | Circle plaatsen |
| T | Tekst plaatsen |
| L | Connector-tool |
| Ctrl+Z | Undo |
| Ctrl+Y | Redo |
| Ctrl+S | Opslaan als JSON |
| Ctrl+A | Alles selecteren |
| Delete | Selectie verwijderen |
| Escape | Tool resetten / deselecteren |

## Bestandsformaat

Diagrammen worden opgeslagen als `.rcd.json` (RaceControl Diagram JSON).
Het formaat is human-readable en versioned:

```json
{
  "$schema": "racecontrol-diagram/v1",
  "id": "uuid",
  "name": "Diagram naam",
  "shapes": [...],
  "connectors": [...]
}
```

## Export

- **JSON** – Ctrl+S of "Opslaan" knop → `.rcd.json`
- **SVG** – "SVG" knop → vectorbestand
- **PNG** – "PNG" knop → 2x retina PNG

## Huidige beperkingen (MVP)

- Geen PDF-export (backlog)
- Geen lasso-selectie (shift+klik werkt wel)
- Geen copy/paste (backlog)
- Connector routing is cubic bezier (geen orthogonale elbow routing)
- Geen undo bij shape-verplaatsing (wordt getriggerd bij volgende actie)
- Geen auto-save naar IndexedDB (backlog)
- Geen templates (backlog)
- Connector labels zijn niet editbaar via UI

## Backlog (v1 / v2)

- [ ] Lasso-selectie
- [ ] Copy/paste (Ctrl+C/V)
- [ ] PDF export (jsPDF)
- [ ] Auto-save naar IndexedDB
- [ ] 3 starter-templates
- [ ] Swimlane container shapes
- [ ] Properties panel voor connectors
- [ ] Orthogonale connector routing
- [ ] Connector label bewerken
- [ ] Draw.io (.xml) import
- [ ] Meerdere pagina's per diagram
- [ ] Minimap
- [ ] Zoek & vervang labels
