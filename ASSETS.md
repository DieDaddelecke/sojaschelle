# Sojaschelle – Asset-Liste

Spielauflösung **320 × 180**, Boden-Oberkante bei **y = 160**, Kachelgröße **16 px**.
Licht in allen Grafiken: **von links oben**.

Status:
- ✅ **fertig im Spiel**
- 🟡 **Vorschau fertig**, noch nicht eingebaut
- 🔧 **vorhanden, aber schwach** (sollte neu)
- ❌ **fehlt** bzw. ist nur ein Platzhalter im Code

---

## 1. Charaktere

Alle Figuren nutzen das LPC-Format: 64 × 64 px pro Frame, Blick nach rechts (links wird gespiegelt), Füße bei y = 62, Figur etwa 49 px hoch.

### 1.1 Spieler

| Asset | Inhalt | Status |
|---|---|---|
| Robert Habeck – Grund-Sheet | Laufen 9, Stoß 8, Schlag 6, Treffer/KO 6, Zauber/Jubel 7 | ✅ `assets/habeck.png` |
| Habeck mit Spaten | Laufen 9, Angriff 8 | ✅ (im selben Sheet) |
| Habeck mit Harke | Laufen 9, Angriff 8 | ✅ (im selben Sheet) |
| Idle / Atmen | 2–4 Frames | ❌ (nutzt Lauf-Frame 0) |
| Sprung | Absprung, Steigen, Fallen, Landen (4) | ❌ (nutzt Lauf-Frames) |
| Sprungtritt | 2–3 Frames | ❌ (nutzt Stoß-Frame 5) |
| Werfen | 3–4 Frames | ❌ (nutzt Schlag-Frame 4) |
| Aufstehen nach KO | 4 Frames | ❌ (Treffer-Animation rückwärts) |
| HUD-Porträt | 16 × 16 Kopf | 🔧 (Ausschnitt aus Sheet) |

### 1.2 Gegner

| Asset | Rolle | Animationen | Status |
|---|---|---|---|
| Besorgter Bürger | Nahkampf, Level 1–3 | Laufen, Schlag, Treffer, Zauber | ✅ `buerger.png` |
| Coronaleugner (Aluhut) | Fernkampf, wirft Klopapier | wie oben | ✅ `leugner.png` |
| AfD-Wähler | Nahkampf, stark | wie oben | ✅ `afd.png` |
| Lobbyist | Nahkampf, schnell (Level 3) | wie oben | ✅ `lobby.png` |
| Wurf-Animation Coronaleugner | 3–4 Frames | | ❌ (nutzt „Zauber“) |
| Treffer-Blitz | weiße Silhouette | | ✅ (im Code erzeugt) |

### 1.3 Bosse

| Asset | Besonderheiten | Status |
|---|---|---|
| Markus Söder | Loden-Janker mit grünem Kragen; wirft Bratwürste, Rempel-Angriff, ruft Bürger | ✅ `soeder.png` |
| Alice Weidel | Blazer, Perlenkette, blonder Dutt; wirft Schnitzel (flach/springend), Sprint, ruft AfD-Wähler | ✅ `weidel.png` |
| Christian Lindner | Münzregen „Schuldenbremse“, Porsche-Angriff, ruft Lobbyisten | ✅ `lindner.png` |
| Boss-Größe | etwas größer als normale Gegner | ❌ (alle gleich groß) |
| Eigene Wurf-Posen je Boss | 4–6 Frames | ❌ (nutzt „Schlag“) |
| Boss-Niederlage | Umfallen + Abgang (4–6) | 🔧 (Treffer-Animation) |
| Boss-Porträts für Intro und HUD | 32 × 32 | ❌ |

---

## 2. Parallax-Hintergründe

Drei Ebenen pro Level, horizontal nahtlos kachelbar (Periode 640 px). Scrollfaktoren: Himmel 0, Ferne ≈ 0,2, Mitte ≈ 0,55.

### Level 1 – Fußgängerzone (Bayern, Tag)

