# Technische Vorarbeit zum Fable-Auftrag

Stand: 6. Dezember 2026. Geprüft wurden öffentliche Primärquellen und die technische Konsistenz des Konzepts. Es liegt in diesem Arbeitsbereich keine Website-Codebasis und kein Moodboard vor. Es wurden keine dieser Bibliotheken installiert, keine Website vermessen und keine Leistungsbenchmarks durchgeführt.

## 1. Entscheidung

Die Idee ist als begrenzter Prototyp sinnvoll: ein visuelles Modell schlägt ein Gestaltungsprofil vor; ein kleines Regelmodell berechnet zulässige Layouts; echte Browserausgaben und Nutzerpräferenzen kalibrieren das Ergebnis.

Die frühere Empfehlung, sofort einen vollständigen Editor und mehrere Layoutbibliotheken zu verbinden, war zu weitgehend. Auch die früheren Bewertungen mit 9,x-Punkten belegen keine Eignung. Architekturentscheidungen sollen aus einem Vergleich mit der vorhandenen Website entstehen.

**Empfohlener Start:** eine repräsentative Sektion mit echten Inhalten, ein editierbares Profil, wenige Regler, explizite Pflichtregeln und technisch geprüfte Zwischenzustände. Die Vision-Analyse findet während der Entwicklung statt. Der Browser erhält ein versioniertes Regelwerk.

## 2. Die wesentlichen Präzisierungen

### Moodboard und „Seed“

Ein Moodboard legt keine eindeutige ästhetische Zielfunktion fest. Beobachtungen wie großzügige Abstände oder dominante Bilder können mehrere sinnvolle mathematische Modelle begründen. Das Profil muss deshalb Herkunft, Interpretation, Unsicherheit und manuelle Korrekturen unterscheiden.

Ein Zufalls-Seed macht einen Generierungsvorgang reproduzierbar. Das Gestaltungsprofil beschreibt hingegen die beabsichtigte Gestaltung. Diese beiden Dinge sollen getrennt gespeichert werden.

**Konsequenz:** Für den ersten Versuch ist kein eigenes Modelltraining erforderlich. Fable kann vorhandene Vision-Fähigkeiten nutzen und die Interpretation in einem einfachen Profil ablegen. Ob sie Max' Geschmack trifft, bleibt bis zum Vergleich konkreter Varianten eine Hypothese.

### Zwischenzustand und Animation

Eine Animation zwischen zwei guten Layouts beweist keine gültige Darstellung bei jeder dazwischenliegenden Fenstergröße. Textumbruch, Spaltenzahl und geöffnete Details sind diskrete Entscheidungen. Kontinuierliche Größen können innerhalb einer Anordnung interpoliert werden; Strukturwechsel benötigen eigene Regeln.

Die View Transition API dient der Animation zwischen Website-/DOM-Zuständen. Daraus folgt keine Constraint-Erfüllung der Zielzustände. Quelle: [MDN – View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API).

**Konsequenz:** Erst gültige Layouts ohne Animation. Anschließend Übergänge, Hysterese und Reduced Motion ergänzen. Referenzzustände müssen Breite und Höhe berücksichtigen; eine einzige Slider-Achse reicht nicht.

### Bildschirmprozent und harte Regeln

Für eine Flächenquote gilt beispielsweise `w × h = 0,30 × W × H`. Wenn Breite und Höhe des Elements beide variabel sind, ist diese Bedingung nichtlinear. Sie kann daher nicht ohne zusätzliche Parametrisierung oder Verfahren als allgemeine lineare Cassowary-Bedingung behandelt werden.

Außerdem muss die Bezugsfläche eindeutig sein. Layout-Viewport und Visual Viewport sind unterschiedliche Größen, insbesondere bei Vergrößerung und Bildschirmtastatur. Quelle: [MDN – VisualViewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport).

**Konsequenz:** Prozentwerte erhalten einen klaren Bezug, eine definierte Verbindlichkeit und gegebenenfalls eine Toleranz. Unerfüllbare Vorgaben erzeugen einen dokumentierten Konflikt. Scrollen kann Inhalte zugänglich halten, erfüllt aber nicht automatisch eine Vorgabe „alles immer innerhalb des Sichtfensters“.

