# One-Shot-Prompt: „Sojaschelle“

Diesen Text komplett kopieren und dem anderen Modell als eine einzige Nachricht schicken.

---

Du bist ein erfahrener Game-Developer und Pixel-Artist. Erstelle in **einer einzigen Antwort** ein vollständiges, sofort spielbares Browser-Spiel als **eine einzige HTML-Datei** (HTML, CSS und JavaScript inline). Es gibt **keine externen Dateien**: keine Bilder, keine Bibliotheken, keine CDN-Links, keine Fonts. **Alle Grafiken und Sounds erzeugst du im Code.** Gib die komplette Datei in einem einzigen Codeblock aus, ohne Auslassungen, ohne „…“ und ohne „hier weiteren Code einfügen“. Danach folgen nur zwei kurze Absätze: Steuerung und wie man es startet.

## 1. Konzept

- **Titel:** SOJASCHELLE – „Ein grünes Beat'em up“
- **Genre:** 2D-Sidescroller-Beat'em-up mit leichten Jump'n'Run-Elementen. Vorbilder für das Spielgefühl: Streets of Rage, Final Fight, Alien Hominid, Game-Boy-Advance-Spiele.
- **Ton:** Politische Satire, überzeichnet und harmlos-albern. Keine echte Gewalt: Gegner fallen um, blinken und verschwinden. Kein Blut. Auf dem Titelbildschirm steht: „SATIRE – ALLE FIGUREN SIND KARIKATUREN“.
- **Sprache:** Alle Texte im Spiel auf Deutsch, in Großbuchstaben, inklusive Ä Ö Ü.
- **Held:** Robert Habeck kämpft sich mit Fäusten und grünen Waffen durch Mobs.
  - Gegner: „besorgte Bürger“, „Coronaleugner“, „AfD-Wähler“, „Lobbyisten“.
  - Bosse: Markus Söder, Alice Weidel, Christian Lindner.

## 2. Technik

- **Canvas:** interne Auflösung **320 × 180**, ganzzahlig hochskaliert mit `image-rendering: pixelated` und `imageSmoothingEnabled = false`. Das Bild wird zentriert und passt sich per `resize` an das Fenster an.
- **Spielschleife:** feste 60 Updates pro Sekunde (Akkumulator mit `requestAnimationFrame`), Rendering getrennt davon.
- **Welt:**
  - Kachelraster 16 px, 12 Zeilen hoch, Boden-Oberkante bei y = 160.
  - Kacheltypen: fester Boden `#`, Kiste `B` (fest), Plattform `=` (nur von oben begehbar; mit Runter + Sprung fällt man durch).
- **Physik:**
  - Schwerkraft 0,3 px/Frame², maximale Fallgeschwindigkeit 7.
  - Laufen 1,7 px/Frame, Sprung mit vy −6,3 (etwa 66 px hoch). Lässt man die Sprungtaste früh los, wird der Sprung niedriger (vy auf −2,6 kappen).
  - Kollision achsengetrennt (erst x, dann y).
- **Kamera:**
  - Folgt dem Spieler nach rechts (Spieler bei x ≈ 130 im Bild) und scrollt nie zurück.
  - In Arenen und im Bosskampf rastet sie auf einen Bildschirm ein, der Spieler kann ihn nicht verlassen.
- **Keine Abhängigkeiten.** Läuft in aktuellem Chrome, Firefox und Safari, auf dem Desktop und auf dem Smartphone.

## 3. Grafik (wichtigster Teil – hier entscheidet sich die Qualität)

Erzeuge alle Grafiken im Code, aber **nicht** als lose `fillRect`-Klötze. Arbeite so:

1. **Sprites als Pixel-Strings mit Palette.** Jede Figur und jedes Objekt ist ein Array von Zeichenketten. Jedes Zeichen ist ein Palettenindex, `.` ist transparent. Beim Start werden die Sprites einmal in Offscreen-Canvases gerendert und danach nur noch mit `drawImage` gezeichnet. Gespiegelt wird mit `scale(-1, 1)`. Für den Treffer-Blitz erzeugst du eine weiße Silhouette per `globalCompositeOperation = 'source-in'`.
2. **Figuren:**
   - Etwa **32 px breit und 48 px hoch**, Proportionen im Stil von 16-Bit-Beat'em-ups: großer Kopf, gut lesbare Silhouette.
   - 1 px dunkle, aber nicht schwarze Kontur. Mindestens 3 Schattierungsstufen pro Material.
   - Licht immer von **links oben**: Die linke obere Seite ist heller, unten rechts liegt Schatten.
   - Farbrampen mit **Hue-Shift**: Schatten gehen ins Kühle (Blau/Violett), Lichter ins Warme (Gelb/Orange). Keine reinen Grauverläufe.
3. **Animationen pro Figur:**
   - Idle (2 Frames), Laufen (4–6), Sprung (Steigen und Fallen)
   - Schlag 1, Schlag 2, Kombo-Finisher, Sprungtritt
   - Werfen, Treffer, KO (Umfallen, Liegen), Aufstehen
   - Siegpose bzw. Beschwören
4. **Unter jeder Figur** liegt eine halbtransparente Schattenellipse.
5. **Hintergründe mit Parallax**, je Level drei Ebenen, horizontal nahtlos kachelbar:
   - Himmel: statisch, Verlauf in flachen Farbbändern, nur an den Übergängen mit Dither gemischt, dazu Wolken.
   - Ferne Ebene (Scrollfaktor 0,2): Silhouetten mit Dunst, also weniger Kontrast und in Richtung der Himmelsfarbe.
   - Mittlere Ebene (Scrollfaktor 0,55): detaillierte Kulisse.
   - Zeichne die Ebenen beim Start in Offscreen-Canvases (zum Beispiel 640 px breit) und kachele sie dann.
6. **Tiefe und Atmosphäre in den Kulissen:**
   - Schatten unter Dachüberständen und Simsen.
   - Fensternischen mit Schatten oben und links, Fensterläden mit Schlagschatten.
   - Gesimse zwischen den Stockwerken, zurückgesetzte Häuser, die dunkler sind und vom Nachbarhaus beschattet werden.
   - Schmutz am Sockel, Wasserspuren, abgeplatzter Putz mit Ziegeln darunter.
   - Schornsteine mit dünnem Rauch, Dachrinnen und Fallrohre, Laternen, Blumenkästen mit Geranien, Vorhänge.
   - Für Flächen großflächiges Rauschen statt Pixel-Grieß.
7. **Boden:** gekachelte Texturen je Level, also Kopfsteinpflaster, Gras auf Erde oder Granitplatten. Oberkante hell, Kanten an Abgründen abgedunkelt.
8. **Effekte:** Treffer-Funken (weiß/gelb), Staub beim Landen, schwebende Punktzahlen, kurzer Hitstop (3 Frames) und leichtes Bildschirmwackeln bei Treffern.

## 4. Figuren und Aussehen

| Figur | Aussehen |
|---|---|
| **Robert Habeck** (Spieler) | Grau-braunes, zerzaustes Haar, kurzer grauer Bart, schwarzer Anzug, weißes Hemd, schwarze Krawatte |
| **Besorgter Bürger** | Älterer Mann, Trachtenhut mit Feder, beige Jacke, blaue Hose |
| **Coronaleugner** | Hagerer Mann mit Bart, lila Pulli, **Aluhut** (spitzer silberner Hut), wirft Klopapierrollen |
| **AfD-Wähler** | Kräftig, blonder Bürstenschnitt, blaue Jacke über weißem T-Shirt |
| **Lobbyist** | Glatt gegelte schwarze Haare, grauer Anzug, rote Krawatte, Aktenkoffer |
| **Markus Söder** (Boss 1) | Kräftig, graues Haar mit Seitenscheitel, grauer Loden-Trachtenjanker mit **grünem Kragen**, weißes Hemd |
| **Alice Weidel** (Boss 2) | Hellblondes, streng zurückgebundenes Haar (Dutt), **Perlenkette**, weißer Blusenkragen, dunkelblauer Nadelstreifen-Blazer |
| **Christian Lindner** (Boss 3) | Blondes, nach hinten gestyltes Haar, Dreitagebart, dunkelgrauer Anzug |

