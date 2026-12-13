# FR-P1 — Fleetplanner 2.0: Raidplaner für mehrere Spiele

> **FR-Marker:** FeatureRequest / Konzept. **Testinstanz gebaut** (`fp2/`, `/fp2-test`) — Stand siehe Abschnitt 14.
> **Prio:** P1 (Vorschlag — der User hat noch keine Prio genannt).
> **Stand:** 2026-12-12.
> **Leser:** Claude Code. Dieses Dokument ist der Arbeitsauftrag für den Neuentwurf. Es gilt
> zusätzlich zur Root-[`CLAUDE.md`](../CLAUDE.md), nicht statt ihr.
> **Nicht eigenständig umsetzen.** Jede Phase startet erst auf ausdrückliche Anweisung des Users.

## Dependency-Block

| Abhängigkeit | Art | Wirkung |
|---|---|---|
| Entscheidungen E1–E8 (Abschnitt 11) | **blockiert Phase 1** | Ohne sie ist das Datenmodell nicht festlegbar. |
| [orgmodule-implementationplan.md](orgmodule-implementationplan.md) | überschneidet | Org-Modul und das Rollenkonzept (Abschnitt 4.2) regeln beide „wer darf planen". Erst abgleichen, dann bauen. |
| [FR-P2-fleetplanner-light.md](FR-P2-fleetplanner-light.md) | hängt an E3 (c) | „Personal"-Ops eines einfachen Mitglieds sind im Rollenkonzept von 2.0 nicht vorgesehen. |
| [FR-P3-inactivity-alert.md](FR-P3-inactivity-alert.md) | unabhängig | Kein Einfluss. |
| Discord-Integration (Bot, OAuth, Scheduled Events) | wird übernommen | Bleibt REST-only, keine neuen Permissions. |
| Mission-Cover, Polls, Partnerschaften, Wiederholungen, Vorlagen | wird übernommen | Hängen künftig an `Event` statt an `Operation`. |
| `REDESIGN-STAND.md`, `REDESIGN-ABNAHME.md`, `UI-UX-REDESIGN-MATRIX.md`, `UI-UX-WORKFLOW-REDESIGN-CLAUDE-OPUS.md` | **vor Phase 5 lesen** | Frühere UI-Redesign-Arbeit. Für dieses Konzept nicht ausgewertet; gegen sie prüfen, was schon entschieden wurde. |

---

## 1. Ziel in einem Absatz

Der Fleetplanner wird ein **Raidplaner**: Eine Person oder ein Personenkreis plant ein Event für ein
bestimmtes Spiel, Spieler melden sich an, die Organisatoren bestätigen, lehnen ab und teilen ein.
Version 2.0 unterstützt **Star Citizen** und **World of Warcraft**. Jedes Spiel bringt eigene
Begriffe, Rollen, Voraussetzungen und Bedarfe mit, läuft aber auf demselben Kern. Der Kern kennt
genau einen Ablauf: **planen → anmelden → bestätigen**.

## 2. Warum ein Neuentwurf und kein Umbau

Die Fehlersuche vom 2026-12-11 hat einen Konstruktionsfehler gezeigt, keinen Einzelfehler:

- **Mehrere Einheiten für dieselbe Sache.** Bedarf wird in Staffeln gezählt, Erfüllung in Jägern,
  Fortschritt in Sitzen. Die Anzeige meldet „2 Jäger, 100 %", während 3 Staffeln zu je 2 Jägern
  gefordert sind.
- **Mehrere Wege, „dabei" zu sein.** Ein Spieler landet je nach Knopf in `SeatAssignment`,
  `FleetUnit`, `CqbSignup` oder `CrewAssignmentRequest`. Jede Zählung muss alle vier kennen und
  vergisst regelmäßig eine.
- **Zwei Bindungen für dieselbe Zuordnung.** `requirementId` und `formationId` beschreiben beide,
  wozu ein Jäger gehört, und werden von verschiedenen Codepfaden gesetzt.
- **Star Citizen ist fest eingebaut.** Schiff, Sitz, Staffel, CQB stehen in Schema, API und
  Oberfläche. Ein zweites Spiel passt nirgends hinein.
- **Oberfläche ist gewachsen.** `OpDetailPage.tsx` hat 1.698 Zeilen, `OperatorPanel.tsx` 1.399;
  zusammen über 500 Inline-Style-Blöcke. Der Verwalten-Bereich hat 13 Tabs in 4 Gruppen.

Der Neuentwurf löst das mit **einer** Regel: *Alles, was ein Mensch besetzen kann, ist ein Slot.*
Bedarf, Deckung und Besetzung werden nur noch in Slots gerechnet.

## 3. Leitprinzipien

1. **Ein Ablauf.** Planen, anmelden, bestätigen. Jede Funktion gehört zu genau einem dieser Schritte.
2. **Eine Einheit.** Jede Zahl in der Oberfläche zählt Slots oder Personen und sagt, welches von
   beiden. Keine Prozentzahl ohne sichtbaren Zähler und Nenner („4 von 6 Jägerplätzen besetzt").
3. **Ein Weg hinein.** Es gibt genau ein Objekt „Anmeldung". Alles andere (Schiff anbieten,
   Wunschplatz, flexibel) ist eine Eigenschaft dieser Anmeldung.
