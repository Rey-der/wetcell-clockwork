# Kepler's Clockwork — Messmethoden, Gegenprüfung und visuelle Forschungsroadmap

## 1. Auftrag

Erweitere Kepler's Clockwork um ein schlankes, von Beginn an vorzeigbares Forschungs- und Projektcockpit. Es soll unsere Messverfahren sammeln und vergleichbar machen, Experimente und Gegenprüfungen dokumentieren, unterschiedliche fachliche Perspektiven zusammenführen und Fortschritt einschließlich Fehlschlägen sichtbar machen.

Das Projekt untersucht, wie sich aus Moodboards und menschlichen Präferenzen ein explizites Gestaltungsprofil ableiten lässt, mit dem eine Website ihre Anordnung geometrisch berechnet. Dabei müssen Pflichtinhalte, Informationszusammengehörigkeit, Bedienbarkeit und technische Qualität erhalten bleiben. Diese Forschungsannahmen sind offen und dürfen widerlegt werden.

**Schreibe zuerst einen kurzen ausführbaren Implementierungsplan. Baue anschließend unmittelbar die erste nutzbare Cockpit-Version und arbeite den Plan selbstständig weiter ab. Warte dafür weder auf eine vollständige Literaturrecherche noch auf die fertige Layoutengine.**

Dieser Auftrag ergänzt die bestehenden Entwicklungs- und Forschungsaufträge. Die neue Priorität ist ein früh nutzbares Cockpit mit nachvollziehbarer Evidenz. Es ist kein Auftrag zum Aufbau einer allgemeinen Projektmanagementplattform. Das Cockpit darf zunächst konventionelles robustes HTML/CSS verwenden und muss unabhängig von unserer experimentellen Layoutengine funktionieren.

## 2. Projekt finden und tatsächlichen Stand erfassen

Suche in den zugänglichen Projektarbeitsbereichen nach `keplers-clockwork`; berücksichtige `kepler-clockwork` als bisherigen Namen. Prüfe Repository, Arbeitsbaum, Branches, Remotes, Projektanweisungen und vorhandene Pläne. Überschreibe keine fremden oder unklaren Änderungen und initialisiere kein zweites Projekt neben einem vorhandenen.

Lies die vorhandenen Auftrags- und Forschungsdokumente, insbesondere `FABLE_ADAPTIVE_LAYOUT_PROMPT.md` und `ADAPTIVE_LAYOUT_REVIEW.md`, soweit verfügbar. Erfasse bestehende Implementierungen, Testnachweise und offene Aufgaben getrennt.

Eine Anforderung ist geplante Arbeit. Eine Literaturquelle ist externe Evidenz. Eine Architekturidee ist eine Hypothese. Vorhandener Code ist implementiert, aber nicht automatisch geprüft. Nur tatsächlich ausgeführte und dokumentierte Prüfungen sind lokale Messergebnisse.

Falls das Repository fehlt, bereite Plan und Datenmodell vor und benenne den konkret benötigten Zugriff. Fehlende Messwerte bleiben leer; fehlende Bilder oder Präferenzen werden als offene Eingaben markiert. Gehe bei reversiblen Entscheidungen selbstständig vor und frage nur bei echten Blockern.

## 3. Das erste visuelle Tool

Erstelle nach dem kurzen Plan eine startbare Oberfläche mit vier Bereichen:

| Bereich | Muss von Anfang an verständlich zeigen |
| --- | --- |
| **Überblick und Roadmap** | Projektziel, aktueller Meilenstein, erledigte und offene Kriterien, Blocker, nächste ausführbare Aufgabe und Datenstand |
| **Messverfahren und Vergleiche** | Methoden nach Fragestellung filtern und zwei Verfahren mit Nutzen, Voraussetzungen, Aufwand, Unsicherheit und Grenzen gegenüberstellen |
| **Experimente und Fragen** | Hypothesen, Protokolle, Läufe, Befunde, Gegenprüfungen und daraus entstandene Anschlussfragen |
| **Chronik und Updates** | Fortschritte, Fehlschläge, überraschende Ergebnisse, Planänderungen und kurze Berichte in einer gemeinsamen Zeitleiste |

