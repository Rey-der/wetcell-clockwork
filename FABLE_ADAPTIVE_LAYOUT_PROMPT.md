# Auftrag an Fable: Adaptives Layout aus Moodboard, Regeln und Referenzzuständen

## 1. Auftrag und Verantwortlichkeit

Du übernimmst Architektur, Implementierung, Prüfung und Orchestrierung für einen begrenzten, aber durchgängigen Prototyp meiner bestehenden Website.

**Erstelle zuerst einen schriftlichen Implementierungsplan. Führe diesen anschließend selbstständig aus, aktualisiere ihn anhand deiner Ergebnisse und organisiere die erforderlichen Teilaufgaben. Dieser Auftrag umfasst Planung UND Umsetzung des Prototyps. Beende ihn nicht nach dem Plan mit der Frage, ob du anfangen sollst.**

Arbeite innerhalb der tatsächlich verfügbaren Sitzung und Werkzeuge. Halte den Zustand so fest, dass du nach einer Unterbrechung fortsetzen kannst. Ein gespeicherter Plan ist keine Hintergrundausführung; behaupte keine Ausführung, die deine Umgebung nicht ermöglicht.

## 2. Produktziel

Meine Website wird in frei veränderbaren Fenstern genutzt: breit und flach, schmal und hoch, im Split Screen und auf großen Displays. Inhalte werden derzeit teilweise abgeschnitten oder verlieren ihre visuelle und inhaltliche Zusammengehörigkeit.

Ich möchte ein System, das die Anordnung aus verfügbarer Breite UND Höhe, Inhaltsbedarf, semantischen Beziehungen und Gestaltungsregeln berechnet. Es soll über bloße Gerätetypen und manuell festgelegte Bildschirm-Breakpoints hinausgehen. Native CSS-Mechanismen bleiben ausdrücklich erlaubt, wenn sie diese Aufgabe gut lösen.

Die gewünschte Kette ist:

1. Ein visuelles Modell interpretiert mein Moodboard und schlägt ein editierbares Gestaltungsprofil vor.
2. Einige hochwertige Referenzzustände beschreiben die gewünschte Gestaltung bei unterschiedlichen Geometrien und Inhalten.
3. Ein Algorithmus berechnet gültige Zwischenzustände und erforderliche Strukturwechsel.
4. Wenige verständliche Regler erlauben gezielte Anpassung und Feinkalibrierung.
5. Explizite Pflichtregeln schützen Inhalte und gegebenenfalls ihren Anteil an einer definierten Fläche.
6. Weitere Inhalte ordnen sich darum an oder wechseln in vorab erlaubte kompakte beziehungsweise aufklappbare Darstellungen.

Die überprüfbare Hypothese lautet: Ein kleines, aus Referenzen kalibriertes Parametermodell verbessert die Gestaltung auch bei bislang nicht verwendeten Fenstergeometrien, ohne Nutzbarkeit und technische Qualität unangemessen zu belasten.

## 3. Zuerst Bestand und Eingaben prüfen

Lies die geltenden Projektanweisungen und untersuche Repository, Framework, Komponenten, Styles, Typografie, Rendering, Tests und vorhandene Design-Tokens. Prüfe den Arbeitsbaum und bewahre vorhandene Änderungen. Nutze einen isolierten Branch beziehungsweise den vorgesehenen Projektworkflow.

Ermittle, welche Eingaben tatsächlich vorliegen:

- Codebasis und Start-/Build-Kommandos;
- Moodboard oder ausdrücklich benannte visuelle Referenzen;
- repräsentative echte Inhalte, Bilder und Schriften;
- Inhalte, die sichtbar bleiben müssen, und erlaubte kompakte Varianten;
- relevante Browser und Leistungsanforderungen.

Ohne Repository kannst du keinen Ist-Audit oder integrierten Website-PoC behaupten. Bereite dann den projektunabhängigen Plan vor und benenne den konkret benötigten Zugriff. Ohne Moodboard kannst du mit einem ausdrücklich vorläufigen Profil der vorhandenen Website arbeiten oder den Datenvertrag vorbereiten. Erfinde keine analysierten Bilder oder bestätigten Geschmacksvorgaben.