Bosse sind etwa 15 % größer als normale Figuren.

## 5. Steuerung

- **Tastatur:**
  - Pfeiltasten oder WASD: laufen
  - X oder J: Schlag
  - Leertaste oder K: Sprung
  - C oder L: Waffe aufheben bzw. werfen
  - Enter: Start / Pause
  - M: Ton aus/an
- **Touch:**
  - Wird automatisch eingeblendet, sobald ein Touch-Gerät erkannt wird.
  - Links ein Steuerkreuz, rechts drei runde Buttons: A (Schlag, rot), B (Sprung, grün), C (Werfen, gelb). Unten mittig START und ein Ton-Button.
  - Buttons halbtransparent, mit Pointer-Events und Pointer-Capture; Scrollen und Zoomen der Seite unterbinden.
  - Hochformat: Spiel oben, Steuerung darunter. Querformat: Steuerung über dem Spiel.
- **Eingabe-System:** Jede Taste hat die Zustände „gehalten“ und „gerade gedrückt“. Kurze Tipps auf dem Touchscreen dürfen nicht verloren gehen (Latch bis zum nächsten Update).

## 6. Kampfsystem

- **Schlag-Kombo:**
  - Drei Schläge hintereinander: Treffer 1 und 2 machen 1 Schaden, der Finisher 2 Schaden und schleudert den Gegner weg.
  - Ein Tastendruck während eines Schlags wird gepuffert.
- **Sprungtritt:** einmal pro Sprung, 2 Schaden, schleudert weg.
- **Trefferzonen:**
  - Schlag: vor dem Spieler, 20 px weit, 28 px hoch.
  - Gegner werden 16 px breit und 44 px hoch angenommen.
- **Gegnerische Projektile** lassen sich während eines eigenen Schlags wegschlagen: „PARIERT!“, +25 Punkte.
- **Waffen** liegen im Level oder fallen von Gegnern:
  - **SPATEN:** 3 Schaden, Reichweite 30, schleudert weg, 12 Einsätze.
  - **HARKE:** 2 Schaden, Reichweite 36, 16 Einsätze.
  - Optional weitere: Fahrradlenker, Baumstamm, Solarpanel.
  - Laufen darüber hebt sie automatisch auf. C wirft sie (5 Schaden, Bogenflug). Ist sie aufgebraucht, erscheint „KAPUTT!“.
  - Beim Aufheben sagt Habeck einen Spruch, z. B. „URBAN GARDENING!“ oder „RECHEN STATT RECHTS!“.
- **Spieler:**
  - 100 Energie, 3 Leben.
  - Nach einem Treffer kurz betäubt und Rückstoß, danach 50 Frames unverwundbar (blinkt).
  - Sturz in einen Abgrund kostet 25 Energie; der Spieler wird an der letzten sicheren Stelle wieder abgesetzt.
- **Kombozähler:** „x HITS!“ oben rechts. Alle 8 Treffer sagt Habeck einen Spruch: „MIT ZUVERSICHT!“, „LASST UNS REDEN!“, „KLIMASCHUTZ!“, „BÜNDNIS-KOMBO!“.

## 7. Gegner (normale Feinde)