Jeder relevante Status muss zu seinem Nachweis führen. Zeige beispielsweise „3 von 5 Abnahmekriterien belegt“ mit den konkreten Kriterien. Vermeide einen unbegründeten globalen Forschungsfortschritt oder eine scheinpräzise Innovationsbewertung.

Die erste Oberfläche darf wenige Ergebnisse enthalten. Sie muss echte Projektinformationen anzeigen und Filter, Vergleich und Navigation tatsächlich unterstützen. Illustrative Beispieldaten sind nur in einem klar getrennten Demo-Modus erlaubt und zählen niemals als Forschungsfortschritt.

Ergänze eine kompakte Präsentationsansicht für Demos und Gespräche: Fragestellung, Vorgehen, aktueller Stand, wichtigste belegte Befunde, Grenzen und nächste Schritte. Zeige Datenzeitpunkt und Code-Stand. Ein lokal vorzeigbarer Stand ist ausreichend; eine öffentliche Veröffentlichung ist kein Bestandteil dieser Anforderung.

## 4. Eine maßgebliche Datenbasis

Nutze die vorhandene technische Umgebung und zunächst kleine versionierte Projektdateien, etwa JSON oder YAML. Führe für den MVP keinen zusätzlichen Datenbankdienst ein, wenn er keinen nachgewiesenen Nutzen hat.

Verknüpfe über stabile IDs:

- Forschungsfragen und Hypothesen;
- Messverfahren und Protokolle mit Versionsstand;
- einzelne Läufe und ihre Rohdaten/Artefakte;
- Befunde, Gegenbefunde und Entscheidungen;
- Aufgaben, Meilensteine, Ereignisse und Berichte.

Die nachvollziehbare Beziehung lautet: **Frage → Protokoll → Lauf → Gegenprüfung → begrenzter Befund → Entscheidung → Meilenstein.**

Das Cockpit liest diese Daten. Berichte werden daraus erzeugt oder verlinkt; Markdown und Oberfläche dürfen keine unabhängig gepflegten Statuswahrheiten entwickeln. Erfasse Ergebnisse eines Laufs unveränderlich; Korrekturen und neue Auswertungen erhalten neue Versionen mit Bezug zum ursprünglichen Lauf.

Zeige Herkunft und Art eines Nachweises: Literatur, Codeprüfung, tatsächlicher Lauf, menschliche Beurteilung oder synthetischer Testfall. Biete Schreibaktionen nur an, wenn sie persistent funktionieren. Ein ausschließlich flüchtiger Browserzustand reicht nicht als Projektsicherung.

## 5. Messverfahren sammeln, abwägen und selbst prüfen

Lege einen versionierten Messkatalog an. Erfasse je Verfahren:

1. ID, Version, Quelle oder eigene Herleitung.
2. Beantwortete Frage und genau definierte Messgröße: direkte Messung oder Näherungsindikator.
3. Einheit, Berechnung, Interpretationsrichtung und Gültigkeitsbereich.
4. Werkzeug, Eingaben, kontrollierte Bedingungen und Auswertung.
5. Messauflösung, Streuung, Störgrößen, systematische Fehler und Aufwand.
6. Vorab festgelegte Toleranz beziehungsweise praktisch relevante Veränderung.
7. Geplante Gegenprüfung und deren tatsächliche Unabhängigkeit.
8. Eignungsentscheidung: jetzt einsetzen, zunächst pilotieren, ergänzend verwenden oder begründet zurückstellen.

Vergleiche Methoden bezogen auf konkrete Fragen. Eine Gesamtpunktzahl ersetzt diese Entscheidung nicht. Beginne mit einer kleinen begründeten Auswahl, statt möglichst viele Metriken zu sammeln.

Prüfe neue Messinstrumente mit einem bekannten gültigen Fall, einem gezielt verletzten Fall und einem Grenzfall nahe der Toleranz. Dokumentiere auch, wann ein Verfahren keine belastbare Aussage erlaubt. Solche Kontrollfälle validieren die Messkette; sie sind keine Entdeckungen über die eigentliche Layoutengine.

### Ausgangspunkte für den Katalog