### Umparken und Bedienbarkeit

Visuelles Umordnen durch Grid/Flexbox verändert nicht automatisch DOM-Lese- und Tastaturreihenfolge. Quelle: [MDN – Grid layout and accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Accessibility).

**Konsequenz:** Gruppen, Reihenfolge, Fokus und geöffnete Details gehören zum Vertrag. „Umgeparkt“ bedeutet weiterhin auffindbar und bedienbar. Eine bessere Flächenverteilung rechtfertigt keinen Verlust dieser Eigenschaften.

## 3. Bibliotheken: brauchbare Ausgangspunkte und Grenzen

| Kandidat | Verifizierter Beitrag | Grenze und Konsequenz |
| --- | --- | --- |
| **Pretext** | Textmessung mit vorbereiteten Canvas-Metriken und wiederholter Berechnung von Textlayout | Das README schließt separate `font-variation-settings` und `font-optical-sizing` aus; auch `balance`/`pretty` und Silbentrennung können von der Vorhersage abweichen. Optionaler Adapter, gegen echte Schriften prüfen. |
| **Outlay** | Grid-/Flex-Geometrie außerhalb des DOM; offizieller **`outlay/pretext`-Adapter** vorhanden | CSS-Teilmenge, unter anderem ohne RTL/Writing Modes und Subgrid; jeder Solve berechnet den übergebenen Baum neu. Für einen isolierten Vergleich geeignet. |
| **Penrose** | Deklarierte Beziehungen, Constraints und numerische Optimierungsziele | Für Diagramme konzipiert; sucht lokale Minima. Gute konzeptionelle Vorlage, kein fertiges semantisches HTML-Layoutsystem. |
| **LUME AutoLayout** | Constraint-basierte geometrische Beziehungen | Hauptprojekt MIT, Solver-Abhängigkeit `@lume/kiwi` unter Modified BSD. Keine automatische Moodboard- oder Präferenzanalyse. |