| Typ | Energie | Tempo | Verhalten | Punkte | Sprüche (zufällig, als Sprechblase) |
|---|---|---|---|---|---|
| Besorgter Bürger | 4 | 0,7 | Nahkampf, Schlag mit Ankündigung „!“ | 100 | „HEIZUNGSGESETZ!“, „MEINE ÖLHEIZUNG!“, „WER SOLL DAS BEZAHLEN?“ |
| Coronaleugner | 3 | 0,6 | Hält 70–140 px Abstand, wirft Klopapier im Bogen | 150 | „SCHLAFSCHAF!“, „MACH DIE AUGEN AUF!“, „5G STRAHLEN!“ |
| AfD-Wähler | 6 | 0,8 | Nahkampf, viel Schaden | 200 | „FRÜHER WAR ALLES BESSER!“, „VERBOTSPARTEI!“, „DIESEL FOREVER!“ |
| Lobbyist | 5 | 0,92 | Nahkampf, schnell | 200 | „SUBVENTIONEN!“, „TECHNOLOGIEOFFEN!“, „E-FUELS!“ |

- **Energie** steigt pro Level um 1.
- **KO-Sprüche:** „AUA!“, „MIMIMI!“, „UNERHÖRT!“, „DAS POSTE ICH!“.
- **Verhalten:**
  - Gegner springen über Wände und verfolgen den Spieler auf Plattformen.
  - Sie laufen nicht in Abgründe.
  - In einer Arena bleiben sie im Bildschirm (wichtig, sonst steckt der Spieler fest).
- **Gegner, die außerhalb des Bildes erscheinen** (Arena-Wellen, Boss-Beschwörung), laufen kontrolliert auf Bodenhöhe ins Bild, bevor die Physik greift. Sonst bleiben sie hinter Abgründen oder am Levelrand hängen.
- **Drops:**
  - 12 % Bio-Apfel (+25 Energie)
  - 4 % Tofuburger (+60 Energie)
  - 20 % Ökopunkt-Münze (+100 Punkte)
  - 6 % Waffe
  - Fallengelassene Sachen verschwinden nach 10 Sekunden und blinken vorher.
- **Jutebeutel** = 1UP, selten in Levelbausteinen.

## 8. Bosse (Zustandsautomaten)

Jeder Boss:
- **Auftritt:** läuft ins Bild und ruft einen Intro-Spruch.
- **Energiebalken** unten mit Namen; dazu ein Banner „ACHTUNG – BOSS!“ mit Name und Titel.
- **Wut-Phase** ab 50 % Energie: schneller, mehr Projektile.
- **Beschwören:** ruft 2 Gegner seines Typs, wenn weniger als 2 auf dem Feld sind.
- **Bei Niederlage:** fällt um, sagt einen Abschiedsspruch, +5000 Punkte, alle Gegner fallen um.

| Boss | Titel | Intro | Angriffe | Abschied |
|---|---|---|---|---|
| **Markus Söder** | DER WURSTKAISER | „BRATWURST STATT WÄRMEPUMPE!“ | Wirft 2–3 Bratwürste im Bogen; Rempel-Ansturm („AUS DEM WEG!“); ruft Bürger | „I GEH ZRUCK NACH BAYERN!“ |
| **Alice Weidel** | DIE SCHNITZELKANONE | „SCHNITZEL IST KULTUR!“ | Schnitzel flach über den Boden oder zweimal springend; Sprint quer über den Bildschirm („PLATZ DA!“); ruft AfD-Wähler | „ICH ZIEH IN DIE SCHWEIZ!“ |
| **Christian Lindner** | DER SCHULDENBREMSER | „SCHULDENBREMSE!“ | Faustschlag; Münzregen (5–7 Münzen im Fächer); **Porsche-Angriff**: läuft aus dem Bild, ein roter Sportwagen rast von rechts quer über den Boden (man muss ihn überspringen), dann kommt er links wieder herein; ruft Lobbyisten | „LIEBER NICHT REGIEREN ALS FALSCH!“ |

Energie: Söder 70, Weidel 85, Lindner 100.

## 9. Level (prozedural aus festen Bausteinen)