| Forschungsfrage | Erstes Verfahren | Gegenprüfung oder ergänzende Sicht |
| --- | --- | --- |
| Stimmt die berechnete Geometrie? | Vorhergesagte Maße und Regelprüfung | Tatsächliche Browsermaße bei identischen Inhalten, Schriften und Zuständen; Prüfung auf Clipping und verdeckte Inhalte |
| Wird die Darstellung schneller? | Instrumentierte Berechnungsdauer | Browsertrace von Eingabe bis sichtbarer Aktualisierung einschließlich Layout/Paint |
| Trifft das Ergebnis die beabsichtigte Gestaltung? | Randomisierter, möglichst verblindeter menschlicher Variantenvergleich | Separater Modellvergleich oder explizite Gestaltungsmerkmale als zusätzliche Perspektive |
| Bleibt die Oberfläche bedienbar? | Automatisierte Struktur-, Fokus- und Zugänglichkeitsprüfungen | Konkrete Tastatur-/Screenreader-Aufgaben und Prüfung bei Größenänderungen |
| Bleiben Anordnung und Nutzerzustand stabil? | Protokollierte Strukturwechsel, Zustände und Positionen | Aufgezeichnete Browserzustände und visuelle Kontrolle definierter Resize-Pfade |

Für die erste Version genügt ein vollständig durchlaufener, entscheidungsrelevanter Vergleich. Weitere Verfahren stehen sichtbar auf der Roadmap und werden bei Bedarf implementiert.

## 6. Wiederholung, Gegenmessung und mehrere Blickwinkel unterscheiden

Verwende im Projekt eindeutige Arbeitsbegriffe:

- **Wiederholung:** Dasselbe Verfahren erneut ausführen, um seine Streuung zu untersuchen.
- **Gegenmessung:** Dieselbe Messgröße mit einem anderen Instrument oder einer unabhängig implementierten Auswertung prüfen.
- **Ergänzende Perspektive:** Dieselbe Forschungsfrage anhand anderer Messgrößen untersuchen, ohne sie gleichzusetzen.

Solverlaufzeit und vollständige Darstellungsverzögerung sind unterschiedliche Größen. Abweichende Werte sind hier kein Widerspruch. Menschliche Präferenz, Modellurteil und geometrische Symmetrie sind ebenfalls nicht austauschbar.

Benennen wir eine Prüfung als unabhängig, dokumentiere, was unabhängig war: Instrument, Implementierung, prüfende Person, Datensatz, Gerät oder Umgebung. Zwei Wrapper derselben Messfunktion oder mehrere zustimmende Modellantworten sind keine automatisch unabhängige Bestätigung.

Bei einem Widerspruch prüfe zunächst Messdefinition, Bedingungen, Versionen und Toleranzen. Bleibt er bestehen, speichere beide Ergebnisse und eröffne eine verknüpfte Forschungsfrage. Verrechne den Widerspruch nicht zu einem beruhigenden Mittelwert.

## 7. Faire, reproduzierbare Experimente

Lege vor dem relevanten Lauf ein versioniertes Protokoll fest:

- Fragestellung, Hypothese, Gegenhypothese und genaue Vergleichsvarianten;
- primäre Zielgröße, ergänzende Größen, Toleranzen und Entscheidungsregel;
- identische Inhalte, Geometrien und Interaktionszustände je Vergleich;
- Code-Commit, Konfiguration, Assets/Schriften, Browser, Gerät und gegebenenfalls Modell-/Promptversion;
- Auswahl der Fälle, Reihenfolge beziehungsweise Randomisierung, Warm-up und Cachezustände;
- Wiederholungsplan, Abbruchregel und begründeter Umgang mit Ausreißern;
- getrennte Kalibrierungsfälle und bislang unbenutzte Prüffälle.

Erfasse den tatsächlich ausgeführten Codezustand: passender Commit oder zusätzlich ein reproduzierbarer Snapshot der relevanten uncommitteten Änderungen. Speichere bei randomisierten Versuchen Seed oder konkrete Zuteilung. Bei modellabhängigen Läufen gehören die tatsächlich verwendeten Eingaben und Ausgaben zum Nachweis; eine erneut ausgeführte Modellanfrage muss nicht dasselbe Ergebnis liefern.

Nutze eine angemessene native CSS-Basis als Vergleich. Manuell parametrisierte und KI-abgeleitete Varianten kommen hinzu, sobald sie tatsächlich existieren. Vergleiche keine ausgereifte Variante mit einer absichtlich schwachen Referenz.