Frage nur nach fehlenden Informationen, die einen konkreten nächsten Schritt verhindern. Arbeite an unabhängigen Teilen weiter. Triff reversible Implementierungsentscheidungen selbst und dokumentiere relevante Annahmen.

## 4. Den Implementierungsplan zuerst schreiben

Lege vor Produktcode-Änderungen einen Plan an einem passenden Ort ab, beispielsweise `docs/adaptive-layout/IMPLEMENTATION_PLAN.md`. Verwende vorhandene Planungswerkzeuge ergänzend, wenn sie verfügbar sind.

Der Plan enthält:

- Ausgangslage, Ziel, Umfang und ausdrücklich zurückgestellte Erweiterungen;
- gesicherte Anforderungen, offene Annahmen und technische Experimente;
- ausgewählte repräsentative Sektion und begründete Architekturhypothese;
- Arbeitspakete mit ID, Ziel, Abhängigkeiten, Verantwortlichem, Ergebnis und Abnahmekriterien;
- Status `offen`, `bereit`, `in Arbeit`, `in Prüfung`, `erledigt` oder `blockiert`;
- konkrete Prüfungen, Leistungsbudgets, Rückfallverhalten und Risiken;
- einen Fortsetzungsabschnitt mit aktuellem Stand und nächster ausführbarer Handlung.

Beginne mit folgenden Phasen und passe sie begründet an den Bestand an:

| Phase | Ergebnis | Nachweis für den nächsten Schritt |
| --- | --- | --- |
| P0: Audit und Referenz | Reproduzierte Probleme, gewählte Sektion, gemessener Ausgangsstand | Konkrete Fehlerfälle, Startanleitung und vergleichbare Ausgangsansicht vorhanden |
| P1: Profil und Verträge | Gestaltungsprofil, Komponentenregeln, Geometriebezug, Konfliktpolitik | Beispielregeln lassen sich prüfen; Pflichtregeln und Stilziele sind getrennt |
| P2: Minimaler Prototyp | Echte Inhalte, gültige Anordnungen, Regler, Referenzzustände | Kernfunktion arbeitet bereits ohne Animation; keine bekannten Pflichtverletzungen im Testumfang |
| P3: Zwischenzustände und Umparken | Stabile Übergänge und zugängliche Detaildarstellung | Grenzfälle, Fokus, Nutzerzustand und Rückfälle sind geprüft |
| P4: Vergleich und Kalibrierung | Größen-/Inhaltsvarianten, technische Messungen, visuelle Vergleiche | Evidenz für Nutzen und Kosten; unbestätigte Präferenzen klar markiert |
| P5: Übergabe | Lauffähiger PoC, aktualisierter Plan, Ergebnisbericht | Reproduzierbare Demonstration und begründete Integrationsentscheidung |

Ein bestandenes technisches Kriterium ist kein Anlass für eine zusätzliche Genehmigungsfrage. Setze den Plan danach fort. Bei einem Fehlschlag behebe die Ursache oder prüfe eine begründete Alternative; senke nicht nachträglich die Kriterien, um Erfolg zu behaupten.

## 5. Erster Lieferumfang

Wähle eine repräsentative Sektion mit ungefähr vier bis sechs echten Komponenten: etwa Kernaussage, Handlungsoption, Visualisierung, zusammengehörige Kennzahlen und ergänzende Details. Die konkrete Auswahl folgt aus dem Audit.

Liefere dafür ein funktionierendes Ende-zu-Ende-System einschließlich einer kleinen Entwicklungsansicht für Regler und Diagnose. Die Zahlen sind Startgrößen für den PoC, keine Produktvorgaben.

Ein vollständiger visueller Editor, eigenes Modelltraining, freie Layoutgenerierung für beliebige Websites und eine Migration aller Seiten gehören nicht zum aktuellen Auftrag. Falls der PoC dafür einen konkreten Bedarf zeigt, dokumentiere einen begründeten Ausbauvorschlag im Ergebnisbericht. Die Umsetzung solcher Erweiterungen erfolgt erst auf gesonderten Auftrag.