Primärquellen: [Pretext README](https://github.com/chenglou/pretext/blob/main/README.md), [Outlay README mit Textadapter und Funktionsgrenzen](https://github.com/alechemy/outlay), [Penrose Constraints und Objectives](https://penrose.cs.cmu.edu/docs/ref/constraints), [LUME Paketdefinition](https://github.com/lume/autolayout/blob/main/package.json).

Die konkret belegte Kombination **Outlay + Pretext** deckt Geometrie und Textmessung ab. Das persönliche Gestaltungsprofil, die Komponentenregeln, Auswahl von Anordnungen und zugängliche Detaildarstellung bleiben Integrationsarbeit.

### Lizenzpräzisierung

Die Hauptlizenzen von [Outlay](https://github.com/alechemy/outlay/blob/main/LICENSE), [Penrose](https://github.com/penrose/penrose/blob/main/LICENSE) und [LUME AutoLayout](https://github.com/lume/autolayout/blob/main/LICENSE) sind MIT. [Pretexts Lizenzdatei](https://github.com/chenglou/pretext/blob/main/LICENSE) enthält neben MIT weitere Quellennotices. [Kiwi](https://github.com/lume/kiwi/blob/main/COPYING.txt) verwendet Modified BSD.

Das ist eine Feststellung zu den eingesehenen Dateien, kein vollständiger rekursiver Lizenzscan eines installierten Paketstands. Fable sollte die tatsächlich ausgewählten Versionen samt Abhängigkeiten prüfen und nicht jedes permissive Paket als „MIT-only“ bezeichnen.

## 4. Forschung: was die Idee stützt

| Arbeit | Relevanter Beitrag | Übertragungsgrenze |
| --- | --- | --- |
| **AesthetiQ, CVPR 2025** | Multimodale Präferenzbewertung und Training für grafische Layoutvorhersagen | Kein Nachweis für Moodboard-zu-Regler-Extraktion oder robuste responsive HTML-Laufzeit. |
| **Preference-Guided Multi-Objective UI Adaptation, UIST 2025** | Leitet Prioritäten aus Änderungen durch Nutzer ab und nutzt sie zur Auswahl aus Layoutalternativen | Im Kontext von 3D Mixed Reality untersucht. Übertragung auf die Website muss geprüft werden. |
| **AutoOptimization, CHI 2026** | Ein Vision-Language-Modell wählt und parametriert Optimierungsziele anhand von Anweisungen; ein Solver erzeugt Kandidaten, die auf die Präferenzen geprüft werden | Besonders passender Architekturbezug, aber ebenfalls in Mixed Reality evaluiert. Keine hier verifizierte fertige MIT-Webbibliothek. |
| **ORC Layout, CHI 2019** | Kombiniert Grid-/Flow-Möglichkeiten mit harten und weichen Bedingungen für wechselnde Geometrien | Unterstützt das Constraint-Prinzip; keine gelernte Moodboard-Ästhetik. |

Primärquellen: [AesthetiQ – Autorenseite](https://mdsrlab.github.io/2025/03/01/AesthetiQ-CVPR.html), [Preference-Guided UI Adaptation – ETH](https://siplab.org/projects/Preference-guided_UI_Adaptation), [AutoOptimization – ETH](https://siplab.org/projects/AutoOptimization), [ORC Layout – Google Research](https://research.google/pubs/orc-layout-adaptive-gui-layout-with-or-constraints/).

**Ableitung für den Auftrag:** Die Modelle sollen Regeln vorschlagen und Ergebnisse prüfen. Die verbindlichen Produktregeln und ihre Erfüllbarkeit bleiben explizit. Für den PoC genügt eine begrenzte Kalibrierung; eine vollständige Forschungsimplementierung wäre kein notwendiger erster Schritt.

## 5. Technische Bewertung der Website

Google nennt Accordions und Tabs ausdrücklich als Möglichkeiten, Inhalte auf kleineren Ansichten zugänglich zu halten. Hauptinhalte sollen nicht erst durch Benutzerinteraktion geladen werden. Daraus folgt keine garantierte Rankingverbesserung. Quelle: [Google Search Central – Mobile-first indexing](https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing).

WCAG 2.2 beschreibt für vertikal gelesene Inhalte grundsätzlich Reflow bei 320 CSS-Pixeln ohne Informations- oder Funktionsverlust und ohne Scrollen in zwei Dimensionen, mit begrenzten Ausnahmen. Quelle: [W3C – Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow).

CLS bewertet Layoutverschiebungen über die Nutzungsdauer; reine Lade-Labortests können spätere Probleme übersehen. Kontinuierliche Eingaben erhalten nicht pauschal dieselbe Ausnahme wie kurze Reaktionen auf diskrete Interaktionen. Quelle: [web.dev – CLS](https://web.dev/articles/cls).

**Abnahmevorschlag:** Layoutkorrektheit, Interaktion, ästhetische Präferenz und technische Kosten getrennt beurteilen. Vergleichbare Vorher-/Nachher-Messungen und reale Browserausgaben sind belastbarer als ein einziger Gesamtscore.

## 6. Warum der Prompt zuerst einen Plan verlangt

Der zugehörige Auftrag verpflichtet Fable zu einem geschriebenen Plan vor Produktänderungen und danach zu dessen Ausführung. Arbeitspakete erhalten Abhängigkeiten, Ergebnisse, Kriterien und nachvollziehbaren Status. Ein technischer Meilenstein löst keine zusätzliche Genehmigungsschleife aus.

Der Prototyp bleibt begrenzt, hat aber eine vollständige Funktionskette. Bei fehlenden Bildern oder fehlendem Repository werden konkrete Blocker benannt und Annahmen gekennzeichnet. Bei Unterbrechung wird ein Fortsetzungsstand hinterlegt; eine nicht vorhandene Hintergrundlaufzeit wird nicht vorausgesetzt.

Damit erhält Fable einen ausführbaren Implementierungsauftrag mit überprüfbarem Abschluss, statt nur ein offenes Forschungsziel.