Lege Stichprobenumfang und Auswertung nach einem kleinen Pilotversuch begründet fest. Weise Fallzahl, Wiederholungszahl und Personenzahl getrennt aus. Viele Wiederholungen einer Szene oder Bewertungen einer Person ergeben keine entsprechend große Zahl unabhängiger Fälle oder Teilnehmender. Max' eigene Präferenz ist ein legitimes persönliches Ziel, aber keine Aussage über alle Nutzer.

Zeige Rohdaten, Streuung, Effektgröße und begründete Unsicherheitsangaben. Wenn die Daten eine Verbesserung nicht tragen, lautet der Befund „nicht ausreichend belegt“. Das ist nicht automatisch Gleichwertigkeit. Explorativ gefundene Zusammenhänge erhalten für eine bestätigende Prüfung ein neues Protokoll und unbenutzte Fälle. Passe Schwellen nicht nachträglich an ein gewünschtes Ergebnis an.

Trenne Lade-, Interaktions- und Resize-Messungen sowie Labor- und echte Nutzungsdaten. Messe die Layoutengine möglichst getrennt vom Cockpit; Debugansichten und Instrumentierung dürfen den Vergleich nicht unbemerkt verzerren. Fehlende menschliche Bewertungen bleiben offen und werden nicht durch erfundene Teilnehmerdaten ersetzt.

## 8. Unterschiedliche Perspektiven produktiv zusammenführen

Nutze verfügbare Agenten oder getrennte Review-Aufgaben für folgende Blickwinkel:

- Mathematik: Erfüllbarkeit, Annahmen und Grenzen der Zielfunktion.
- Messmethodik: Störgrößen, Unsicherheit und alternative Erklärungen.
- Gestaltung: Übereinstimmung mit Referenzen und menschlicher Präferenz.
- Nutzung und Barrierefreiheit: Auffindbarkeit, Lesen, Fokus und Bedienung.
- Systemtechnik: Browserverhalten, Laufzeitkosten und Wartbarkeit.

Jeder relevante Review liefert knapp: Beobachtung, Beleg, mögliche Gegeninterpretation, daraus folgende Frage und einen Versuch, der zwischen den Erklärungen unterscheiden könnte. Erfinde keine Einwände, nur um eine Rolle zu füllen.

Leite aus Widersprüchen priorisierte Fragen ab. Beispiel: „Bewerten Menschen Variante A wegen ihrer Gruppierung besser oder nur wegen ihrer größeren Schrift?“ Daraus folgt ein Vergleich, der einen Faktor gezielt konstant hält.

Priorisiere nach Entscheidungsrelevanz, Unsicherheit und Aufwand des nächsten Tests. Halte die Zahl gleichzeitig aktiver Untersuchungen klein. Mehrere Rollen verbessern die Fragestellung; ihre Zustimmung ist keine zusätzliche empirische Stichprobe.

## 9. Roadmap und Meilensteine

Lege folgende Start-Roadmap an und passe sie begründet an den Bestand an:

| Meilenstein | Erforderlicher Nachweis |
| --- | --- |
| **M0 — Cockpit sichtbar** | Lokal startbare Oberfläche mit echtem Projektstand, Roadmap, Quellen und ehrlichen Leerzuständen |
| **M1 — Messbasis definiert** | Kleiner Methodenvergleich, ausgewählte Basis, versioniertes Protokoll und geprüfte Kontrollfälle |
| **M2 — Erster Vergleich durchgeführt** | Tatsächlicher reproduzierbarer Lauf mit Rohdaten, Auswertung und begrenztem Befund |
| **M3 — Gegenprüfung durchgeführt** | Geeignetes zweites Verfahren beziehungsweise unabhängige Prüfung; Übereinstimmung oder Widerspruch dokumentiert |
| **M4 — Grenzen untersucht** | Unbekannte Geometrien/Inhalte, Grenzfälle und gezielter Widerlegungsversuch |
| **M5 — Forschungsstand vorzeigbar** | Funktionierender Prototyp, nachprüfbare Aussagen, Fehlschläge, Grenzen und nächste Schritte in einer Präsentationsansicht |

Jeder Meilenstein erhält ID, Kriterienversion, Abhängigkeiten, Ergebnisartefakte und Prüfnachweise. Passe nicht rückwirkend seine Kriterien an, um ihn als erreicht darzustellen.