| Ebene | Inhalt | Status |
|---|---|---|
| Himmel 320 × 160 | Blauverlauf, Haufenwolken | 🟡 `pixelart/l1_sky.png` |
| Ferne 640 × 160 | Alpenkette, Hügel mit Nadelwald, Dunst | 🟡 `pixelart/l1_far.png` (Schneekappen fehlen) |
| Mitte 640 × 160 | Häuserzeile (Giebel, Traufe, Fachwerk), Kirche mit Zwiebelturm, Maibaum, Schilder, Rauch | 🟡 `pixelart/l1_mid.png` |
| Vordergrund (optional) | Laternenpfahl, Blumenkübel, Brunnen, Biertisch | ❌ |

### Level 2 – Windpark (Land, Tag/Abend)

| Ebene | Inhalt | Status |
|---|---|---|
| Himmel | Nachmittagslicht, Sonne, Wolken | 🔧 (im Code gezeichnet) |
| Ferne | Hügel, **animierte Windräder** (Rotor als eigenes Sprite, 8–12 Frames) | 🔧 |
| Mitte | Weizen-/Rapsfeld, Nadelbäume, Weidezaun, Bauernhof, Protestschilder „Windkraft? Nein danke“ | 🔧 `assets/bg2.png` |
| Vordergrund (optional) | Heuballen, Traktor, Gras | ❌ |

### Level 3 – Regierungsviertel (Berlin, Nacht)

| Ebene | Inhalt | Status |
|---|---|---|
| Himmel | Nachtverlauf, Sterne, Mond | 🔧 (im Code gezeichnet) |
| Ferne | Fernsehturm (blinkendes Licht), Reichstagskuppel, Skyline | 🔧 (im Code gezeichnet) |
| Mitte | Regierungsgebäude, beleuchtete Fenster, Spree-Ufer, Kanzleramt-Andeutung | 🔧 `assets/bg3.png` |
| Vordergrund (optional) | Laternen mit Lichtkegel, Absperrgitter, Bundesadler-Schild | ❌ |

### Sonder-Hintergründe

| Asset | Status |
|---|---|
| Titelbildschirm (Szene + Logo „SOJASCHELLE“ als Grafik) | 🔧 (Logo ist Pixel-Schrift) |
| Intro-/VS-Bildschirm je Boss | 🔧 (schwarzer Grund) |
| Siegbildschirm (Sonnenaufgang, Windräder, Solarfeld) | 🔧 (Level-3-Hintergrund) |
| Game-Over-Szene („Die Ölheizung hat gesiegt“) | ❌ (nur Text) |

---

## 3. Spielwelt: Kacheln und Bausteine

16 × 16 px pro Kachel, je Level ein eigener Satz.

| Asset | Level 1 | Level 2 | Level 3 | Status |
|---|---|---|---|---|
| Boden-Oberkante | Kopfsteinpflaster | Gras auf Erde | Granitplatten | ✅ `assets/ground.png` |
| Boden-Füllung | Pflaster dunkel | Erde | Platten dunkel | ✅ |
| Abgrund-Kanten (links/rechts) | | | | ❌ (nur abgedunkelt) |
| Plattform (einseitig begehbar) | Holzbalken | Holzsteg | Baugerüst | 🔧 |
| Kiste (fest) | Bierkiste | Heuballen | Aktenkoffer-Stapel | 🔧 (Ziegelblock) |
| Hügel / Treppe (fest) | | | | ✅ (Boden-Kacheln) |
| Pfützen, Gullis, Gras-Deko | | | | ❌ |

---

## 4. Objekte

### 4.1 Waffen zum Aufheben (Boden-Icon und geworfen)

| Asset | Größe | Status |
|---|---|---|
| Spaten | ca. 18 × 6 | 🔧 (im Code gezeichnet) |
| Harke | ca. 18 × 8 | 🔧 |
| Weitere grüne Waffen (z. B. Fahrradlenker, Baumstamm, Solarpanel, Sonnenblume) | | ❌ (im ursprünglichen Konzept, noch nicht eingebaut) |
| Zerbrechen-Effekt | Splitter, 4 Frames | 🔧 (Partikel) |

### 4.2 Projektile

