# Ataraxia Demos

Four small, original, static websites made for demonstrating the Ataraxia browser in its promotional film.
All writing is original and all organisations and people in it are fictional. No backend, analytics,
tracking, cookies, accounts or external requests (fonts are the system's own).

| Site | Path | What it is |
|---|---|---|
| Field Notes | `field-notes/` | An editorial journal about photography, travel and attention, with a long-form essay |
| The Studio | `studio/` | A moodboard: photo references, palettes, type specimens, layout studies |
| Atlas | `atlas/` | Travel research: destination cards, a comparison table and an 8-day itinerary |
| Folio | `folio/` | A small document editor (contenteditable), saved to this browser's localStorage only |

## Replacing photo placeholders

Every photo area is a *slot* with a name, shown on its "Placeholder · name" label.

1. Copy an approved image into `shared/photos/`, for example `shared/photos/fn-lead.jpg`
   (JPEG, about 2400 px on the long edge, sRGB).
2. Add it to `shared/photos/photos.js`:

   ```js
   window.ATARAXIA_DEMO_PHOTOS = {
     "fn-lead": { src: "fn-lead.jpg", alt: "Salt flats at dusk", position: "50% 40%" },
   };
   ```

   `position` is optional (CSS `object-position`, to choose the crop).
3. Commit and push. Slots that aren't listed keep their procedural placeholder.

Slots and their shapes:

- **Field Notes:** `fn-lead` 3:2 · `fn-issue-plateau`, `fn-issue-studio`, `fn-issue-portfolio`, `fn-issue-kyoto` 4:5 ·
  `fn-article-hero` 21:10 · `fn-article-pair-a`, `fn-article-pair-b` 4:5 · `fn-article-wide` 16:9 ·
  `fn-related-itinerary`, `fn-related-studio`, `fn-related-portfolio` 4:5
- **The Studio:** `studio-01` 4:5 · `studio-02` 3:2 · `studio-03` 2:3 · `studio-04` 1:1 · `studio-05` 4:5 · `studio-06` 3:4 · `studio-07` 16:9
- **Atlas:** `atlas-feature` 16:10 · `atlas-qinghai`, `atlas-lijiang`, `atlas-xinjiang`, `atlas-kyoto`, `atlas-beijing`, `atlas-datong` 4:3 ·
  `atlas-trip-hero` 3:2 · `atlas-day-2`, `atlas-day-4`, `atlas-day-6` 16:9

## Folio

- Editing, selection, copy, cut and paste are the browser's own. Folio has no clipboard handlers.
- Text pasted from other pages keeps its words and structure. Folio's stylesheet makes it take on the document's typography.
- Toolbar: undo, redo, body text, heading, subheading, quotation, bold, italic, underline. ⌘B / ⌘I / ⌘U / ⌘Z / ⇧⌘Z.
- **Restore sample** puts the original document back (use it between takes).

## Local preview

```
python3 -m http.server 4310
```
