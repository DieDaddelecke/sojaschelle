# Sojaschelle

Ein grünes Retro-Beat'em-up im Browser (Satire, alle Figuren sind Karikaturen).

## Spielen

`index.html` über einen lokalen Webserver öffnen, zum Beispiel:

```bash
python3 -m http.server 8000
```

Dann <http://localhost:8000> aufrufen. Steuerung per Tastatur (Pfeile/WASD, X = Schlag, Leertaste = Sprung, C = Werfen, Enter = Pause) oder per Touch auf dem Smartphone.

## Ordner

- `index.html` – das komplette Spiel (Canvas, WebAudio, keine Abhängigkeiten)
- `assets/` – Figuren (LPC), Hintergründe, Boden, Auto; Lizenzen in `assets/CREDITS.txt` und `assets/licenses/`
- `pixelart/` – neue, noch nicht eingebaute Grafiken (Vorschauen)
- `tools/build/` – Skripte, mit denen die Grafiken erzeugt wurden
- `tools/test/` – Playwright-Tests (Bot-Durchlauf, Screenshots)
- `ASSETS.md` – Liste aller benötigten Assets mit Status

## Lizenzen

Die LPC-Grafiken stehen unter CC-BY-SA 3.0 / GPL 3.0. Die Namensnennung in `assets/CREDITS.txt` muss bei jeder Weitergabe erhalten bleiben. Das Kenney Pixel Vehicle Pack steht unter CC0.

Die Build-Skripte erwarten lokale Kopien des Universal-LPC-Spritesheet-Generators, der love2d-lpc-tiles und des Codixel-Skills; die Pfade stehen oben in den Skripten.
