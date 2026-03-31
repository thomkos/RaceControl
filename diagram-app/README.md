# DiagramApp — Offline Flowchart Editor

Een lokale, offline-first diagramtool geïnspireerd op Whimsical. Draait volledig in de browser — geen installatie, geen cloud, geen telemetrie.

## Snel starten

```bash
cd diagram-app
npm install
npm run dev
```

Open vervolgens `http://localhost:5173` in je browser.

## Builden (productie)

```bash
npm run build
# Output staat in dist/ — open dist/index.html direct in een browser (offline)
npm run preview  # lokale preview van de build
```

## Bediening

| Actie | Toets / Muisknop |
|---|---|
| Selecteren | `V` |
| Rechthoek plaatsen | `R` dan klik op canvas |
| Ruit plaatsen | `D` dan klik |
| Cirkel plaatsen | `C` dan klik |
| Tekst plaatsen | `X` dan klik |
| Verbinding trekken | `E`, klik op anker van shape 1, klik op anker van shape 2 |
| Label bewerken | Dubbelklik op shape |
| Verwijderen | `Delete` of `Backspace` |
| Ongedaan maken | `Ctrl+Z` |
| Opnieuw | `Ctrl+Y` of `Ctrl+Shift+Z` |
| Alles selecteren | `Ctrl+A` |
| Annuleren / deselect | `Escape` |
| Zoom | Scroll-wheel op canvas |
| Pan | Sleep op leeg canvas |

## Bestandsformaten

- **Opslaan/laden**: `.json` (eigen formaat, human-readable)
- **Export PNG**: 2× pixelratio (print-kwaliteit)
- **Export SVG**: vectorieel, schaalbaar
- **Export JSON**: zelfde als opslaan — uitwisselbaar

### JSON-schema

```jsonc
{
  "id": "uuid-v4",
  "version": "1.0",
  "name": "Diagramnaam",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "viewport": { "x": 0, "y": 0, "scale": 1 },
  "nodes": [{
    "id": "uuid", "type": "rectangle|diamond|circle|text",
    "x": 100, "y": 200, "width": 160, "height": 80,
    "label": "Stap 1",
    "style": { "fill": "#fff", "stroke": "#4a4a4a", "strokeWidth": 2, "fontSize": 14, "fontColor": "#1a1a1a" }
  }],
  "edges": [{
    "id": "uuid", "fromNodeId": "uuid", "toNodeId": "uuid",
    "fromAnchor": "right", "toAnchor": "left",
    "label": "",
    "style": { "stroke": "#555", "strokeWidth": 2, "arrowEnd": true, "dashed": false }
  }]
}
```

## Tech stack

| Laag | Technologie |
|---|---|
| Framework | React 18 + TypeScript |
| Bundler | Vite 5 |
| Canvas | react-konva + Konva.js 9 |
| State/Undo | useReducer + custom useHistory hook |
| File I/O | Browser File API (geen server) |
| Export | Konva.toDataURL() (PNG), eigen SVG-serializer |

## Huidige beperkingen (MVP)

- Label-editing via `window.prompt()` (simpel maar functioneel)
- Geen orthogonale / auto-routing connectors (rechte bezier-curves)
- Geen multi-select resizing
- Geen PDF export
- Geen templates
- Geen BPMN/UML symbolenbibliotheek
- Geen undo voor viewport-wijzigingen
- Geen touch/tablet ondersteuning

## Backlog (v1 / v2)

- [ ] In-place label editor (HTML overlay)
- [ ] Orthogonale connector routing
- [ ] PDF export (jsPDF)
- [ ] Template galerie (flowchart, swimlane, ERD)
- [ ] BPMN-symbolen uitbreiding
- [ ] Multi-select resize
- [ ] Groeperen van shapes
- [ ] Commentaar/notities per shape
- [ ] Toetsenbord-navigatie tussen shapes
- [ ] SVG import
- [ ] Donker/licht thema toggle
- [ ] Automatisch opslaan naar IndexedDB