**Bausteine:** Jeder ist genau eine Bildschirmbreite (20 × 12 Kacheln) und als ASCII-Array definiert. Zeichen:
- `#` Boden, `=` Plattform, `B` Kiste
- `E` Gegner-Spawn, `W` Waffe, `I` Heilitem, `C` Münze
- `!` Arena-Auslöser, `X` Boss-Auslöser, `S` Start

**Bausteintypen:**
- **Start** und **Boss-Arena**, je einmal.
- Mindestens 7 **normale Bausteine:**
  - flach mit Plattform und Münzen
  - kleiner Abgrund
  - Plattformen über breitem Abgrund
  - Kistentreppe
  - Doppelabgrund mit Item auf Plattform
  - Hügel
  - lange Plattform
- 2 **Arena-Bausteine.**

**Levelaufbau:** Start + N zufällige Bausteine (jeder 3. ist eine Arena, nie zweimal derselbe hintereinander) + Boss-Arena. N ist 6, 7 bzw. 8.

**Arena:** Die Kamera rastet ein, dann kommen 2–3 Wellen mit je 2–5 Gegnern von beiden Seiten. Danach blinkt „GO →“.

| Level | Titel / Untertitel | Gegner-Mix | Kulisse |
|---|---|---|---|
| 1 | FUSSGÄNGERZONE – IRGENDWO IN BAYERN | Bürger, Leugner | Tag. Pastellfarbene Putzhäuser (Giebel, Traufe mit Gauben, Fachwerk), Kirche mit grünem **Zwiebelturm** und Uhr, blau-weißer **Maibaum**, Wimpelkette, Bäckerschild mit Brezel, Wirtshausschild. In der Ferne Alpen mit Schneekappen und Nadelwald. Boden: Kopfsteinpflaster |
| 2 | WINDPARK – DER WIDERSTAND FORMIERT SICH | AfD, Bürger, Leugner | Nachmittag. Sanfte Hügel, **drehende Windräder**, Rapsfeld (gelb) und Weizenfeld, Nadelbäume, Weidezaun, Protestschilder („WINDKRAFT? NEIN DANKE“). Boden: Gras auf Erde |
| 3 | REGIERUNGSVIERTEL – BERLIN-MITTE | Leugner, AfD, Lobbyisten, Bürger | Nacht. Sternenhimmel, Mond, **Fernsehturm** mit blinkendem roten Licht, **Reichstagskuppel** mit Flagge, klassizistische Regierungsgebäude mit teils beleuchteten Fenstern, Laternen mit Lichtkegeln. Boden: Granitplatten |

## 10. Spielablauf und Bildschirme

- **Titel:**
  - Logo „SOJASCHELLE“ groß in Grün mit dunkler Kontur, Untertitel, Hintergrund von Level 1 als Parallax-Scroll.
  - Habeck und ein Bürger als animierte Vorschau.
  - Im Wechsel alle 6 Sekunden: Bestenliste bzw. Steuerung (Touch- oder Tastaturvariante).
  - „DRÜCKE ENTER“ bzw. „TIPPE START“ blinkt; unten der Satire-Hinweis.
- **Level-Intro:**
  - „LEVEL n“, Titel, Untertitel.
  - Habeck gegen den Boss in doppelter Größe, „VS“, Boss-Titel.
  - Nach 3 Sekunden oder mit Start geht es los.
- **HUD:**
  - Habeck-Porträt (16 × 16), „ROBERT“, Energiebalken (grün → gelb → rot), Leben „×n“.
  - „LEVEL n“, Punktzahl 7-stellig.
  - Aktuelle Waffe mit verbleibenden Einsätzen, Kombozähler.
- **Pause** mit Start. Wechselt der Tab in den Hintergrund, pausiert das Spiel automatisch.
- **Level geschafft:**
  - Boss-Bonus 5000, Gesundheitsbonus (Energie × 10), Gesamtpunkte.
  - Weiter mit Start, Energie wird wieder voll.
- **Sieg nach Level 3:**
  - „GESCHAFFT! DIE ENERGIEWENDE IST GERETTET! DEUTSCHLAND WIRD KLIMANEUTRAL.“
  - Feuerwerk, pro übrigem Leben +2000 Punkte.