4. **Spiel als Erweiterung.** Der Kern enthält kein Wort wie „Schiff" oder „Tank". Spielwissen
   steckt in einem Game-Pack (Abschnitt 5).
5. **Regeln warnen, sie sperren nicht.** Fehlt ein Heiler oder ist ein Verband überbesetzt, zeigt
   die Oberfläche einen Hinweis. Der Organisator entscheidet. Das entspricht dem heutigen Verhalten
   („Kategorie ist Hinweis, keine Sperre") und der Projektregel „Transparenz vor Magie".
6. **Erst das Handy.** Anmelden und Bestätigen müssen auf einem Telefon vollständig funktionieren.

## 4. Fachmodell (spielneutraler Kern)

### 4.1 Begriffe

| Begriff | Bedeutung | Ersetzt heute |
|---|---|---|
| **Event** | Ein geplanter Termin für genau ein Spiel. | `Operation` |
| **Organisator** | Sammelbegriff für Eventadmin und Eventhelferadmin des Servers (Abschnitt 4.2). Der Personenkreis, der Events bearbeitet und Anmeldungen entscheidet. | `OperationLeader`, Guild-Rolle `fleetoperator` |
| **Knoten** | Ein Ordnungselement der Aufstellung. Knoten sind verschachtelbar. | `CompositionGroup`, `FleetUnit` |
| **Slot** | Ein Platz für genau eine Person, hängt an einem Knoten. | `SeatAssignment`, CQB-`slotIndex`, Staffel-Platz |
| **Bedarf** | Eine vom Organisator gewünschte Menge an Knoten oder Slots einer Art. | `CompositionRequirement` |
| **Anmeldung** | Ein Spieler sagt für ein Event zu, mit Status und Angebot. | `SeatAssignment` + `FleetUnit` + `CqbSignup` + `CrewAssignmentRequest` |
| **Zuteilung** | Verbindung Anmeldung → Slot. | `SeatAssignment.userId`, `CqbSignup.assignedGroupId` |
| **Profil-Eintrag** | Was ein Spieler pro Spiel mitbringt: Charakter (WoW) oder Schiff (SC). | `UserShip` |

### 4.2 Rollenkonzept (Vorgabe des Users, 2026-12-12)

Fünf Rollen auf drei Ebenen. „Organisator" in diesem Dokument meint immer **Eventadmin oder
Eventhelferadmin**.

| Ebene | Rolle | Gilt für | Ersetzt heute |
|---|---|---|---|
| Plattform | **Plattformadmin** | die ganze Instanz | `User.role = superadmin` |
| pro Discord-Server | **Eventadmin** | einen Server | `GuildMembership.role = fleetoperator` |
| pro Discord-Server | **Eventhelferadmin** | einen Server | neu (heute teils `OperationLeader`) |
| pro Discord-Server | **Teilnehmer** | einen Server | `GuildMembership.role = crew` |
| allgemein | **Gast** | nicht angemeldet oder kein Mitglied des Servers | Besucher ohne Session |

Eine Person hat pro Server genau eine Server-Rolle und kann auf verschiedenen Servern verschiedene
Rollen haben. Plattformadmin ist davon unabhängig.

**Geltungsbereich (vom User bestätigt, 2026-12-12):** Eventadmin und Eventhelferadmin gelten nur
für den jeweiligen Discord-Server, dort aber für alle Events. Beispiel: Wer Mitglied in zwei
Discords ist und nur in einem davon Eventadmin, ist im anderen Teilnehmer und hat dort keinerlei
Verwaltungsrechte. Jede Rechteprüfung braucht deshalb immer das Paar (Person, Server des Events) —
nie eine Rolle „irgendwo".

Rechte. Die Vorgabe nennt nur die Rollen; die Verteilung der Rechte ist ein **Vorschlag** und in E3
zu bestätigen.

| Recht | Gast | Teilnehmer | Eventhelferadmin | Eventadmin | Plattformadmin |
|---|---|---|---|---|---|
| Öffentliche Events ansehen | ja | ja | ja | ja | ja |
| Server-interne Events ansehen | nein | ja | ja | ja | ja |
| Sich anmelden, eigene Anmeldung ändern, abmelden | nein | ja | ja | ja | ja |
| Eigenes Profil pflegen (Charaktere, Schiffe) | nein | ja | ja | ja | ja |
| Anmeldungen bestätigen, ablehnen, Ersatzbank | nein | nein | ja | ja | ja |
| Zuteilen, umsetzen, Aufstellung bearbeiten | nein | nein | ja | ja | ja |
| Event anlegen, Eckdaten und Bedarf bearbeiten | nein | nein | nein | ja | ja |
| Event absagen oder löschen, Vorlagen, Wiederholung | nein | nein | nein | ja | ja |
| Server-Einstellungen, Rollen-Zuordnung, Partnerschaften | nein | nein | nein | ja | ja |
| Server freischalten oder sperren, Systemverwaltung | nein | nein | nein | nein | ja |

Regeln:

- Die Server-Rolle kommt aus Discord-Rollen. Heute gibt es nur `admiralRoleId`; neu sind zwei
  Zuordnungen je Server: eine Discord-Rolle für Eventadmin, eine für Eventhelferadmin. Wer keine
  davon hat, ist Teilnehmer.
- Ein Gast kann sich nicht anmelden. Die Event-Seite zeigt ihm „Mit Discord anmelden".
- Alle Rechte werden serverseitig geprüft; die Oberfläche blendet nur aus. Jede Entscheidung über
  eine Anmeldung schreibt ins Audit-Log, mit Person und Rolle.
- Migration: `superadmin` → Plattformadmin, `fleetoperator` → Eventadmin, `crew` → Teilnehmer.
  `OperationLeader`-Einträge werden nicht automatisch zu Eventhelferadmins (sie gelten heute nur für
  eine Operation, die neue Rolle gilt für den ganzen Server).

### 4.3 Aufstellung als Baum

Die Aufstellung ist ein Baum aus Knoten mit Slots an den Blättern. Die Bedeutung der Ebenen kommt
aus dem Game-Pack.

```
Star Citizen                         World of Warcraft
Event                                Event
└─ Verband "Task Force Alpha"        └─ Raid
   ├─ Schiff "Idris"  (Träger)          ├─ Gruppe 1
   │  ├─ Slot Pilot                     │  ├─ Slot Tank
   │  ├─ Slot Gunner ×4                 │  ├─ Slot Heiler
   │  ├─ Schiff "Gladius" (an Bord)     │  └─ Slot Schaden ×3
   │  │  └─ Slot Pilot                  ├─ Gruppe 2 …
   │  └─ Fahrzeug "Ursa" (an Bord)      └─ Ersatzbank
   │     └─ Slot Fahrer, Slot Schütze
   ├─ Staffel "Rot" (Größe 2)
   │  ├─ Schiff "Arrow" └─ Slot Pilot
   │  └─ Schiff "Arrow" └─ Slot Pilot
   └─ Trupp "CQB 1"
      └─ Slot Soldat ×4
```

**Schiff in Schiff** ist damit kein Sonderfall: Ein Knoten vom Typ Schiff darf Knoten vom Typ Schiff
oder Fahrzeug enthalten, wenn das Game-Pack es für diesen Schiffstyp erlaubt (Hangar- oder
Frachtkapazität). Das heutige Modell „Fahrzeug als Untereinheit" und `carrierUnitId` gehen darin auf.

### 4.4 Bedarf und Deckung — die eine Rechnung

Ein Bedarf nennt immer: **Knotentyp oder Slot-Art, Menge, und bei Knoten die Slots je Knoten.**

- „3 Jägerstaffeln zu je 2 Jägern" wird beim Speichern zu 3 Staffel-Knoten mit je 2 Schiff-Plätzen
  und daraus **6 Pilot-Slots**.
- „2 Tanks, 4 Heiler, 14 Schaden" wird zu 20 Slots mit Rollenvorgabe.

Der Bedarf erzeugt die leeren Knoten und Slots sofort. Danach gibt es nur noch diese Rechnung, an
genau einer Stelle im Backend:

```
soll      = Anzahl Slots, die zu diesem Bedarf gehören
besetzt   = davon Slots mit bestätigter Zuteilung
angefragt = davon Slots mit unbestätigter Zuteilung
offen     = soll − besetzt − angefragt
```

Die API liefert diese vier Zahlen pro Bedarf, pro Knoten und für das ganze Event. **Die Oberfläche
rechnet nicht selbst.**

**Schiff-Bedarf (vom User entschieden, 2026-12-12):** Ein Schiff erfüllt seinen Bedarf nur, wenn es
**mit einem Piloten besetzt** ist. Ein bestätigter Rumpf ohne Pilot zählt nicht. Im Slot-Modell
heißt das:

- Jeder Knotentyp nennt im Game-Pack seinen **Pflicht-Slot** (Schiff: Pilot; Fahrzeug: Fahrer).
- Ein Knoten gilt als **erfüllt**, wenn er bestätigt ist **und** sein Pflicht-Slot eine bestätigte
  Zuteilung hat.
- Der Bedarf „N Schiffe" zählt erfüllte Knoten. „3 Staffeln zu je 2 Jägern" ist erfüllt bei 6
  Jägern mit Pilot; 2 bestätigte Jäger, davon 1 mit Pilot, ergibt „1 von 6".
- Die übrigen Plätze eines Schiffs (Schütze, Ingenieur …) ändern die Erfüllung nicht. Sie
  erscheinen als zweite, getrennt beschriftete Zahl („Besatzung 3 von 7").
- Ein Schiff, das bestätigt ist, aber keinen Piloten hat, wird in der Aufstellung sichtbar als
  „Pilot fehlt" markiert, damit es nicht wie ein leerer Bedarf aussieht.

### 4.5 Anmeldung und ihr Status

| Status | Bedeutung | Wer setzt ihn |
|---|---|---|
| `angemeldet` | Spieler hat zugesagt, Entscheidung steht aus. | Spieler |
| `vorläufig` | Spieler ist unsicher („vielleicht"). | Spieler |
| `bestätigt` | Organisator hat angenommen. | Organisator |
| `ersatz` | Angenommen, aber ohne festen Platz (Ersatzbank). | Organisator |
| `abgelehnt` | Organisator hat abgelehnt, mit optionalem Grund. | Organisator |
| `abgemeldet` | Spieler hat zurückgezogen. | Spieler |

Zusatzangaben an der Anmeldung: Profil-Eintrag (Charakter oder Schiff), Wunsch (bestimmter Slot,
Rolle, „teilt mich ein"), Notiz, Verspätung. Eine Person hat pro Event genau **eine** Anmeldung; die
kann mehrere Angebote tragen (z. B. zwei Schiffe, Haupt- und Zweitcharakter).

Statuswechsel lösen Benachrichtigungen aus (Abschnitt 9). Eine Ablehnung oder Abmeldung gibt den
Slot frei.

### 4.6 Event-Status

`Entwurf → Offen → Geschlossen → Läuft → Beendet`, dazu `Abgesagt`. „Geschlossen" heißt: keine neuen
Anmeldungen, Organisatoren können weiter umstellen. Das ersetzt die heutigen sechs Stufen.

## 5. Game-Packs

Ein Game-Pack ist ein typisiertes, versioniertes Modul (Vorschlag: `packages/game-packs/<spiel>/`),
das der Kern lädt. Es enthält **Daten und reine Funktionen**, keinen Datenbankzugriff.

| Baustein | Inhalt |
|---|---|
| `id`, `name`, `terms` | Kennung und Wörterbuch (de/en): wie heißen Event, Knoten, Slot in diesem Spiel. |
| `nodeTypes` | Erlaubte Knotentypen, welche ineinander stecken dürfen, Standardgrößen. |
| `slotKinds` | Slot-Arten mit Rolle und Symbol. |
| `profileSchema` | Zod-Schema des Profil-Eintrags (Charakter oder Schiff). |
| `catalog` | Stammdaten und ihre Quelle (Schiffe, Klassen, Spezialisierungen). |
| `needPresets` | Fertige Bedarfe und Aufstellungen. |
| `signupForm` | Welche Felder die Anmeldung für dieses Spiel abfragt. |
| `checks(lineup)` | Reine Funktion, liefert Hinweise („kein Heiler in Gruppe 2"). Niemals Sperren. |
| `fits(profil, slot)` | Reine Funktion: passt dieser Charakter oder dieses Schiff auf diesen Slot? Ergebnis ist ein Hinweis. |

Jedes Event speichert `gameId` und die Pack-Version. Ein Event wechselt sein Spiel nie.

### 5.1 Star Citizen

| Thema | Inhalt |
|---|---|
| Knotentypen | Verband, Staffel, Schiff, Fahrzeug, Trupp. |
| Schachtelung | Verband enthält alles. Staffel enthält Schiffe. Schiff enthält Schiffe und Fahrzeuge, wenn der Typ Hangar- oder Frachtraum hat. Trupp kann einem Schiff zugeordnet sein (Transport). |
| Slot-Arten | Pilot, Copilot, Schütze, Ingenieur, Sanitäter, Soldat, Fahrer, Passagier. |
| Slots eines Schiffs | Entstehen aus den Crew-Daten des Schiffskatalogs (wie heute `specForShip`). Der Schiffsbesitzer kann Plätze umbenennen und abschalten. |
| Profil-Eintrag | Eigene Schiffe (heutiger Hangar inkl. JSON-Import). |
| Katalog | Bestehender Schiffskatalog mit wöchentlichem Abgleich. |
| Bedarfs-Vorlagen | „N Schiffe vom Typ X", „N Staffeln zu je M Jägern", „N Trupps zu je M Soldaten". |
| Anmeldung | Schiff anbieten (mit Plätzen) **oder** Platz wünschen **oder** einteilen lassen. |
| Hinweise | Träger ohne Pilot, Staffel unter- oder überbesetzt, Schiffstyp passt nicht zum Bedarf, Person doppelt eingeteilt. |

Besonderheit: In Star Citizen **bringen Spieler die Knoten mit**. Wer ein Schiff anbietet, liefert
einen Knoten samt Slots. Der Organisator bestätigt den Rumpf und hängt ihn an einen Bedarf.

### 5.2 World of Warcraft

| Thema | Inhalt |
|---|---|
| Knotentypen | Raid, Gruppe (5 Plätze), Ersatzbank. |
| Slot-Arten | Tank, Heiler, Nahkampf-Schaden, Fernkampf-Schaden. |
| Profil-Eintrag | Charakter: Name, Realm, Klasse, Haupt- und Zweitspezialisierung, Gegenstandsstufe (optional). Mehrere Charaktere pro Person. |
| Katalog | Klassen, Spezialisierungen und deren Rolle. Statische Daten im Pack; Umfang hängt an E2. |
| Bedarfs-Vorlagen | Raidgrößen mit Rollenverteilung (z. B. 20 Plätze: 2 Tanks, 4 Heiler, 14 Schaden), Fünfergruppe (1/1/3). Genaue Liste hängt an E2. |
| Anmeldung | Charakter wählen, Rolle für diesen Abend wählen, Status (fest, vorläufig, verspätet). |
| Hinweise | Rollenverteilung nicht erfüllt, fehlende Klasse oder Fähigkeit im Raid, Charakter doppelt, Gegenstandsstufe unter Mindestwert des Events. |

Besonderheit: In WoW **legt der Organisator die Knoten fest**, Spieler bringen nur sich selbst mit.
Es gibt keinen Rumpf, der bestätigt werden muss. Der Kern muss beide Fälle tragen, ohne dass eine
der beiden Oberflächen den anderen Fall zeigt.

**Vor dem Bau des WoW-Packs die Spielregeln aktuell recherchieren** (Raidgrößen, Klassenliste,
Spezialisierungen je Spielversion). Nicht aus dem Gedächtnis füllen.

## 6. Bedienkonzept

### 6.1 Drei Orte, mehr nicht

| Ort | Für wen | Inhalt |
|---|---|---|
| **Events** | alle | Liste und Kalender, gefiltert nach Spiel und Server. Ein Knopf „Event planen". |
| **Event-Seite** | alle | Eine Seite pro Event. Oben Eckdaten und der eigene Status, darunter die Aufstellung. |
| **Planungsansicht** | Organisatoren | Dieselbe Event-Seite mit eingeschalteten Werkzeugen, kein eigener Bereich. |

Server-Einstellungen, Profil und Hilfe bleiben, liegen aber außerhalb des Hauptwegs.

### 6.2 Weg des Spielers (Ziel: drei Klicks)

1. Link aus Discord öffnen. Die Seite zeigt Was, Wann, Wo und **einen** Knopf „Anmelden".
2. Ein Formular, vom Game-Pack bestimmt. WoW: Charakter und Rolle. SC: Schiff anbieten, Platz
   wünschen oder einteilen lassen. Voreingestellt ist die letzte Wahl des Spielers.
3. Fertig. Ganz oben steht dauerhaft der eigene Stand in einem Satz: „Du bist angemeldet, die
   Bestätigung steht aus." / „Bestätigt: Schütze auf der Idris." / „Ersatzbank."

Ändern und Abmelden liegen an derselben Stelle. Nicht angemeldete Besucher sehen dieselbe Seite mit
„Mit Discord anmelden".

### 6.3 Weg des Organisators

**Planen** — ein kurzer Assistent mit drei Schritten statt sechs:

1. Spiel und Vorlage wählen (leer, eigene Vorlage, Pack-Vorlage).
2. Eckdaten: Titel, Zeit, Treffpunkt, Sichtbarkeit.
3. Bedarf: Vorlage anpassen. Jede Zeile zeigt sofort, wie viele Plätze sie erzeugt
   („3 Staffeln × 2 Jäger = 6 Plätze").

Briefing, Cover, Wiederholung, Discord-Verteilung sind danach auf der Event-Seite erreichbar und
kein Pflichtschritt.

**Bestätigen und Zuteilen** — die Planungsansicht hat drei Bereiche:

| Bereich | Inhalt |
|---|---|
| **Anmeldungen** | Alle Anmeldungen, gruppiert nach Status. Filter nach Rolle, Klasse, Schiffstyp. Pro Zeile: bestätigen, Ersatzbank, ablehnen. Mehrfachauswahl für Sammelaktionen. |
| **Aufstellung** | Der Baum aus Abschnitt 4.3. Leere Slots sind sichtbar und benannt. |
| **Deckung** | Die vier Zahlen aus Abschnitt 4.4 je Bedarf, dazu die Hinweise des Game-Packs. |

Zuteilen geht auf drei gleichwertigen Wegen: ziehen und ablegen, Person antippen und dann Slot
antippen (Handy), oder per Tastatur. Ein Vorschlagsknopf „automatisch verteilen" füllt freie Slots
nach `fits()` und zeigt das Ergebnis **vor** dem Speichern.

Auf schmalen Bildschirmen liegen die drei Bereiche als Reiter untereinander, mit demselben Inhalt.

### 6.4 Regeln für die Oberfläche

- Jede Zahl hat Einheit und Bezug im Klartext.
- Kein Bereich, der dasselbe zweimal anbietet. Ein Vorgang hat genau einen Ort.
- Jede Aktion meldet sofort Erfolg oder Fehler und lässt sich, wo möglich, rückgängig machen.
- Leere Zustände sagen, was als Nächstes zu tun ist.
- Fachwörter kommen aus dem Wörterbuch des Game-Packs. Die Oberfläche eines WoW-Events enthält kein
  Star-Citizen-Wort und umgekehrt.

## 7. Gestaltung (GUI)

Ziel: ruhig, lesbar, schnell. Der heutige Stil (durchgehend Monospace-Versalien, dichte dunkle
Karten, viele Akzentfarben) wird nicht übernommen.

**Designstudie:** [design/fleetplanner-2-0-designstudie.html](design/fleetplanner-2-0-designstudie.html)
— im Browser öffnen. Eine Richtung als Vorschlag, mit Umschalter für Spiel (Star Citizen, WoW) und
Modus (hell, dunkel). Sie zeigt Farben, Schrift, die Bausteine Platz, Belegungsleiste, Statusmarke
und Hinweis sowie zwei Bildschirme: die Event-Seite am Handy und die Planungsansicht. Kernidee ist
die **Belegungsleiste**: ein Feld je Platz statt Prozentring, daneben immer „x von y". Alle Daten
darin sind erfunden. Die Studie ist **nicht vom User abgenommen**; in Phase 5 dient sie als eine
der zwei bis drei Richtungen, zwischen denen der User wählt.

- **Design-System zuerst.** Farben, Abstände, Schriftgrößen, Radien als Tokens in einer Datei. Eine
  kleine Komponentenbibliothek (Knopf, Feld, Karte, Liste, Reiter, Dialog, Status-Marke, Slot,
  Personen-Chip). **Keine Inline-Styles** in Seiten.
- **Schrift.** Eine gut lesbare Textschrift für alles; Monospace nur für Zahlen in Tabellen.
  Versalien nur für sehr kurze Marken.
- **Farbe trägt Bedeutung, nie allein.** Status hat Farbe **und** Symbol **und** Wort. Kontrast
  nach WCAG 2.2 AA. Hell- und Dunkelmodus.
- **Spiel-Akzent.** Jedes Game-Pack liefert eine Akzentfarbe und Symbole; Aufbau und Bedienung
  bleiben gleich.
- **Dateigröße.** Keine Seite und keine Komponente über etwa 300 Zeilen. Was größer wird, wird
  zerlegt.
- **Barrierefreiheit.** Vollständig per Tastatur bedienbar, sichtbarer Fokus, Screenreader-Namen,
  Live-Region für Statusmeldungen. Ziehen und Ablegen hat immer eine Alternative.
- Für die Ausarbeitung des visuellen Entwurfs den Skill `frontend-design` verwenden und dem User
  zwei bis drei Richtungen zur Wahl vorlegen, bevor Seiten gebaut werden.

## 8. Technischer Rahmen

Empfehlung: **Kern und Oberfläche neu, Fundament behalten.** Das Fundament ist erprobt und nicht die
Ursache der Probleme.

| Bleibt | Wird neu |
|---|---|
| Fastify, Prisma, Postgres, React + Vite, Docker-Build, Caddy/nginx-Kette | Datenmodell für Event, Knoten, Slot, Bedarf, Anmeldung, Zuteilung |
| Discord-Login, Sessions, Guilds, Mitgliedschaften, Partnerschaften | API unter `/api/v2`, eigener Contract-Abschnitt |
| Bot (REST-only), Scheduled Events, DMs, Interest-Abgleich | Gesamte Event-Oberfläche und das Design-System |
| Mission-Cover, Polls, Wiederholungen, Audit-Log, Teststack mit Discord-Simulator | Game-Pack-Paket |

Entfällt nach der Umstellung: `CompositionGroup`, `CompositionRequirement`, `FleetUnit`,
`SeatAssignment`, `CqbSignup`, `CrewAssignmentRequest`, `OpPrimaryUnit`, das SSR in
`apps/fleetplanner/src/web/` und die heutigen Seiten `OpDetailPage`, `OperatorPanel`,
`OperatorConsole`, `WizardPage`.

Vorgaben:

- Contracts zuerst (`packages/fleetplanner-contracts`), dann Presenter, Route, OpenAPI.
- Die Deckungsrechnung aus Abschnitt 4.4 ist **eine** reine Funktion mit eigener Testdatei. Sie wird
  testgetrieben gebaut, mit dem Staffel-Beispiel als erstem Test.
- Game-Pack-Funktionen (`checks`, `fits`) sind rein und ohne Datenbank testbar.
- Alle Eingaben mit Zod an der Grenze. IDs als String. Rechte serverseitig.
- Zuteilungen brauchen eine Datenbank-Sperre gegen Doppelbelegung (ein Slot, eine bestätigte
  Person; eindeutiger Index).
- v1 und v2 laufen während der Umstellung nebeneinander (siehe E4).

## 9. Discord

Unverändert im Ansatz: ein Bot, REST-only, keine neuen Permissions.

- Event öffnen erzeugt das Discord-Event (mit Cover, mit Wiederholung).
- „Interessiert" in Discord wird zu einer Anmeldung im Status `vorläufig` — nicht mehr zu einer
  eigenen Liste.
- DM bei: bestätigt, abgelehnt, Ersatzbank, umgesetzt, Event geändert oder abgesagt, Erinnerung.
- Ankündigung im Kanal mit Deckungsstand und Link.
- Offen (E7): Anmelden direkt per Discord-Button. Technisch möglich über die vorhandenen signierten
  Interactions; für WoW (Rolle wählen) naheliegend, für SC (Schiff anbieten) nur eingeschränkt.

## 10. Umsetzung in Phasen

Jede Phase endet mit grünem Teststack und einer Abnahme durch den User. Vor jeder Phase:
Mergelog-Eintrag. Nach jeder Phase: beide Changelogs.

| Phase | Inhalt | Fertig, wenn |
|---|---|---|
| **0 Entscheidungen** | E1–E8 klären, dieses Dokument anpassen. | Alle acht Punkte beantwortet und hier eingetragen. |
| **1 Kern** | Schema, Deckungsrechnung, Statusmaschine der Anmeldung, Rechteprüfung für die fünf Rollen aus Abschnitt 4.2. | Unit- und DB-Tests grün; das Staffel-Beispiel (3 Staffeln × 2, zwei Jäger mit Pilot) liefert soll 6, besetzt 2, offen 4; ein bestätigter Jäger ohne Pilot zählt nicht als besetzt. |
| **2 Game-Pack-Schnittstelle + SC-Pack** | Paket, Typen, Star-Citizen-Pack inkl. Schiff-in-Schiff. | Ein Träger mit Jäger an Bord und Fahrzeug an Bord lässt sich als Baum anlegen und besetzen. |
| **3 WoW-Pack** | Nach Recherche: Klassen, Rollen, Vorlagen, Hinweise. | Ein 20er-Raid lässt sich anlegen; fehlende Heiler erzeugen einen Hinweis. |
| **4 API v2** | Contracts, Routen, OpenAPI, Presenter. | Der komplette Ablauf planen → anmelden → bestätigen läuft über die API in den DB-Tests, für beide Spiele. |
| **5 Design-System** | Tokens, Komponenten, zwei bis drei Richtungen zur Wahl. | User hat eine Richtung gewählt; Komponenten stehen mit Tests. |
| **6 Oberfläche** | Events, Event-Seite, Planungsansicht, Assistent. | E2E: ein Spieler meldet sich am Handy-Viewport an, ein Organisator bestätigt und teilt zu, für beide Spiele. |
| **7 Discord** | Events, DMs, Interest → Anmeldung, Ankündigung. | E2E gegen den Discord-Simulator grün. |
| **8 Migration** | Bestehende Star-Citizen-Ops in das neue Modell überführen. | Probelauf auf einer Kopie der Prod-Datenbank; Zählungen vorher und nachher stimmen überein. |
| **9 Umschaltung** | v2 wird Standard, v1 schreibgeschützt, danach Löschen des Altcodes. | Eigene Freigabe durch den User; Deploy nur auf Anweisung. |

Phase 8 und 9 berühren Produktionsdaten. Vor der Migration ein Datenbank-Backup, und die Migration
erst nach ausdrücklicher Freigabe starten.

## 11. Offene Entscheidungen (blockieren Phase 1)

| # | Frage | Empfehlung |
|---|---|---|
| **E1** | Produktname. „Fleetplanner" passt nicht zu WoW. | Neutraler Name für das Produkt, „Fleetplanner" bleibt der Name der Star-Citizen-Ansicht. |
| **E2** | Welches WoW? Retail, Classic oder beide. Bestimmt Klassen, Raidgrößen, Vorlagen. | Mit einer Version starten; das Pack ist versioniert, die zweite kommt als eigenes Pack. |
| **E3** | Rollen stehen fest (Abschnitt 4.2). **Entschieden 2026-12-12:** Eventadmin und Eventhelferadmin gelten für genau einen Discord-Server und dort für alle Events; es gibt keine Zuordnung pro Event. Offen: (a) Stimmt die Rechte-Tabelle, vor allem die Grenze zwischen Eventadmin und Eventhelferadmin? (c) Darf ein Teilnehmer eigene Events anlegen (FR-P2 Light)? | (a) wie Tabelle. (c) Nein in 2.0. |
| **E4** | Neu im selben Repo neben v1, oder neues Repo? | Selbes Repo, neue Workspaces und `/api/v2`; Deploy-Kette und Login bleiben. |
| **E5** | Wann gilt ein Schiff-Bedarf als erfüllt? | **Entschieden 2026-12-12:** nur mit besetztem Pilotensitz (Abschnitt 4.4). Annahme dabei: „besetzt" heißt bestätigte Zuteilung, eine bloße Anfrage zählt nicht. |
| **E6** | WoW-Charaktere: von Hand eintragen oder über die Battle.net-Schnittstelle laden? | Von Hand. Die Schnittstelle bringt einen zweiten OAuth-Anbieter; das widerspricht der Entscheidung „nur Discord-Login" vom 2026-09-14 nicht zwingend, ist aber eine eigene Entscheidung. |
| **E7** | Anmelden direkt per Discord-Button? | Für WoW ja (Rolle wählen), für SC nur „einteilen lassen"; alles Weitere auf der Web-Seite. |
| **E8** | Ein Discord-Server für mehrere Spiele? | Ja. Der Server schaltet Spiele frei; Events tragen das Spiel. |

## 12. Nicht Teil von 2.0

- Voice. Bleibt bei Subraum; die Anbindung per Deep-Link wird übernommen, nicht erweitert.
- Loot-, DKP- oder Punkteverwaltung für WoW.
- Automatischer Abgleich mit Spielservern (Anwesenheit, Logs).
- Weitere Spiele. Die Schnittstelle ist dafür gebaut, der Umfang von 2.0 sind zwei Packs.
- Die in `ROADMAP.md` abgelehnten Themen bleiben abgelehnt.

## 13. Arbeitsregeln für Claude Code in diesem Vorhaben

- Root-`CLAUDE.md` gilt vollständig: Mergelog zuerst, beide Changelogs, Docs nur in `docs/`, kein
  lokales pnpm, Prod nur über den Proxmox-Weg, Deploy nur auf Anweisung.
- Dieses Dokument ist ein Plan. Vor jeder Phase gegen den Code prüfen; Pläne veralten.
- Pro Phase ein eigener Branch oder Worktree, kleine Commits, Tests zuerst für Kernlogik.
- Weicht die Umsetzung vom Konzept ab, zuerst dieses Dokument ändern, dann den Code.
- Bei Unklarheit in Fachfragen (was braucht ein Raid, wie wird ein Träger beladen) den User fragen
  statt raten.

## 14. Umsetzungsstand der Testinstanz (2026-12-12)

Auf Anweisung des Users als **zweite Instanz** unter `suite.raumdock.org/fp2-test` gebaut, ohne den
bestehenden Fleetplanner anzufassen. Code in [`fp2/`](../fp2/), eigenes npm-Projekt, eigene Datenbank.

| Aus dem Konzept | Stand |
|---|---|
| Kern: Event, Knoten, Slot, Bedarf, Anmeldung, Zuteilung | gebaut |
| Eine Deckungsrechnung, „x von y", Schiff zählt nur mit Pilot | gebaut, 19 Unit-Tests |
| Rollen: Plattformadmin, Eventadmin, Eventhelferadmin, Teilnehmer, Gast | gebaut, serverseitig geprüft |
| Game-Pack Star Citizen inkl. Schiff in Schiff, Staffeln, Trupps | gebaut |
| Game-Pack World of Warcraft | **herausgenommen 2026-12-13** — wird gesondert gebaut. Der Kern bleibt spielneutral; ein Pack hängt sich über `fp2/src/server/packs/index.ts` ein. |
| Planen (Vorlage, Eckdaten, Bedarf), Anmelden, Bestätigen, Ersatzbank, Ablehnen, Zuteilen | gebaut |
| Zuteilen per Ziehen, per Antippen und Vorschlag „Freie Plätze verteilen" | gebaut |
| Design nach **RDOC-Markenhandbuch v2.3** (`RDOC-Brandkit/brandkit/rdoc/BrandGuide.md`): Tokens, Michroma + IBM Plex, Lockup, Copper nur für die eine Hauptaktion, Patina für Struktur, kein Schatten/Verlauf; hell/dunkel, Handy | gebaut 2026-12-13. Die Designstudie in `docs/design/` ist damit überholt. |
| Einfache Wege: Anmelden mit einem Klick, Anlegen öffnet die Anmeldung gleich, „Alle bestätigen" | gebaut 2026-12-13 |
| Audit-Log pro Event | gebaut |
| Discord-Login, Server aktivieren, Rollen aus Discord-Rollen | gebaut, **gegen echtes Discord noch nicht getestet** |
| Discord-Events, DMs, „Interessiert" → Anmeldung, Ankündigungen | offen |
| Bedarf eines Events als Vorlage des Servers speichern und beim Planen wählen | gebaut |
| Organisator trägt ein Mitglied ein, das sich nicht selbst angemeldet hat (sofort bestätigt, mit Vermerk wer eingetragen hat) | gebaut; zur Auswahl steht nur, wer sich schon einmal angemeldet hat |
| Mission-Cover, Umfragen, Wiederholungen, Partnerschaften | offen |
| Migration alter Operationen, Umschaltung | offen |
| Mehrsprachigkeit | offen, nur Deutsch |

Abweichungen vom Konzept, bewusst:

- **Eigenes Verzeichnis `fp2/` mit npm** statt Workspace unter `apps/`. Ein neues pnpm-Workspace
  hätte `pnpm-lock.yaml` verändert, von dem die Builds des alten Systems abhängen.
- **WoW-Rollen sind drei** (Tank, Heiler, Schaden). Nah- und Fernkampf stehen an der
  Spezialisierung, nicht am Platz.
- **`prisma db push` statt Migrationen.** Für eine Testinstanz ohne Daten von Wert; vor echtem
  Betrieb auf Migrationen umstellen.
- **Kein eigener Schiffsabgleich.** Der Schiffskatalog ist eine handgeschriebene Liste mit
  Näherungswerten, damit die Instanz nicht von der Datenbank des alten Systems abhängt.
- **Annahmen** für die offenen Entscheidungen: Rechte-Tabelle wie in 4.2 vorgeschlagen (E3),
  ein WoW-Pack mit Retail-Klassen aus dem Gedächtnis (E2), Charaktere von Hand (E6), Anmelden nur im
  Web (E7), ein Server kann beide Spiele (E8). Alles in den Packs bzw. `auth.ts` änderbar.

Geprüft: Unit-Tests im Image, `fp2/scripts/smoke.mjs` (58 Prüfungen inklusive
Rechte und CSRF) gegen die lokale Instanz, dazu ein Durchlauf der Oberfläche in einem echten Browser
(Desktop und Handy-Breite) ohne Konsolenfehler.