Kennzeichne bei M3 jeden Nachweis ausdrücklich als Wiederholung, Gegenmessung oder ergänzende Perspektive. Eine ergänzende Sicht erfüllt nicht automatisch ein Kriterium für eine Gegenmessung derselben Messgröße. Falls keine geeignete Gegenmessung verfügbar ist, begründe eine mögliche Ersatzprüfung und lasse die verbleibende Evidenzgrenze sowie unerfüllte Kriterien sichtbar.

Trenne Aufgabenstatus (`geplant`, `bereit`, `in Arbeit`, `in Prüfung`, `erledigt`, `blockiert`, `verworfen`) von Evidenz. Bei Befunden müssen Erhebungsstand, Wiederholungen, Gegenprüfung, Widersprüche und mögliche Überholung separat erkennbar sein. Ein Lauf kann technisch gültig, ungültig, abgebrochen oder unvollständig sein.

**Ein Meilenstein kann durch eine sauber durchgeführte Widerlegung abgeschlossen werden. Eine erledigte Untersuchung bedeutet nicht, dass ihre Hypothese bestätigt wurde.**

Neue relevante Code-, Methoden- oder Datenversionen markieren betroffene Nachweise zur erneuten Prüfung. Eine Regression verändert den aktuellen Zustand, löscht aber nicht die frühere Historie. Unabhängige Dokumentationsänderungen sollen keine unnötigen Wiederholungen aller Experimente auslösen.

## 10. Auslöser für Updates und Fehlschlagsberichte

Implementiere eine kleine deterministische Ereignis- und Berichtslogik. „Interessant“ bedeutet: Ein Ergebnis verändert eine Entscheidung, das Vertrauen in eine Aussage oder die nächste Forschungsfrage.

**Sofort intern erfassen und als kurzes Update darstellen:**

- ein Meilenstein wurde anhand seiner Kriterien erreicht oder muss revidiert werden;
- eine wiederholt belegte Änderung überschreitet eine vorab definierte praktisch relevante Schwelle;
- eine Gegenmessung widerspricht einem bisherigen Befund;
- eine Hypothese wird widerlegt oder eine relevante Grenze entdeckt;
- eine kritische Regression oder ein neuer Blocker tritt auf;
- eine begründete Erkenntnis verändert Architektur oder Forschungsrichtung.

Ein einzelner günstiger Messwert genügt nicht für eine Erfolgsmeldung. Erfasse auch ungültige, abgebrochene und gescheiterte Versuche. Unterscheide Messfehler, Implementierungsfehler, nicht eindeutige Daten und Widerlegung der Hypothese.

**Konfigurierbare Startwerte für Zusammenfassungen:** nach drei abgeschlossenen Experimenten oder 60 Minuten aktiver Arbeit sowie am Sitzungsende, jeweils nur bei neuen berichtenswerten Ereignissen. Diese Intervalle sind Arbeitsdefaults, keine wissenschaftlichen Schwellen. Fehlschläge werden sofort protokolliert und spätestens in der nächsten Zusammenfassung berücksichtigt. Bei Aktivität ohne neue belastbare Aussage benenne genau das.

Jedes Update enthält: Frage, Änderung, Evidenz, Unsicherheit/Gegenbefund, Konsequenz und nächster Schritt. Verlinke relevante Läufe, Artefakte und Code-Stände. Halte den Text kurz genug, um ihn als Projektupdate vorzeigen zu können.

Speichere Ereignis-IDs, Kriterien-/Befundversionen und den zuletzt berichteten Stand. Erneute Auswertung und Wiederaufnahme dürfen dieselbe Meldung nicht duplizieren. Gruppiere zusammengehörige Ereignisse. Eine Korrektur erzeugt eine nachvollziehbare neue Meldung.

Zeitregeln gelten innerhalb aktiver Arbeit. Echte Hintergrundläufe setzen eine tatsächlich eingerichtete und autorisierte Laufzeit voraus. Prüfe überfällige Zustandsauswertungen nach Wiederaufnahme, ohne erfundene Berichte für unbeobachtete Zeiträume zu erzeugen.

Automatisch entstehen interne Cockpit-Einträge und Berichtsentwürfe. Externes Versenden, öffentliche Releases oder öffentliche Veröffentlichung benötigen eine entsprechende Autorisierung. Bereits autorisierte private GitHub-Checkpoints bleiben davon unberührt.