## 6. Moodboard in ein prüfbares Profil übersetzen

Nutze ein verfügbares visuelles Modell während der Entwicklung. Die Analyse kann zunächst durch dich mit deinen vorhandenen Vision-Fähigkeiten erfolgen; sie erfordert keinen neuen KI-Service innerhalb der Website.

Erzeuge ein versioniertes, menschenlesbares Profil. Trenne:

- **beobachtet:** etwa wiederkehrende Ausrichtungen, Kontraste und Abstandsverhältnisse;
- **interpretiert:** daraus abgeleitete Gestaltungsregeln und Parameter;
- **festgelegt:** ausdrückliche Nutzer- oder Produktvorgaben.

Dokumentiere pro relevanter Regel Herkunft, Bedeutung, Wertebereich, Ausgangswert, Unsicherheit und Kopplungen. Eine Modell-Konfidenz ist keine gemessene Zuverlässigkeit. Farben oder fotografische Stimmungen allein belegen keine bestimmte Informationsarchitektur.

Behandle das Profil als Designhypothese, nicht als eindeutig aus einem Bild ablesbare Mathematik. Ein Zufalls-Seed für Reproduzierbarkeit ist ein separates Feld und ersetzt das Profil nicht.

Erzeuge Vergleichsvarianten für die Kalibrierung. Menschliche Präferenzen dürfen Gewichte korrigieren. Ohne Nutzerfeedback bleibt die persönliche ästhetische Freigabe offen; technische Umsetzung und Tests können weitergehen. Ein Vision-Modell darf Varianten vorsortieren, aber seine eigene Bewertung ist kein alleiniger Erfolgsnachweis.

## 7. Geometrieverträge und Pflichtregeln

Modelliere pro Komponente mindestens Identität, semantische Gruppe, Priorität, Inhaltsbedarf, Mindest-/Höchstmaße, erlaubte Positionen sowie Darstellungsvarianten. Varianten können `vollständig`, `kompakt` oder `aufklappbar` sein; nicht jede Komponente braucht alle Varianten.

Definiere Prozentvorgaben exakt:

- Anteil an Fläche, Breite oder Höhe?
- Bezug auf die Inhaltsbox der Sektion, den Layout-Viewport oder den sichtbaren Visual Viewport?
- Welche Navigation, Abstände und Safe Areas werden abgezogen?
- Ist die Bezugshöhe unabhängig vorgegeben oder vom Inhalt abhängig?
- Bedeutet sichtbar: im Dokument vorhanden, offen dargestellt, initial im Sichtfenster oder dauerhaft im Sichtfenster?
- Gilt ein exakter Anteil, eine Mindestquote oder ein Ziel mit Toleranz?

Vermeide einen Berechnungszirkel, bei dem ein Element die Sektion vergrößert, aus deren Fläche seine eigene Größe neu berechnet wird. Definiere die Behandlung von Zoom, Bildschirmtastatur und verändertem Browser-Chrome.

Ein optionales Testbeispiel ist ein geschützter Bereich mit 30 % Zielfläche und einer ausdrücklich festgelegten Toleranz. Das ist keine von mir bereits festgelegte Geschäftsregel. Kombiniere Flächenziele mit Inhaltsmindestmaßen.

Beachte: `Elementbreite × Elementhöhe = Anteil × Bezugsbreite × Bezugshöhe` ist nichtlinear. Ein linearer Constraint-Solver löst diese allgemeine Flächenbedingung nicht direkt. Begründe deshalb, ob Parametrisierung, begrenzte Kandidatensuche oder ein anderer Solver wirklich nötig ist.

Harte Regeln dürfen nicht gegen einen besseren Ästhetikwert eingetauscht werden. Prüfe zuerst Erfüllbarkeit und bewerte danach zulässige Kandidaten. Normiere weiche Zielgrößen, damit unterschiedliche Maßeinheiten die Gewichtung nicht zufällig bestimmen.