- **Game Over:** „GAME OVER – DIE ÖLHEIZUNG HAT GESIEGT …“
- **Highscore:**
  - Top 8 in `localStorage`.
  - Ist die Punktzahl hoch genug, gibt man 3 Buchstaben ein: hoch/runter wählt den Buchstaben (A–Z, ÄÖÜ, 0–9, -), links/rechts die Position, A bestätigt.
  - Danach die Bestenliste mit dem neuen Eintrag blinkend.
  - Standardeinträge: GRN 30000, BIO 20000, SOL 12000, WND 6000, TOF 2500.

## 11. Objekte (Pixel-Sprites, je etwa 9–18 px)

- **Bratwurst:** leicht gebogen, rotbraun, mit Grillstreifen.
- **Schnitzel:** unregelmäßig oval, goldene, krümelige Panade, dunklerer Rand.
- **Klopapierrolle:** stehend, weiß mit kühlen Schatten, Papphülse oben sichtbar.
- **Lindner-Münze:** golden, dreht sich.
- **Ökopunkt-Münze:** grün mit Blatt-Emblem, 4 Drehframes.
- **Bio-Apfel:** rot mit Stiel und Blatt.
- **Tofuburger:** Sesambrötchen, Salat, Tofu-Patty.
- **Jutebeutel:** Stoffbeutel mit Henkeln und grünem Blatt-Aufdruck, darüber blinkt „1UP“.
- **Spaten** und **Harke:** Holzstiel, Metallteil mit Glanzlicht. Am Boden liegen sie mit leichtem Glitzern.
- **Geworfene Objekte drehen sich im Flug.**
- **Porsche:** roter Sportwagen, etwa 64 × 22 px, mit Rädern und Auspuffqualm.

## 12. Audio (WebAudio, im Code erzeugt)

- **Erst nach der ersten Nutzereingabe initialisieren.** Gesamtlautstärke dezent, Stummschalter mit M bzw. Button.
- **Chiptune-Sequencer** mit Square-Melodie, Triangle-Bass, Noise-Drums und Arpeggio-Akkorden. Eigene, originelle Melodien (nichts Bekanntes nachspielen):
  - **Titel:** fröhlich
  - **Level 1:** bayerisch-beschwingt
  - **Level 2:** treibend
  - **Level 3:** nächtlich-spannend
  - **Boss:** schnell und dramatisch
- **Jingles:** Start, Level geschafft, Game Over, Sieg.
- **Soundeffekte:**
  - Kampf: Schwung, Treffer, schwerer Treffer, Parade, Waffe kaputt, Werfen
  - Bewegung: Sprung
  - Sammeln: Aufheben, Heilung, Münze, 1UP
  - Spieler: Schaden, KO
  - Bosse: Boss besiegt, Beschwörung, Münzregen, Porsche-Motor
  - System: Arena-Alarm, „Go“, Menü-Blip

## 13. Qualitätsanforderungen

- **Keine JavaScript-Fehler.** Alle drei Level und alle drei Bosse müssen durchspielbar sein. Kein Zustand, in dem man feststeckt.
- **Lesbarkeit:** Hintergründe etwas dunkler bzw. dunstiger als die Spielebene, damit Figuren und Plattformen klar herausstechen. Hintergrunddetails dürfen nicht wie begehbare Plattformen aussehen.
- **Code:** sauber in Abschnitte gegliedert (Eingabe, Audio, Sprites, Hintergründe, Level, Physik, Spieler, Gegner, Bosse, Spielablauf, Rendering).
- **Debug:** ein kleines Objekt `window.SJ` mit Zugriff auf Spielzustand, Spieler und Level.
- **Kein Lorem ipsum und keine Platzhalter.** Jede genannte Grafik, jeder Text und jeder Sound existiert wirklich.

Liefere jetzt die vollständige HTML-Datei.