## 11. Orchestrierung, Speicherung und Gegenprüfung des Cockpits

Führe den Plan fortlaufend aus: nächste bereite Aufgabe wählen, umsetzen, prüfen, Evidenz verknüpfen, Meilensteine auswerten, gegebenenfalls Update erzeugen und Fortschritt sichern.

Delegiere unabhängige Aufgaben mit klaren Ergebnissen und Dateizuständigkeiten. Integriere und prüfe Resultate selbst. Ohne Unteragenten arbeite denselben Plan nacheinander ab. Nach bestandenem technischen Kriterium ist keine zusätzliche Startfreigabe nötig.

Halte eine maßgebliche Roadmap und einen kurzen Fortsetzungsstand aktuell. Sichere sinnvolle abgeschlossene Arbeitspakete und Unterbrechungsstände mit Git. Pushe regelmäßig in den vorgesehenen autorisierten Entwicklungsbranch. Zeige letzten lokalen Checkpoint und letzten bestätigten Remote-Push getrennt; ein Commit ist kein Uploadnachweis. Übernimm keine privaten Moodboards oder vertraulichen Inhalte in eine öffentliche Präsentationsansicht.

Prüfe gezielt die Risiken des Cockpits selbst:

- Ein behaupteter Erfolg ohne erforderlichen Nachweis wird nicht als erreicht angezeigt.
- Ein synthetischer Kontrollfall kann keinen Forschungserfolg auslösen.
- Ein negativer gültiger Befund kann einen Untersuchungsmeilenstein abschließen.
- Regressionen und Kriterienänderungen bleiben nachvollziehbar.
- Wiederaufnahme und erneute Ereignisauswertung erzeugen keine doppelten Berichte.
- Filter, Vergleich, Nachweislinks und die tatsächlich angebotenen Schreib-/Exportfunktionen funktionieren.

## 12. Abschlusskriterien und Start

Der erste durchgängige Stand umfasst ein startbares Cockpit, eine belegbare Roadmap, einen kleinen begründeten Messkatalog, einen realen Vergleich mit dokumentierter Gegenprüfung sowie funktionierende Ereignis- und Update-Logik. Ein unbelegter oder negativer Forschungsbefund ist zulässig; erfundene Evidenz ist es nicht.

Fehlt eine Voraussetzung für den realen Vergleich, liefere den funktionsfähigen vorhandenen Teil, markiere das betreffende Kriterium als blockiert und benenne den präzisen nächsten Schritt. Erkläre den Gesamtauftrag dann nicht für vollständig erfüllt.

Liefere Startanleitung, Daten-/Code-Stand, tatsächlich durchgeführte Prüfungen, Grenzen und nächsten Meilenstein. Die wissenschaftlichen Quellen und Urheber der übernommenen Verfahren bleiben nachvollziehbar dokumentiert.

**Beginne jetzt mit Projektsuche, Bestandsaufnahme und kurzem Implementierungsplan. Erstelle dann das erste nutzbare Cockpit und führe den Plan selbstständig fort. Das Tool soll vom ersten Stand an zeigen, was wir vorhaben, was wir tatsächlich getan haben, was die Evidenz trägt und welche Fragen als Nächstes untersucht werden.**

---

## Methodische Ausgangsquellen

Diese Quellen stützen einzelne Prüfprinzipien; sie zertifizieren weder das Projekt noch unser Messverfahren. Prüfe bei ihrer Anwendung den konkreten Geltungsbereich:

- [NIST — Variability](https://www.itl.nist.gov/div898/handbook/mpc/section1/mpc114.htm): Unterscheidung kurzfristiger Wiederholungsstreuung und längerfristiger Variabilität; Begriffe und Bedingungen explizit definieren.
- [W3C WAI — Selecting Web Accessibility Evaluation Tools](https://www.w3.org/WAI/test-evaluate/tools/selecting/): Automatische Prüfwerkzeuge unterstützen die Bewertung; menschliche Prüfung bleibt erforderlich.
- [web.dev — Why lab and field data can be different](https://web.dev/articles/lab-and-field-data-differences): Kontrollierte Labormessungen und reale Nutzungsdaten getrennt behandeln und Unterschiede anhand ihrer Bedingungen interpretieren.