| Asset | Wer | Größe | Status |
|---|---|---|---|
| Bratwurst | Söder | 18 × 9 | 🟡 `pixelart/items_preview.png` |
| Schnitzel | Weidel | 18 × 12 | 🟡 |
| Klopapierrolle | Coronaleugner | 12 × 13 | 🟡 |
| Münze („Schuldenbremse“) | Lindner | 9 × 9 | 🟡 (wie Ökopunkt, eigene Farbe nötig) |
| Porsche | Lindner | 33 × 12 (2-fach gezeichnet) | ✅ `assets/car.png` (Kenney) |
| Rotationsframes für Wurf | je 4 | | ❌ (Drehung im Code) |

### 4.3 Sammelobjekte

| Asset | Wirkung | Größe | Status |
|---|---|---|---|
| Bio-Apfel | +25 Energie | 13 × 14 | 🟡 |
| Tofuburger | +60 Energie | 15 × 13 | 🟡 |
| Ökopunkt-Münze | +100 Punkte, 4 Drehframes | 11 × 11 | 🟡 |
| Jutebeutel | 1UP | 13 × 16 | 🟡 |
| Glitzer-Effekt beim Aufheben | 4 Frames | | ❌ |

---

## 5. Effekte

| Asset | Frames | Status |
|---|---|---|
| Treffer-Funke (leicht / schwer) | 3–4 | 🔧 (Partikel im Code) |
| Staubwolke (Landen, Rempeln) | 4 | 🔧 |
| Parade-Blitz (Projektil weggeschlagen) | 3 | 🔧 |
| Auspuffqualm Porsche | 4 | 🔧 |
| Boss-Beschwörung (Gegner erscheinen) | 6 | ❌ |
| Boss-Niederlage (Explosion/Konfetti) | 8 | 🔧 (Partikel) |
| Sieg-Feuerwerk | 6 | 🔧 |
| Schattenellipse unter Figuren | 1 | ✅ (im Code) |

---

## 6. Benutzeroberfläche

| Asset | Status |
|---|---|
| Pixel-Schrift 3 × 5 inkl. ÄÖÜ | ✅ (im Code) |
| Größere Schrift für Titel und Banner (5 × 7) | ❌ |
| HUD-Rahmen, Energiebalken, Leben-Symbol (Sonnenblume?) | 🔧 (Rechtecke) |
| Boss-Energiebalken mit Namensplatte | 🔧 |
| Sprechblase (9-Slice) | 🔧 (im Code) |
| „GO →“-Pfeil, „ACHTUNG – BOSS!“-Banner | 🔧 |
| Waffen-Anzeige mit Icon | 🔧 (nur Text) |
| Highscore-Tafel und Namenseingabe | ✅ |
| Touch-Steuerung (Steuerkreuz, A/B/C, Start, Ton) | ✅ (HTML/CSS) |
| Favicon / App-Icon | ❌ |

---

## 7. Audio

Alles wird zur Laufzeit per WebAudio-Chiptune im Code erzeugt.

| Asset | Status |
|---|---|
| Musik: Titel, Level 1, Level 2, Level 3, Bosskampf | ✅ |
| Jingles: Start, Level geschafft, Game Over, Sieg | ✅ |
| Soundeffekte: Schwung, Treffer, schwerer Treffer, Sprung, Werfen, Parade, Waffe kaputt, Aufheben, Heilung, Münze, 1UP, Schaden, KO, Boss besiegt, Beschwörung, Münzregen, Porsche, Alarm, „Go“, Menü | ✅ |
| Kurze Sprachfetzen / Grunzer (optional) | ❌ |

---

## 8. Lizenzen

- **LPC-Figuren und -Tilesets:** CC-BY-SA 3.0 / GPL 3.0. Die Namensnennung steht in `assets/CREDITS.txt` und muss bei jeder Weitergabe dabei sein.
- **Kenney Pixel Vehicle Pack:** CC0.
- **Alles im Code gezeichnete und die Musik:** selbst erstellt.

---

## Vorschlag zur Reihenfolge

1. Neue Items und Level-1-Hintergrund einbauen (🟡 → ✅).
2. Level 2 und Level 3 im neuen Stil zeichnen (Himmel, Ferne, Mitte, Windrad-Animation).
3. Kacheln je Level erneuern: Plattformen, Kisten, Abgrundkanten.
4. Fehlende Spieler-Animationen: Sprung, Idle, Werfen.
5. Effekte und Benutzeroberfläche (Treffer-Funken, HUD-Rahmen, große Schrift, Logo).
6. Weitere grüne Waffen.