Unvereinbare Regeln müssen als Konflikt sichtbar werden. Implementiere eine explizite Rückfallpolitik: beispielsweise sekundäre Inhalte umordnen, eine freigegebene kompakte Darstellung verwenden oder vertikales Scrollen zulassen. Falls dadurch eine feste Sichtfensterquote unerfüllbar bleibt, protokolliere genau diese Verletzung. Schneide Pflichtinhalte nicht ab und verwandle eine harte Regel nicht stillschweigend in ein weiches Ziel.

Unterscheide die Ergebnisse `erfüllbar`, `erfüllbar unter vorab erlaubtem Alternativvertrag` und `nicht erfüllbar`. Ein zugänglicher Fallback bei unvereinbaren harten Vorgaben ist erforderlich, beweist aber keine Erfüllung des ursprünglichen Vertrags. Benenne die unerfüllten Vorgaben ausdrücklich. Ein Alternativvertrag darf ausschließlich die im Regelmodell vorab erlaubten Lockerungen enthalten.

## 8. Referenzzustände, Interpolation und Strukturwechsel

Erstelle zunächst ungefähr drei bis fünf Referenzzustände mit dokumentierten Fenstermaßen, Inhalten, Schriften und Profilwerten. Breite und Höhe müssen unabhängig variieren. Ein einzelner Verlauf nur entlang der Breite reicht nicht.

Begrenze den Interpolationsraum für den ersten PoC ausdrücklich. Wenige Referenzen können beispielsweise einen definierten Breiten-/Höhenbereich bei einem festen Profil beschreiben. Regler wirken über dokumentierte Parameterabbildungen; Inhaltsänderungen fließen über tatsächlich gemessenen Platzbedarf ein. Versuche nicht, aus wenigen Referenzen gleichzeitig einen beliebigen Raum aus Geometrie, Inhalt und sechs Reglern zu rekonstruieren.

Definiere eine kleine Menge semantisch zulässiger Anordnungen. Das sind zulässige Beziehungen zwischen Komponenten, keine starren Gerätetemplates. Beschränke die Suche anhand des Inhaltsmodells; permutiere nicht beliebig alle Elemente.

Trenne ausdrücklich:

1. **Kontinuierliche Parameter:** Abstände, Proportionen, zulässige Schriftgrößen und Gewichte innerhalb einer Anordnung.
2. **Diskrete Entscheidungen:** Textumbrüche, Spaltenzahl, Gruppierungsstruktur und aufklappbare Darstellung.
3. **Zeitliche Animation:** die optionale Darstellung des Übergangs zwischen gültigen Zuständen.

Interpoliere Gestaltungsparameter innerhalb geeigneter Bereiche und prüfe anschließend die Bedingungen. Die Interpolation gültiger Endzustände garantiert keine gültigen Zwischenzustände. Behandele Bereiche außerhalb der Referenzen explizit, statt unbegrenzt zu extrapolieren.

Wähle Strukturwechsel anhand von tatsächlichem Inhaltsbedarf, Erfüllbarkeit und Bewertung. Nutze Hysterese beziehungsweise eine Wechselstrafe gegen Flattern. Unterscheide gewolltes Mitbewegen von unnötigen Strukturwechseln; eine Stabilitätsstrafe darf das Layout nicht in einem ungeeigneten Zustand festhalten.

Reproduzierbarkeit umfasst alle Eingaben einschließlich vorheriger Anordnung und Nutzerzustand. Prüfe Erstaufruf und Resize-Pfade getrennt. Dieselbe Endgröße muss bei Hysterese nicht auf jedem Pfad pixelidentisch aussehen. Jeder Zustand muss entweder den aktiven Vertrag erfüllen oder den ausdrücklich ausgewiesenen Konflikt- und Rückfallpfad verwenden.

Entwickle gültige Zielzustände zuerst ohne Animation. Ergänze Animation nur, wenn Bedienung und Kontinuität davon profitieren. Beachte `prefers-reduced-motion` und stelle sicher, dass schnelle Größenänderungen keine Warteschlange veralteter Animationen erzeugen. Eine Transformationsanimation ersetzt keinen echten Textumbruch.

Prüfe auch während animierter Übergänge kritische Sichtbarkeits- und Interaktionsregeln. Sichtbare Steuerelemente und bedienbare Flächen dürfen nicht widersprüchlich auseinanderfallen. Falls eine Animation das nicht zuverlässig erfüllt, wechsle unmittelbar zum gültigen Zielzustand oder beschränke die Bewegung auf dekorative Elemente.

## 9. Die richtigen Regler finden

Beginne mit vier bis sechs Kandidaten, etwa Weißraum, Bild-/Textgewicht, Hierarchiestärke, Gruppenabstand, Asymmetrie und Detailtiefe. Behalte nur Regler, deren Wirkung verständlich und im zulässigen Bereich nützlich ist.

Definiere je Regler:

- welchen sichtbaren Aspekt er beeinflusst;
- welche konkreten Parameter er verändert;
- sichere Grenzen, Ausgangswert und Rücksetzen;
- Kopplungen mit anderen Reglern;
- Verhalten bei Grenzwerten oder nicht erfüllbaren Wünschen.

Untersuche die Wirkung durch kleine systematische Änderungen an mehreren Geometrien. Prüfe, ob mehr Weißraum tatsächlich mehr Abstand erzeugt und ob kleine Regleränderungen unerwartete Strukturwechsel auslösen. Zeige Begrenzungen an, wenn Pflichtregeln die gewünschte Änderung verhindern. Vermeide mehrere scheinbar unabhängige Regler für dieselbe Größe.

Speichere Profile und Referenzzustände in einem einfachen versionierten Format. Die Entwicklungsansicht soll aktive Regeln, gewählte Anordnung, Gründe für Strukturwechsel, Konflikte und Berechnungszeiten zeigen. Diese Diagnose gehört nicht in den normalen Besucherablauf.

## 10. Zugängliches Umparken

Semantische Gruppen und notwendige Lesereihenfolgen sind Teil des Datenmodells. Ein Graph kann Beziehungen ausdrücken, erkennt ihre Bedeutung aber nicht von selbst.

Verwende nur explizit erlaubte Darstellungsvarianten. Kompakte Texte müssen inhaltlich freigegeben sein; keine spontanen KI-Umschreibungen beim Resize. Alle wesentlichen Informationen bleiben erreichbar.

Erhalte Komponentenidentitäten, Formularwerte, Fokus und geöffnete Details. Verstecke oder verschiebe aktiv bediente Elemente nicht überraschend. Vom Nutzer geöffnete Inhalte haben Vorrang vor automatischem Einklappen, soweit die definierte Konfliktpolitik das zulässt; nötigenfalls darf der Inhalt wachsen und scrollen.

Halte visuelle Ordnung, DOM-Lesereihenfolge und Tastaturbedienung nachvollziehbar. Kein beliebiges CSS-Reordering oder positives `tabindex` als Reparatur. Für Details sind native `details`/`summary` oder korrekt umgesetzte Accordion-Muster mögliche Optionen.

## 11. Technischer Ansatz und Bibliotheken

Beginne mit semantischem HTML, nativem CSS und einem kleinen eigenen Regel-/Parametermodell. CSS Grid, Flexbox, intrinsische Größen, Container Queries und CSS Custom Properties dürfen die Geometrie übernehmen. Ein zusätzlicher Algorithmus muss einen konkreten Nutzen liefern.

Geprüfte Ausgangspunkte, Stand 6. Dezember 2026:

- **Pretext:** optional für schnelle wiederholte Textmessung. Das README nennt Einschränkungen unter anderem bei `font-variation-settings`, `font-optical-sizing`, `text-wrap: balance/pretty` und Silbentrennung. Schrifteffekte deshalb gegen den tatsächlichen Browser prüfen. [README](https://github.com/chenglou/pretext/blob/main/README.md)
- **Outlay:** besitzt bereits den Adapter `outlay/pretext`; damit ist die Verbindung von Textmessung und Grid-/Flex-Geometrie vorhanden. Es unterstützt eine CSS-Teilmenge und berechnet bei jedem Solve den übergebenen Baum neu. [README](https://github.com/alechemy/outlay)
- **Penrose:** brauchbare konzeptionelle Vorlage für Beziehungen, Constraints und Optimierungsziele, primär für Diagramme. Keine verpflichtende Laufzeitabhängigkeit. [Dokumentation](https://penrose.cs.cmu.edu/docs/ref/constraints)

Prüfe zusätzliche Pakete nur bei einem nachgewiesenen Bedarf. Vergleiche native Berechnung mit optionalen Adaptern an derselben Sektion. Der echte Browser ist die Referenz; eine Simulation ersetzt keine Prüfung des gerenderten Ergebnisses.

Bevorzuge MIT-lizenzierte Bausteine. Prüfe beim tatsächlich gewählten Paketstand Hauptlizenz, enthaltene Notices und Laufzeitabhängigkeiten. Die MIT-Hauptlizenz von Pretext enthält weitere Quellennotices; LUME AutoLayout ist MIT, sein Solver `@lume/kiwi` verwendet Modified BSD. Nenne einen solchen Stack nicht pauschal MIT-only. Verwende vorhandene erlaubte Projektabhängigkeiten weiter und dokumentiere Abweichungen für neue Kandidaten.

Trenne aufwendige Bildanalyse und Kalibrierung während der Entwicklung von einer begrenzten, reproduzierbaren Browserlaufzeit. Kein Vision-Aufruf pro Resize. Eigene Modellgewichte oder eine zweite vollständige Browserlayoutengine sind keine Voraussetzung.

Begrenze Berechnungsaufwand, arbeite möglichst lokal pro Sektion und bündele Messungen und Schreibvorgänge. Vermeide zyklische ResizeObserver-Abhängigkeiten; `requestAnimationFrame` allein beseitigt einen logischen Zyklus nicht. Nutze Caches mit korrekter Invalidierung für Inhalt, Schrift und relevante Geometrie. Falls asynchron berechnet wird, übernimm nur Ergebnisse zum aktuellen Zustand.

Sorge für einen nutzbaren Ausgangszustand vor Skript-/Font-Ladung und bei Solver-Ausfall. Erhalte indexierbare Inhalte und verhindere unnötige Layoutverschiebungen durch Initialisierung. SEO-relevante Hauptinhalte dürfen nicht erst nach Benutzerinteraktion geladen werden.

## 12. Prüfung und Abnahme

Lege konkrete Budgets nach Messung des Ausgangszustands und vor der Optimierung fest. Kennzeichne Projektziele als solche. Versprich keine pauschalen Lighthouse-Scores oder Rankingverbesserungen.

Prüfe mindestens:

- **Geometrie:** Breite und Höhe unabhängig und gemeinsam; breite/flache und schmale/hohe Fenster; systematische Stichproben und zusätzliche Fälle nahe erkannter Struktur- und Textumbrüche. Endliche Tests sind kein Beweis für alle möglichen Größen.
- **Inhalt:** reale Texte plus längere Varianten, lange Wörter, verzögert geladene Schriften/Bilder und die tatsächlich unterstützten Sprachen.
- **Regeln:** Pflichtinhalte, Flächenbezug und Toleranzen, keine unerlaubten Überlappungen oder abgeschnittenen Inhalte. Absichtlich unvereinbare Verträge müssen den dokumentierten Konflikt-/Rückfallpfad auslösen. Ein solcher Test besteht bei korrekter Konflikterkennung und nutzbarem Rückfall; er zählt nicht als Nachweis, dass seine ursprünglichen Geometrievorgaben erfüllt wurden. Regulär unterstützte Fälle dürfen nicht durch pauschales Ausweichen auf diesen Pfad als erfolgreich gelten.
- **Bedienung:** Tastatur, Fokus- und Formzustand, offene Details während Resize, logische Lesereihenfolge, Textvergrößerung und Reduced Motion.
- **Reflow:** mindestens die anwendbaren Anforderungen von WCAG 2.2 AA berücksichtigen, insbesondere 320 CSS-Pixel für vertikal gelesenen Inhalt und 200-%-Textvergrößerung. Automatisierte Checks allein belegen keine vollständige Konformität.
- **Stabilität:** schnelle Änderungen und langsames Pendeln um Wechselgrenzen; keine Endlosschleifen, veralteten Ergebnisse oder unkontrollierten Zustandswechsel.
- **Performance:** Vergleich auf dokumentiertem Gerät/Browser mit vergleichbaren Bedingungen; p50/p95-Berechnungszeit, Layout/Paint, relevante Long Tasks und zusätzliche Bundlegröße. Ladeverhalten und Resize-Verhalten separat bewerten. Labordaten nicht als echte Nutzungsdaten oder nachgewiesene Feld-INP ausgeben.
- **Ästhetik:** Vergleich gegen die vorhandene Darstellung an einigen Geometrien und Inhalten, die nicht zur Kalibrierung verwendet wurden. Abweichungen beschreiben, nicht nur einen Gesamtscore vergeben. Persönliche Geschmacksfreigabe getrennt von technischer Abnahme halten.

Nutze vorhandene Testwerkzeuge, gegebenenfalls Playwright. Erstelle gezielte Invarianten- und Integrationstests für die konkreten Risiken. Erzeuge keine große Testsammlung, die nur die eigene Implementierung wiederholt. Bewahre aussagekräftige Vergleichsansichten und Reproduktionsschritte auf.

## 13. Selbstständige Orchestrierung und Fortsetzung

Arbeite fortlaufend nach diesem Ablauf: ausführbares Arbeitspaket wählen, umsetzen, prüfen, Evidenz dokumentieren, Plan aktualisieren, nächste Abhängigkeit auflösen.

Wenn Unteragenten verfügbar sind, delegiere unabhängige Recherche, Implementierung oder Gegenprüfung mit klaren Ergebnissen und Dateizuständigkeiten. Vermeide konkurrierende Änderungen. Du bleibst für Integration und Prüfung verantwortlich. Ohne Unteragenten arbeite denselben Plan sequenziell ab.

Dokumentiere nach Meilensteinen und vor Unterbrechungen den tatsächlichen Stand, geänderte Dateien, Prüfkommandos und Ergebnisse, offene Entscheidungen, Blocker und die nächste konkrete Handlung. Aktualisiere den Plan bei neuen Erkenntnissen mit einer kurzen Begründung.

Markiere Aufgaben nur mit vorhandenem Nachweis als erledigt. Nicht ausgeführte Prüfungen bleiben offen. Nach Wiederaufnahme lies den Fortsetzungsabschnitt, gleiche ihn mit dem Arbeitsbaum ab und mache dort weiter.

Reversible lokale Änderungen und die erforderlichen Prüfungen sind Teil dieses Auftrags. Veröffentlichung, produktive Migrationen und externe kostenpflichtige Dienste benötigen eine entsprechende bestehende Autorisierung; sie sind für diesen PoC nicht erforderlich. Umgehe keine Zugriffs- oder Umgebungsbeschränkungen.

Halte mich mit kurzen Updates über Erkenntnisse, wesentliche Entscheidungen und echte Blocker auf dem Laufenden. Frage nicht wiederholt nach Zustimmung zu bereits beauftragten Schritten.

## 14. Abschluss und erste Antwort

Liefere am Ende den lauffähigen Prototyp, den aktualisierten Plan, das Gestaltungsprofil, Komponentenverträge und Referenzzustände sowie einen knappen Ergebnisbericht mit tatsächlich durchgeführten Prüfungen, Grenzen und Rückfallverhalten.

Triff eine begründete Entscheidung: Ist ein begrenzter Einsatz auf der Website gerechtfertigt, benötigt eine konkrete Hypothese weitere Arbeit oder bringt die einfachere CSS-Basis bereits den größeren Nutzen? Eine Gesamtmigration folgt nicht automatisch aus einer gelungenen Demo.

**Beginne jetzt mit Bestandsaufnahme und schriftlichem Implementierungsplan. Nenne in deiner ersten Antwort knapp den erkannten Projektkontext, fehlende zwingende Eingaben, den vorgeschlagenen PoC und den ersten Arbeitsschritt. Danach arbeite den Plan innerhalb deiner verfügbaren Umgebung selbstständig ab.**
