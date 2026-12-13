# RDOC Suite Merge Log

## Completed - 2026-12-13 (2): fp2 — nur Star Citizen, RDOC-Designguide, einfachere Wege

Commit `dccd680`, am selben Tag ueber Proxmox-Host → LXC 103 ausgerollt (`up -d --build fp2`).

Lokal in Docker geprueft: Build gruen, 16 Unit-Tests (3 WoW-Tests entfallen), Smoke 58/58 (WoW-
Abschnitt raus, neu: anlegen-und-oeffnen, alle bestaetigen, Spiel ohne Pack abgelehnt), Browserlauf
Ersteller + zwei Teilnehmer (Desktop, 390px, hell und dunkel) ohne Konsolenfehler; alle vier
Schriftschnitte geladen; auf der Event-Seite der Leitung genau ein Copper-Element.

Auftrag des Users: „nimm den WoW Part mal raus, das bauen wir gesondert". Entfernt wird das Game-Pack
`wow` (Datei, Registrierung, Tests, Smoke-Abschnitt, Farbtokens, Default `Guild.games`). Der
spielneutrale Kern bleibt, wie er ist — ein spaeteres Pack haengt sich wieder ueber
`packs/index.ts` ein. Auswahlfelder fuer das Spiel verschwinden, solange es nur eines gibt.
Auf Prod liegt ein WoW-Testevent: es wird **nicht** geloescht, nur nicht mehr angezeigt.

Nachtrag im selben Schritt (User, waehrend der Arbeit): „Es geht nur um Star Citizen — fuer den
Benutzer so einfach wie moeglich, fuer den Ersteller so einfach wie moeglich. Das Design muss dem
RDOC Designguide folgen."
- **Designguide:** `RDOC-Brandkit/brandkit/rdoc/BrandGuide.md` v2.3. Tokens (Space, Graphite, Steel,
  Off White, Copper, Patina, funktionale Farben, heller Modus), Michroma + IBM Plex Sans/Mono als
  Dateien aus dem Brandkit kopiert, primaeres Lockup im Kopf mit „FLEETPLANNER" nur als Schrift
  (§14), Copper genau fuer die eine Hauptaktion pro Ansicht, Patina fuer Struktur, kein Schatten und
  kein Verlauf (§8), Fokusring 2px. Der Styling-Durchgang vom selben Tag (Schatten, Verlauf, eigenes
  Signet) verstiess dagegen und wird ersetzt. Attribution nach `BRANDING.md` im Seitenfuss.
- **Einfacher:** Anmelden mit einem Klick („Dabei, teilt mich ein"), Anmeldeformular mit drei
  Wahlkarten statt Formularfeldern, Event anlegen oeffnet die Anmeldung gleich mit (Entwurf bleibt
  als Zweitweg), „Alle bestaetigen" fuer wartende Anmeldungen, gefuellte Vorlage als Vorgabe.

## Completed - 2026-12-13: fp2 — Layout nutzt die Breite, Gestaltung ausgebaut

Commit `4619f6f`, am selben Tag ueber Proxmox-Host → LXC 103 ausgerollt (`up -d --build fp2`).

Lokal in Docker geprueft: Build gruen, Smoke 62/62, Browserlaeufe bei 1920, 1366 (dunkel) und 390px
ohne Konsolenfehler, Screenshots gesichtet. Nebenbei: Raid mit einer Wurzel verteilt seine Gruppen
auf Spalten (`.kinder`), Event-Kopf im dunklen Design als getoente Flaeche statt Vollton.

Rueckmeldung des Users nach dem ersten echten Login: gefaellt, aber Layout zu schmal, Platz nicht
genutzt, Styling fehlt noch. Nur `fp2/src/web` (CSS + wenig Markup), keine API- oder Schema-Aenderung.

- Seitenbreite von 1280px auf bis zu 1840px; Event-Seite mit festen Seitenspalten (Anmeldungen,
  Deckung, beide mitlaufend) und mehrspaltiger Aufstellung; Eventliste als Kartenraster; Planen in
  zwei Spalten.
- Gestaltung: dunkle Kopfleiste mit Signet, Event-Kopf mit grosser Belegungszahl, Karten mit Tiefe,
  Status als Plaketten, Hover-/Fokus-Zustaende, Datumsblock in der Eventliste.

## Completed - 2026-12-12 (5): fp2 — Organisator traegt Personen ein, Vorlagen speichern

Commit `112d9af`. Deploy am selben Tag ueber Proxmox-Host → LXC 103: `git pull` (`25939c1`),
`up -d --build fp2`; `db push` meldet Schema synchron, `/fp2-test/healthz` 200, neue Route ohne
Login 401, `/fleetplanner/api/v1/health` 200 (alt, unveraendert). Caddy nicht angefasst.

Lokal in Docker geprueft: Image-Build (tsc Server + Web) gruen, 19 Unit-Tests, `fp2/scripts/smoke.mjs`
mit 62 Pruefungen (15 neu: Rechte, doppelt eintragen, Nicht-Mitglied, Vorlage speichern/
ueberschreiben/nutzen/loeschen), Browserlauf der neuen Oberflaeche ohne Konsolenfehler.

Auftrag des Users: „weiter" an der Testinstanz. Zwei offene Punkte aus Abschnitt 14 des Konzepts,
die sich ohne echtes Discord pruefen lassen. Nur `fp2/` und Doku; der alte Fleetplanner bleibt
unberuehrt.

- **Person eintragen:** Eventadmin/Eventhelferadmin meldet ein Mitglied des Servers an, das sich
  nicht selbst angemeldet hat (`GET /api/events/:id/members`, `POST /api/events/:id/signups`).
  Die Anmeldung ist sofort bestaetigt und traegt, wer sie eingetragen hat (`Signup.addedByName`).
- **Vorlagen speichern:** der Bedarf eines Events wird als Vorlage des Servers gespeichert und beim
  Planen neben den mitgelieferten Vorlagen angeboten (neues Modell `Template`).
- Schema-Aenderung additiv (eine nullable Spalte, eine neue Tabelle) → `prisma db push` beim Start.

## Completed - 2026-12-12 (4): Deploy `1ad4ab4` — Fleetplanner 2.0 Testinstanz live unter `/fp2-test`

Vom User freigegeben („allow all … just do it"). Ueber Proxmox-Host → LXC 103: `git pull`,
`FP2_DB_PASSWORD` in die Server-`.env` ergaenzt (zufaellig erzeugt, nicht ausgegeben),
`up -d --build fp2` (startet auch `fp2-db`). Die neue Caddy-Datei vorab in einem Wegwerf-Container
validiert („Valid configuration"), dann `restart caddy-rdoc` — wenige Sekunden Unterbrechung fuer
alle Hosts dieses Caddy, sonst wurde kein bestehender Dienst angefasst.

Nachkontrolle von aussen: `/fleetplanner/` 200 und `/fleetplanner/api/v1/health` 200 (alt,
unveraendert); `/fp2-test` 302 → `/fp2-test/`; `/fp2-test/` 200 mit Assets unter `/fp2-test/assets/`;
`/fp2-test/api/session` 200 (`discordLogin: true`, `devLogin: false`); `/fp2-test/auth/dev` 404;
`/fp2-test/auth/discord/start` 302 zu Discord mit Redirect-URI
`https://suite.raumdock.org/fp2-test/auth/discord/callback`. Keine Fehler im fp2-Log.

**Offen fuer den User:** diese Redirect-URI im Discord Developer Portal bei der App
RDOC-Fleetplanner eintragen — ohne sie lehnt Discord den Login ab. Danach unter „Server" den
eigenen Discord aktivieren. Der Login gegen echtes Discord ist bis dahin ungetestet.

## Completed - 2026-12-12 (3): Fleetplanner 2.0 als zweite Instanz unter `/fp2-test`

Commit `7ae186c` (enthaelt auch die Schritte (1) Konzept und (2) Designstudie). Lokal in Docker
geprueft: 19 Unit-Tests, `fp2/scripts/smoke.mjs` mit 47 Pruefungen, Browserlauf Desktop + Handy.

Auftrag des Users: das System aus `docs/FR-P1-fleetplanner-2-0.md` bauen — als **weitere** Instanz
unter `suite.raumdock.org/fp2-test`, ohne den bestehenden Fleetplanner anzufassen.

**Was geaendert wird.**
- Neues Workspace `apps/fp2` (`@rdoc-suite/fp2`): ein Fastify-Dienst mit eigenem Prisma-Schema,
  eigener Postgres-DB (`fp2-db`) und eingebauter React-SPA. Kein Import aus `apps/fleetplanner`,
  kein Zugriff auf dessen Datenbank.
- Additiv in geteilter Infra: neuer Service-Block in `docker-compose.prod.yml` (`fp2`, `fp2-db`),
  neuer `handle_path /fp2-test*` in `deploy/caddy-rdoc/Caddyfile`, neue Env-Variablen `FP2_*`.
  Bestehende Bloecke bleiben unveraendert.
- Doku: Konzept-Doc bekommt den Umsetzungsstand, `CLAUDE.md` die neue Workspace-Zeile, beide
  Changelogs.

**Annahmen fuer die offenen Entscheidungen** (Empfehlungen aus Abschnitt 11, vom User noch nicht
einzeln bestaetigt): Rechte-Tabelle wie vorgeschlagen; WoW als ein Pack (Retail-Klassen, aus dem
Gedaechtnis, nicht gegen den aktuellen Patch geprueft); Charaktere von Hand; Anmelden nur im Web;
ein Server kann beide Spiele. Entschieden sind: Rollen gelten pro Discord, Schiff zaehlt nur mit
Pilot.

**Nicht Teil dieses Schritts:** Migration alter Operationen, Discord-Events/DMs, Mission-Cover,
Wiederholungen, Partnerschaften. Deploy erst nach ausdruecklicher Freigabe.

## Completed - 2026-12-12 (2): Optische Designstudie zum Konzept „Fleetplanner 2.0"

Auftrag des Users: dem Konzept eine optische Designstudie hinzufuegen (verstanden als
„Designstudie", nicht als Feature „Designstudio").

**Was geaendert wird.** Nur Doku: eine eigenstaendige HTML-Datei
`docs/design/fleetplanner-2-0-designstudie.html` (Tokens, Bausteine, Beispielbildschirme fuer Star
Citizen und WoW, hell/dunkel, alles mit erfundenen Beispieldaten) und ein Verweis darauf in
Abschnitt 7 von `docs/FR-P1-fleetplanner-2-0.md`. Kein Code in `apps/`, kein Build, kein Deploy.

**Warum.** Abschnitt 7 beschreibt die Gestaltung nur in Worten. Die Studie macht den Vorschlag
sichtbar, damit der User die Richtung beurteilen kann, bevor Phase 5 (Design-System) startet. Sie
ist ein Vorschlag, keine Festlegung.

## Completed - 2026-12-12: Konzept „Fleetplanner 2.0" (Raidplaner, mehrere Spiele) als FR-Doc

Auftrag des Users: ein Konzept fuer Claude Code schreiben, um das System von Grund auf neu zu
designen — Raidplaner-Prinzip (planen, anmelden, bestaetigen), getrennt nach Spiel (Star Citizen,
World of Warcraft), Schiff/Besatzung, Schiff-in-Schiff fuer Traeger, Klassen, Ersteller-Kreis mit
Bearbeiten/Bestaetigen/Ablehnen/Zuordnen.

**Was geaendert wird.** Nur Doku: neues `docs/FR-P1-fleetplanner-2-0.md`, Eintrag in der
Planungstabelle in `CLAUDE.md`, Zeile in `CHANGELOG.md`. Kein Code, kein Schema, kein Deploy.

**Warum.** Die Fehlersuche vom 2026-12-11 (Anzeige „2 Jaeger 100 %" bei Bedarf 3 Staffeln) hat
gezeigt, dass Bedarf, Deckung und Besetzung in verschiedenen Einheiten und aus verschiedenen Tabellen
gerechnet werden. Das Konzept legt ein einheitliches Modell (alles ist ein Slot) fest, bevor weiter
geflickt wird. Die Prio P1 ist ein Vorschlag, der User hat keine genannt.

## Completed - 2026-09-14: Deploy `3916c94` — Discord-only Login, Gast-Anmeldeknopf

`git pull` + `up -d --build fleetplanner fleetplanner-web` auf LXC 103. Beide Images bauten gruen —
das war der erste Typecheck dieser Aenderung (lokal lief kein Docker). Nachkontrolle live:
`/ops/<id>` 200; `/auth/discord/start?returnTo=…` 302 zu Discord; `/auth/github/start` 302 mit
„Provider not configured"; `/auth/discord/link/start` 404; das ausgelieferte SPA-Bundle enthaelt
`op-guest-login-btn`. Keine Fehler im Backend-Log. Die Unit-Tests sind weiterhin nicht gelaufen.
Offen fuer den User: Klick-Abnahme im Browser (Banner als Gast, Rueckkehr nach Login) und die
Redirect-URI `…/auth/discord/link/callback` im Discord-Portal loeschen.

## Completed - 2026-09-14 (2): „Jetzt mit Discord anmelden" auf der Operationsseite

Auftrag des Users: Wer als Gast (nicht eingeloggt) eine Operation oeffnet, z.B.
`/fleetplanner/ops/<id>`, muss einen auffaelligen Knopf „Jetzt mit Discord anmelden" sehen — und
**nur** dann. Heute sieht ein Gast die Seite ohne jeden Hinweis, wie er sich anmeldet.

**Umsetzung.** Banner in `OpDetailPage.tsx` ueber dem Hero, gerendert nur wenn die Session geladen
ist und keinen User hat (waehrend des Ladens nicht, damit er bei Eingeloggten nicht aufblitzt). Der
Operator-Vorschau-Modus „Gast" zeigt ihn ebenfalls, weil er genau diese Sicht nachstellt.

**Rueckweg.** Heute landet jeder Login auf `/`. Ein Gast, der vom Event aus einloggt, muesste die
Operation danach neu suchen. Deshalb nimmt `/auth/discord/start` ein optionales `returnTo` an und
der Callback leitet dorthin zurueck. `returnTo` wird serverseitig im OAuth-State gehalten (nicht im
Cookie) und nur als **relativer Pfad** akzeptiert (`/…`, kein `//`, kein `\`, keine Steuerzeichen) —
sonst ist das ein Open Redirect. Ungueltig → wie bisher `/`.

**Nicht lokal verifiziert:** Docker Desktop lief nicht, lokal gibt es kein TypeScript. Der
Prod-Image-Build (tsc Backend, tsc + vite SPA) ist der erste Typecheck; Unit-Tests
(`safeReturnTo`, Gast-/Eingeloggt-Banner) sind geschrieben, aber noch nicht gelaufen.

## Completed - 2026-09-14 (1): Anmeldung nur noch ueber Discord

Auftrag des Users: alle Anmeldemoeglichkeiten ausser Discord entfernen — kein GitHub, kein Google.

**Was rausfliegt.** GitHub- und Google-OAuth in `auth/providers.ts` (Authorize-URL, Token-Tausch,
`githubEnabled`/`googleEnabled`), die `GITHUB_*`/`GOOGLE_*`-Variablen im Env-Schema und in
`.env.example`, die zwei Buttons auf der SPA-Loginseite samt i18n-Keys (SPA und SSR-Dicts), die
Badges auf der Kontoseite. Dazu der **Discord-Verknuepfungsfluss** (`/auth/discord/link/*`,
`linkIdentity`, Button „Discord verknuepfen"): er existierte nur, damit GitHub-/Google-Konten
Discord nachtraeglich anhaengen koennen. Ohne diese Logins hat jedes Konto Discord ab der ersten
Anmeldung — der Button waere toter Code.

**Was bleibt.** `UserIdentity.provider` bleibt ein String, keine Migration. Bestehende GitHub-/
Google-Identitaeten in der Datenbank bleiben liegen; ein Konto, das *nur* so eine Identitaet hat,
kann sich nicht mehr anmelden. `/auth/start` und `/auth/callback` (Alt-Redirects auf Discord)
bleiben.

Doku nachziehen: `ARCHITEKTUR.md`, `privacy.md`, Routen-Inventar, README, SSR-Datenschutztexte,
beide Changelogs.

## Completed - 2026-08-23 (27): `GET /changelog/unseen` verlangte einen CSRF-Token

Vom User in der Browserkonsole der Produktivinstanz gemeldet: ein Stacktrace ohne Meldung, dazu
`{"error":{"code":"forbidden","message":"Invalid CSRF token."}}` auf
`GET /fleetplanner/api/v1/changelog/unseen`. Die minifizierten Frames liessen sich im
ausgelieferten Bundle aufloesen — `dt` ist der `get()`-Helfer, `Jx` ist `getUnseenChangelog()`.

**Der Fehler.** Die Route lief durch `requireSessionJson`, und das verlangt einen
`x-csrf-token`-Header. Der `get()`-Helfer der SPA schickt keinen — ein Lesezugriff hat nichts zu
faelschen. Ergebnis: **jeder angemeldete Nutzer** bekam bei jedem Seitenaufruf 403 und einen
Fehler in der Konsole, das Changelog-Popup erschien nie. Ein anonymer Besucher bekam 401, was
plausibel aussieht — deshalb faellt es weder im Smoke noch beim Ausprobieren auf.

Es ist derselbe Fehler wie beim Vorlagen-Marktplatz, der weiter unten in derselben Datei einen
Kommentar dazu traegt. Zweimal dieselbe Form, also ist die Absicherung strukturell statt ein
dritter Einzelfall: [`__tests__/api/csrf-on-reads.test.ts`](../apps/fleetplanner/src/__tests__/api/csrf-on-reads.test.ts)
liest `routes/apiV1.ts` und lehnt **jede** GET-Route ab, die durch `requireSessionJson` geht.

**Zwei Sachen beim Testschreiben.** Die erste Fassung des Guards meldete zusaetzlich
`/guilds/:id/diagnostics` — ein Fehlalarm: der Helfer `requireSuperadmin` ist zwischen zwei Routen
deklariert und ruft `requireSessionJson` legitim auf, mein Slicer schrieb ihn der Route darueber zu.
Der Schnitt endet jetzt auch an Funktionsdeklarationen.

Und der Guard wurde gegengeprueft: Fehler wieder eingebaut → beide Tests rot, Fehler entfernt →
gruen. Ein Test, von dem man nicht weiss, ob er ausloest, ist keiner — dieselbe Lektion wie beim
Rollenmatrix-Spec, wo drei „bestandene" Tests nichts geprueft hatten.

Kein Redesign-Fehler: die Route ist aelter als diese Arbeit. Gefunden hat ihn erst der Blick in die
Konsole der laufenden Instanz.

**Der Fix hat sofort die E2E-Suite umgeworfen** — 20 von 139 rot, und zwar alles, was eine Operation
anlegt. Ursache war nicht der Fix, sondern seine Folge: `/changelog/unseen` antwortet wieder, also
erscheint das „Was ist neu?"-Popup — ein modaler Dialog ueber der ganzen Seite, der jeden Klick
abfaengt. Die Specs mussten das nie behandeln, weil das Popup seit Langem tot war.

Behoben in `e2e/helpers/auth.ts`: der Login quittiert das Changelog gleich mit. Kein Spec handelt
vom Popup, und ein Dialog, den niemand wegklickt, blockiert jeden anderen.

Nebenbei ein Eigentor: ich hatte zwei Playwright-Laeufe gleichzeitig gegen denselben Stack gestartet.
Deren `cleanup()` loeschen sich gegenseitig die Daten — der erste Lauf brauchte 21,9 Minuten statt
1,3 und meldete Unsinn. Ein Lauf pro Stack.

## Completed - 2026-08-23 (26): Serverpicker im Menue vorlaeufig ausgeblendet

Auf Ansage des Users, bis der Geltungsbereich morgen repariert wird.

**Der Befund dahinter.** Der Picker setzt den aktiven Server, aber nur vier Seiten lesen ihn:
Org-Flotte, Server-Einstellungen, Partnerschaften, Diagnose. Der **Wizard** und die **Vorlagen**
haben ein eigenes `useState` und starten auf `operatorGuilds[0]` — wer im Menue VERSE waehlt und
„Neue Operation" drueckt, steht im Wizard auf einem anderen Server. Ein Steuerelement, das die
Auswahl dort nicht durchreicht, wo sie am meisten kostet, ist schlimmer als keins: es sieht so aus,
als haette man gewaehlt.

**Was das Ausblenden kostet.** Server-Einstellungen, Partnerschaften und Diagnose haben je ein
eigenes Server-Select und verlieren nichts. **Org-Flotte hat keins** und bleibt auf dem gemerkten
Server; ueber `?guild=<id>` ist sie weiterhin erreichbar, weil `useGuildSelection` eine gueltige
URL-Guild uebernimmt.

**Wie es abgeschaltet ist.** Eine Konstante `SERVER_PICKER_ENABLED = false` in `Sidebar.tsx`, nicht
geloeschter Code. Der `serverContext` bleibt vollstaendig in Betrieb — die vier Seiten, die
`?guild=` und die Kanonisierung der URL funktionieren unveraendert. Morgen ist es ein Einzeiler
zurueck, zusammen mit dem eigentlichen Fix (Wizard und Vorlagen auf `useGuildSelection`).

Die zwei Unit-Tests, die den Picker bedienen, sind mit `it.skip` und einem Verweis auf diesen
Eintrag stillgelegt statt geloescht — sie sind die Abnahme fuer den Fix.

## Completed - 2026-08-23: Deploy `d17491e` — das UI/UX-Redesign ist live

`67ece2e..d17491e`, 13 Commits, auf LXC 103 unter `/opt/RDOC-Suite`. Gebaut und neu gestartet:
`fleetplanner` und `fleetplanner-web`.

Der komplette Redesign-Durchlauf: Phase 0 (Inventar und Sicherungsnetz), 1 (Gates — war bereits
behoben), 2 (OperationShell, Ansehen gegen Verwalten), 3 (Verwaltungs-IA), 4 (Workflow und visuelle
Hierarchie), 5 (Responsive und Accessibility), 6 (Verifikation).

Migrationen: **keine offenen** — 57 gefunden, nichts anzuwenden. Das war reine Oberflaechenarbeit,
kein Schema und kein `/api/v1`-Vertrag wurde angefasst.

Nachkontrolle nach dem Start:

- `docker compose ps`: `fleetplanner` und `fleetplanner-web` frisch hoch, DB healthy, alle uebrigen
  Dienste unberuehrt.
- `Server listening at http://127.0.0.1:3200`, keine Fehler im Startlog.
- `GET /fleetplanner/start` und `/fleetplanner/api/v1/health` → 200.
- Das ausgelieferte CSS traegt `--dim3: #8f98a1` und den `prefers-reduced-motion`-Block, der neue
  Build liegt also wirklich an.
- `scripts/prod-e2e-readonly.sh`: **ALL CHECKS PASSED** (28 Checks, GET-only).

Offen bleibt nur die Abnahme nach Paragraph 19 — die acht Fragen in
[`REDESIGN-ABNAHME.md`](REDESIGN-ABNAHME.md) Abschnitt 0. Die beantwortet der User an der
Produktivinstanz; kein Test nimmt sie ab.

## Completed - 2026-08-23 (25): Phase 6 fertig — und drei Sachen, die dabei aufgefallen sind

Damit ist an Phase 6 nur noch offen, was ohnehin auf den Prod-Deploy wartet: die acht Fragen aus
Paragraph 19.

**Erst zwei Korrekturen an frueheren Eintraegen.**

Eintrag (21) sagt, im Drawer seien „Fokusfalle, Escape und Rueckfokus schon da". Fuer den
Vorlagenpicker stimmt das, fuer den **Mobile-Drawer** nicht: `MobileNav` hatte nur „schliesst nach
Navigation". Kein Escape, keine Fokusfalle, kein Rueckfokus, kein Overlay — vier von fuenf Punkten
aus Paragraph 4.2 fehlten. Der Drawer war ausserdem ein Inline-Panel, das die Seite nach unten
schob; eine Fokusfalle waere darin sogar falsch gewesen, denn man sperrt niemanden in einen Bereich,
an dem er vorbeiscrollen kann. Er ist jetzt ein modaler Dialog mit Backdrop, und damit gehoeren alle
fuenf zusammen.

Und: Paragraph 15 Phase 6 listet sieben Verifikationsschritte. Ich habe sechs nach jedem Schritt
gefahren und die **DB-Integrationstests** kein einziges Mal — trotzdem stand „Phase 6" in den
Meldungen. Nachgeholt: 20 Tests, 2 Dateien, gruen. Sie waren nie rot, aber das wusste ich nicht.

**Neu: `e2e/tests/23-keyboard-history.spec.ts`**, acht Tests fuer die Szenarien aus Paragraph 17, die
Mechanik sind statt Ermessen: Multi-Guild samt Link in eine fremde Guild (7), Tastaturbedienung (9),
Browserverlauf (10).

**Der Spec hat einen echten Fehler gefunden.** Ein Deep Link auf `?guild=<andere Guild>` wurde
verworfen: die Seite zeigte den verlinkten Server, die URL wurde aber auf den gemerkten
zurueckgeschrieben, und der naechste Render uebernahm die URL wieder — Inhalt und Adresse
widersprachen sich. Ursache: die beiden Effekte in `serverContext.tsx` laufen im selben Commit, und
der kanonisierende sieht noch die *alte* aktive Guild. Er haelt jetzt still, solange die URL eine
Guild nennt, in der der Betrachter tatsaechlich ist — die Uebernahme besitzt diesen Fall. Der
Unit-Test dafuer existierte und war gruen; in jsdom faellt das Timing anders.

**Und eine Dublette, die ich selbst gebaut hatte.** `npx knip` zeigte `components/opStatus.ts` —
angelegt in Phase 2 mit dem Kommentar „Statusvokabular an einer Stelle", waehrend `src/opStatus.ts`
schon existierte. Zwei Tabellen fuer dieselben Zustaende, mit abweichenden Farben („Abgesagt" einmal
`--red`, einmal `--red2`). Zusammengefuehrt: die settbaren Lebenszyklus-Status leiten sich jetzt aus
derselben `STATUS`-Tabelle ab wie die Badges. `requestedMode` ist nicht mehr exportiert.

Knip meldet noch drei ungenutzte Typen (`OpStatusKey`, `ServiceHealth`, `SyncHealth`) — Altbestand,
nicht aus dieser Arbeit.

Verifikation, diesmal alle sieben Punkte: Contracts und SPA-Build gruen; SPA-Unit **219**;
Backend-Unit **591**; **DB-Integration 20**; Smoke gruen; Playwright **136 passed, 3 skipped**
(vorher 128).

## Completed - 2026-08-23 (24): Die Abnahmefragen warten auf die Produktivinstanz

Entscheidung des Users: die Urteilsfragen aus Paragraph 19 werden beantwortet, wenn das Redesign
live ist — nicht am lokalen Docker-Stack. Der hat keine echten Daten, keine echte Guild und keine
Mitspieler; ob ein Operator ohne Handbuch weiterkommt, laesst sich daran nicht beurteilen.

[`docs/REDESIGN-ABNAHME.md`](REDESIGN-ABNAHME.md) ist entsprechend umgestellt:

- Das Schlussgatter steht jetzt vorn und ist ausdruecklich als **nach dem Deploy** markiert.
- Die acht Fragen sind in Klartext uebersetzt. „Wo bin ich?" sagt niemandem etwas; „du bist drei
  Klicks tief in einer Operation — steht irgendwo, dass du in einer Operation bist?" schon. Jede
  Frage nennt jetzt den Fehler, den sie meint, und was vorher daran kaputt war.
- Die Anleitung sagt, dass es kein Abhaken ist, sondern ein Durchlauf mit einer einzigen Frage:
  stockt es irgendwo?

Der lokale Teil der Checkliste (Stack starten, Rollen anmelden, die zehn Szenarien) bleibt stehen —
er ist weiterhin brauchbar, um vor einem Deploy etwas Konkretes nachzusehen.

## Completed - 2026-08-23 (23): Die pruefbare Haelfte von Phase 6 ist jetzt ein Spec

Neu: `e2e/tests/22-role-matrix.spec.ts`, neun Tests gegen den echten Stack. Alles, was auf einer
Papierliste steht, wird beim naechsten Mal von Hand geprueft oder gar nicht — und die Rollenmatrix
aus Paragraph 16 ist keine Ermessensfrage, sondern eine Behauptung.

Abgedeckt: was Gast, Crew ohne Operator-Server, Operator und Superadmin im Menue angeboten bekommen
und was nicht; dass Crew nicht per `?mode=manage` in die Verwaltung kommt; dass Desktop und Drawer
dieselben Ziele fuehren; und dass elf Alt-Links auf ihrem Inhalt landen (`/manage`, `/edit`,
`/cover`, `?op=cover`, `?op=qa`, `?op=needs`, `?op=admin`, `/calendar` samt mitgeschickter Query,
`/profile`, `/account`, `/feedback`).

**Der Spec hat zwei echte Sachen gefunden, und einen Fehler in sich selbst.**

*Produkt:* die Menuegruppe hiess „Admin / System". Paragraph 3.4 verbietet ausdruecklich, die
Instanzverwaltung mit dem generischen Wort „Admin" zu fuehren, und Paragraph 4.1 nennt die Gruppe
ADMINISTRATION — innerhalb einer Operation heisst derselbe Bereich „Verwaltung", und die beiden
duerfen nicht dasselbe Wort tragen. Umbenannt in beiden Sprachen.

*Test:* die erste Fassung wartete auf `sidebar-nav`, und das Rail rendert **bevor** `/session`
antwortet. Damit waren alle „diese Rolle bekommt X nicht"-Pruefungen trivial wahr — sie haetten fuer
jede Rolle bestanden, auch fuer die, die X bekommen soll. Jede Rolle wartet jetzt auf einen Eintrag,
den nur sie hat (Gast: `login-link`, Crew: `nav-/konto`, Operator: `nav-/ops/new`, Superadmin:
`nav-/admin`); erst dessen Erscheinen beweist, dass die Gates angewandt wurden. Ein gruener Test, der
nichts prueft, ist schlimmer als kein Test.

Nebenbei: `innerText` liefert den *gerenderten* Text, und die Gruppenlabels sind per CSS Versalien —
der Vergleich musste case-insensitiv werden.

**Was Handarbeit bleibt:** die acht Fragen aus Paragraph 19. Ob jemand ohne Handbuch weiss, was als
Naechstes dran ist, prueft kein Spec. Die Checkliste in
[`REDESIGN-ABNAHME.md`](REDESIGN-ABNAHME.md) bleibt dafuer stehen; die jetzt automatisierten Punkte
sind dort als erledigt markiert.

Verifikation: Playwright **128 passed, 3 skipped** (vorher 119 — die neun sind neu); SPA-Unit **219**;
Backend-Unit **591**; Smoke gruen; `tsc --noEmit` und `vite build` gruen.

## Completed - 2026-08-23 (22): Abnahme-Checkliste fuer Phase 6

[`docs/REDESIGN-ABNAHME.md`](REDESIGN-ABNAHME.md). Phase 6 des Handoffs ist Handarbeit: 219 SPA- und
119 Playwright-Tests sagen, dass die Bedienwege funktionieren, nicht ob jemand ohne Handbuch weiss,
was als Naechstes dran ist. Das ist die Frage aus Paragraph 19.

Inhalt: Stack-Start unter Windows ohne Git Bash (`docker compose -f docker-compose.test.yml up -d
--build`, vier Container), ein Anmelde-Schnipsel je Rolle, die zehn Szenarien aus Paragraph 17 als
abhakbare Schritte, die Liste der Alt-Links aus Paragraph 16, die Mobile-Spezifika aus Paragraph 11,
und die acht Fragen aus Paragraph 19 als Schlussgatter.

**Der Anmeldeweg ist nachgeprueft, nicht angenommen.** nginx reicht unbekannte Pfade ans Backend
durch, also geht `POST /e2e/login` same-origin aus der Browserkonsole auf Port 8099 und setzt
`fp_sid` direkt fuer die Oberflaeche — kein Cookie-Basteln noetig. Geprueft wurde ausserdem, dass die
Sitzung mit der erwarteten Rolle zurueckkommt (`e2e-op` = Guild-Fleetoperator, `e2e-admin` =
Superadmin) und dass ein zweiter Aufruf mit `guildId` die erste Mitgliedschaft **nicht ersetzt**,
sondern eine zweite anlegt — genau das braucht der Multi-Guild-Fall.

Der Seam existiert nur lokal: ohne `E2E_TEST_LOGIN_SECRET` registriert `routes/e2eAuth.ts` die
Routen gar nicht, und in Produktion ist die Variable leer.

Wegwerfdokument — loeschen, wenn die Abnahme durch ist.

## Completed - 2026-08-23 (21): Redesign Phase 5b — Dialoge als Sheet, Startseite gefaltet

Damit ist Phase 5 durch.

**Dialoge auf dem Telefon.** Ein 560 px breiter Kasten, zentriert in einem 390 px breiten Fenster,
ist ein Kasten ohne Platz drumherum: abgerundete Ecken gegen den Bildschirmrand, und der Inhalt
gequetscht von einem Backdrop-Padding, das er nicht braucht. Unter 760 px nehmen Changelog-Hinweis
und Vorlagenpicker jetzt den unteren Bildschirmrand ein, mit eigenem Scroll, nur oben abgerundet und
mit `env(safe-area-inset-bottom)` frei vom Home-Indicator. Zwei Klassen — `.fpw-sheet` auf das
Backdrop, `.fpw-sheet-panel` auf den Dialog. Fokusfalle, Escape und Rueckfokus waren schon da und
sind nicht angefasst. Die Cover-Lightbox ist ohnehin Vollbild.

**Startseite.** Fuenfzehn Feature-Karten hintereinander sind auf einem Telefon fuenfzehn gestapelte
Karten. Es stehen fuenf, dann ein Knopf, der sagt, wie viele noch kommen — die Liste ist gefaltet,
nicht gekuerzt, und sie klappt an Ort und Stelle auf statt woanders hinzufuehren.

Der E2E-Spec `16-anon-docs-nav` prueft, dass jeder Feature-Block Titel und Text rendert und keinen
rohen i18n-Key zeigt. Er klappt jetzt zuerst auf: die Absicht des Tests ist die Vollstaendigkeit der
Bloecke, nicht wie viele davon im Ruhezustand sichtbar sind.

Verifikation: SPA-Unit **219 Tests, 9 Dateien**; Backend-Unit **591**; Playwright **119 passed, 3
skipped**; Smoke gruen; `tsc --noEmit` und `vite build` gruen.

Damit bleibt aus dem Handoff nur noch **Phase 6 — Verifikation** (Paragraph 15 Phase 6 und
Paragraph 17): die manuelle Rollenmatrix und die zehn Abnahmeszenarien. Das ist Handarbeit am
laufenden Stack und nichts, was eine Testsuite abnimmt.

## Completed - 2026-08-23 (20): Redesign Phase 5a — Motion, Zielgroessen, Telefon-Navigation, Monospace

**`prefers-reduced-motion` wurde nirgends beachtet** — acht Transitions und eine Keyframe-Animation,
null Treffer im Stylesheet. Jetzt ein globaler Block. Nicht `animation: none`: eine Animation der
Laenge null feuert weiterhin `animationend`, also bleibt alles funktionsfaehig, was darauf wartet.

**Die Zielgroesse liess sich gar nicht anheben.** `btnBase` setzte `minHeight: 38` *inline*, und ein
Inline-Style schlaegt jede Regel — eine Media Query haette den Wert nie erreicht. Die Hoehe liegt
jetzt im Stylesheet (`:where(button, [role="tab"], [role="button"])`, Spezifitaet null, damit eine
Komponente mit echtem Bedarf weiterhin gewinnt): 38 px unter dem Cursor, 44 px unter 760 px Breite.
Dieselbe Falle in `DangerPanel` und `OperationShell` mit entfernt.

Eine erste Fassung enthielt ausserdem eine `:has()`-Regel fuer die Mindestbreite von Icon-Buttons.
Die ist wieder raus: genau diese Buttons setzen ihre Breite inline, die Regel haette also die Faelle
verfehlt, fuer die sie gedacht war, und dabei so ausgesehen, als sei das Problem geloest.

**Verwaltungs-Navigation auf dem Telefon.** Bereichsleiste und Tabreihe brachen um — vier Bereiche
plus bis zu fuenf Unteransichten ergaben zwei bis drei gestapelte Knopfreihen, bevor der Inhalt
anfing. Unter 760 px scrollen sie jetzt seitwaerts, je eine Zeile, mit einer Maske am rechten Rand,
damit eine abgeschnittene Reihe nicht wie eine zu Ende gegangene Reihe aussieht.

**Monospace-Durchgang — und eine Korrektur.** Eintrag (19) sprach von „rund 350 Fundstellen". Das war
der rohe `MONO`-Token-Count; nachgezaehlt sind es **30 Stellen**, an denen Monospace wirklich falsch
steht, der Rest sind Versalien-Eyebrows, Zaehler und Zeiten — genau die Faelle, die Paragraph 10.1
behaelt. Geaendert: 16 Buttonbeschriftungen und Leerzustaende in `OperatorPanel`, `OpDetailPage` und
`VoicePanel`, dazu drei Sonderfaelle — ein Fussnotentext, der bei 0.58 rem auch fuer eine Fussnote zu
klein war; der Auto-Fill-Knopf, der sich eine Zeile mit einem Zaehler teilt, der Monospace behaelt;
und ein Hinweissatz, der seine Monospace vom Eyebrow darueber geerbt hat. Der Raumlink im `<code>`
bleibt Monospace: das ist eine ID.

**Was schon stand** und beim Durchsehen bestaetigt wurde, statt neu gebaut zu werden: sichtbarer
Fokusring mit Offset, `.fpw-sr-only`-Live-Region fuer die Board-Ansagen, Tabellen mit eigenem
Horizontalscroll und klebender erster Spalte, Drawer ab 880 px, und keine Karte darf die Seite
seitlich scrollen lassen.

Gesichert in [`src/test/stylesheet.test.ts`](../apps/fleetplanner-web/src/test/stylesheet.test.ts).
jsdom rechnet kein Layout und wertet keine Media Query aus, also sind das ausdruecklich keine
Rendering-Pruefungen — sie halten fest, dass die Regeln da sind und nicht wieder ausgehebelt werden.
Eine davon prueft, dass `btnBase` keine eigene Hoehe mehr setzt: genau daran waere die Media Query
sonst wieder gescheitert.

Verifikation: SPA-Unit **216 Tests, 9 Dateien**; Backend-Unit **591**; Playwright **119 passed, 3
skipped**; Smoke gruen; `tsc --noEmit` und `vite build` gruen.

Offen aus Paragraph 11: Modals als Bottom-Sheet auf Mobile, und die progressive Offenlegung langer
Startseiteninhalte.

## Completed - 2026-08-23 (19): Redesign Phase 4b — Aktionsrang, Kartentypen, Monospace

**Aktionshierarchie** (Paragraph 10.4). `btnPrimary` und `btnGhost` unterschieden sich durch eine
Randfarbe und sonst nichts: beide Monospace, gleiche Groesse, einmal cyan auf `--wash`, einmal dim
auf transparent. Auf einer Flaeche mit sechs Bedienelementen ist das keine Hierarchie, sondern sechs
gleiche Knoepfe. Primary ist jetzt gefuellt, die leisen bleiben leise. Zentral in `ui.tsx`, also
wirken beide Aenderungen auf alle 26 Fundstellen gleichzeitig.

**Monospace** (Paragraph 10.1). Buttonbeschriftungen und Formularfelder waren Monospace. Monospace
gehoert auf Status, Zeit, IDs und kurze Eyebrows — „Operation erstellen" ist keins davon, und was
jemand in ein Feld tippt (Titel, Briefing, Kanalname) ist Fliesstext. `btnPrimary`, `btnGhost` und
`inp` fuehren jetzt `var(--body)`; `lbl` bleibt Monospace, weil ein kurzes Versalien-Label genau der
erlaubte Fall ist.

**Kartentypen** (Paragraph 10.3). `data-card` ist ein echter Styling-Vertrag in `styles.css`
(`object`, `choice`, `info`, `work`, `form`, `danger`), aber die in Phase 2 und 3 gebauten Panels
deklarierten keinen. Nachgezogen: „Offene Arbeit" und „Operation beenden" sind `work`, die
Statuserklaerung und die Partneruebersicht sind `info` — sie erklaeren etwas, es gibt nichts zu
druecken —, die Ankuendigung ist `form`.

**Der Vorlage-und-Serie-Tab ist zwei Karten.** Er hielt beides in einer Box, was nach der
Primary-Aenderung zwei gefuellte Knoepfe nebeneinander ergab. Zwei Aufgaben, zwei Karten, je eine
naechste Aktion — und jede sagt jetzt in einem Satz, was sie tut („Serie stoppen" beendet nur die
Wiederholung, die bereits erzeugten Operationen bleiben).

Gesichert in `cards.test.tsx`: jeder benutzte `data-card`-Wert ist einer, den das Stylesheet kennt;
die Verwaltungs-Unteransichten deklarieren den richtigen Typ; und Primary und Ghost unterscheiden
sich in Hintergrund, Textfarbe und Gewicht, nicht nur im Rand.

**Was bewusst offen bleibt.** Der Monospace-Durchgang ist an der Quelle gemacht, nicht an allen
rund 350 Fundstellen — `OperatorPanel` (92) und `OpDetailPage` (64) haben weiterhin
Inline-`MONO`-Stellen, darunter Erklaerungssaetze. Das ist ein Handdurchgang ohne Testabdeckung und
gehoert in denselben Schritt wie die Responsive-Arbeit in Phase 5, wo diese beiden Dateien ohnehin
angefasst werden.

Verifikation: SPA-Unit **208 Tests, 8 Dateien**; Backend-Unit **591**; Playwright **119 passed, 3
skipped**; Smoke gruen; `tsc --noEmit` und `vite build` gruen.

## Completed - 2026-08-22 (18): Redesign Phase 4a — vier Wege aus dem Wizard, und lesbarer Text

**Wizard-Erfolgszustand** (Paragraph 9.3). Nach dem Anlegen gab es zwei Wege: „Zur Operation" und
einen Umschalter, der Cover, Dokumente und Ankuendigung an Ort und Stelle einblendet. Jetzt sind es
vier benannte — Flotte planen, Cover & Dokumente, In Discord ankuendigen, Operation ansehen — und
seit Phase 3 ist jeder davon ein echtes Ziel, also navigieren sie dorthin statt noch mehr von dieser
Seite aufzuklappen. Die Panels im Wizard bleiben hinter „Oder gleich hier erledigen": sie sind die
Bequemlichkeit direkt nach dem Anlegen, kein zweiter Verwaltungsort. Alle bisherigen Testids
(`wiz-to-op`, `wiz-post-decision`, `wiz-post-edit`, `wiz-post-panels`) bleiben, kein E2E-Spec musste
angefasst werden.

**Textkontrast** (Paragraph 10.2). Der sekundaere Textverlauf war *zum Hintergrund hin* gemischt und
lag damit unter AA — nachgerechnet auf einer Graphite-Karte: `--dim` 3.36:1, `--dim2` 2.68:1,
`--dim3` 2.03:1. Diese drei tragen den groessten Teil des Erklaerungstexts im Produkt. Sie sind
jetzt zu Offwhite hin gemischt, gleiche Steel-Familie, drei unterscheidbare Stufen, alle ueber 4.5:1
auf beiden Flaechen: `--dim` #aeb4ba (6.30), `--dim2` #9ba4ab (5.20), `--dim3` #8f98a1 (4.50).

Kontrast laesst sich auf dunklem Grund nicht mit dem Auge pruefen, deshalb
[`src/test/contrast.test.ts`](../apps/fleetplanner-web/src/test/contrast.test.ts): der Test liest
`styles.css` und rechnet die Verhaeltnisse gegen beide Flaechen aus. Ein Token, das wieder
abgedunkelt wird, faellt dort auf und nicht in jemandes Augen. Der Test prueft ausserdem, dass die
drei Stufen unterscheidbar bleiben — lesbar allein reicht nicht, die Rampe muss noch Hierarchie
ausdruecken.

Zwei Nebenbefunde:

- Der Test brauchte `node:fs`; das SPA-Tsconfig fuehrt bewusst nur `vite/client`, damit App-Code
  nicht versehentlich nach Node-APIs greift. Statt `@types/node` in ein Browser-Paket zu ziehen,
  deklariert [`src/test/node-shim.d.ts`](../apps/fleetplanner-web/src/test/node-shim.d.ts) genau die
  zwei benutzten Signaturen. (`?raw` waere schoener gewesen, aber vitest stubbt CSS-Importe.)
- `VoicePanel` und `SquadLinkPanel` feuern ihre Fetches beim Mount, auch wenn Voice fuer die Operation
  aus ist — der fruehe Return steht im Render, nicht im Effect. Ohne Defaults tauchte das als
  unhandled-request-Rauschen in irgendeinem spaeteren Test auf; `test/handlers.ts` hat sie jetzt.

Verifikation: SPA-Unit **203 Tests, 8 Dateien**, ohne unhandled-request-Meldung; Backend-Unit **591
Tests**; Playwright **119 passed, 3 skipped**; Smoke gruen; `tsc --noEmit` und `vite build` gruen.

## Completed - 2026-08-22 (17): Redesign Phase 3 — die Verwaltungs-IA

Handoff-Paragraph 7, in vier Commits plus einem Testvorlauf. Kein `/api/v1`-Vertrag wurde angefasst,
keine Funktion ist verschwunden, und jeder bestehende `?op=`-Deep-Link landet weiter auf seinem
Inhalt.

**Vorlauf `eb231e7`.** Die letzten zwei ungesicherten Traeger aus Abschnitt 6.1 der Matrix bekommen
Tests, bevor irgendetwas umzieht: `VoicePanel` (nichts auszuteilen solange Voice aus ist, der
kopierte Link ist der vom Server und nicht der maskierte Platzhalter, Einzel- und Sammelfreigabe,
Rollback bei Ablehnung) und `NeedsEditor` (CQB-Anzahl und -Groesse reisen gemeinsam, Speichern bleibt
inert ohne Aenderung, ein abgelehnter Speichervorgang sagt warum).

**`028dee9` — Briefing & Medien.** Alles, was ein Teilnehmer vor der Operation liest, lag an drei
Stellen: die Ressourcenlinks unten am Eckdaten-Formular, das Cover in einem eigenen Tab, die PDFs
**nur auf der Teilnehmerseite** — dort also verwaltet, wo sie angezeigt werden. Jetzt eine
Unteransicht unter Planung. Die Dokumente bleiben auf der Teilnehmerseite sichtbar, aber
schreibgeschuetzt: derselbe Editor an zwei Orten ist genau das Zweitanzeige-Problem aus
Paragraph 7.2. Ausserdem: Fragen von Planung nach Kommunikation, wo das Beantworten hingehoert, und
der Bereich heisst „Besatzung & Flotte". Seine Position bleibt vorn — Entscheidung des Users:
taegliche Arbeit schlaegt Lebenszyklus. `?op=cover` loest weiter auf und wird jetzt in der
Unit-Suite und im Konsolen-Spec ausdruecklich geprueft.

**`6a61b8a` — Gefahrenbereich.** Loeschen sass im Eckdaten-Formular, einen Scroll unter Titel und
Startzeit: die destruktivste Aktion des Produkts in derselben Box wie die gewoehnlichsten Aenderungen.
Abschliessen und Absagen gab es nur als zwei weitere Segmente im Statusstreifen, wo sie aussehen wie
ein Wechsel auf „Startet". Beides hat jetzt eine eigene Unteransicht: die umkehrbaren Enden in einer
normalen Karte mit Folgenerklaerung, das Loeschen darunter im Gefahrenbereich — und es kostet den
Namen der Operation. Ein Bestaetigungsknopf allein ist Muskelgedaechtnis.

**`67bd7d4` — Freigabe & Verteilung.** Drei Fragen hatten nirgends eine Antwort: was der aktuelle
Status fuer die Wartenden bedeutet, ob jemand ausserhalb des Servers die Operation sieht, und wie man
Discord ein zweites Mal davon erzaehlt. Die Ankuendigung existierte genau einmal, als lokale
Komponente im Wizard, erreichbar in der Minute nach dem Anlegen — jetzt eine geteilte Komponente an
beiden Orten. Der Statusschalter bleibt bewusst im Konsolenkopf (Paragraph 7.1 erlaubt das und
verlangt hier die Erklaerung, nicht eine zweite Kopie des Schalters). Die Partnerverteilung wird
**gezeigt, nicht angeboten**: `partnerTargetGuildIds` ist create-only in der API, also nennt das
Panel die aktiven Partnerschaften und sagt klar, dass die Auswahl beim Anlegen faellt. Ein
editierbarer Picker ueber einem Endpunkt, der die Aenderung nicht annimmt, waere ein Bedienelement,
das stillschweigend nichts tut.

**`f2ed9f2` — Offene Arbeit.** Die Konsole zeigte Bestand: Fuellgrad, Sitzzahl. Sie zeigte nie, was auf
eine Entscheidung wartet, also musste ein Operator die Tabs ablaufen, um herauszufinden, ob ihn etwas
braucht. Das neue Standardziel zaehlt genau die Dinge, die andere Leute blockieren — wartende
Einheiten, flexible Anmeldungen, freie Sitze auf angenommenen Einheiten, Discord-Interessenten ohne
Platz, davon die ohne Konto, offene Fragen — und jede Zeile fuehrt in den Tab, der sie aufloest. Sie
liest nur; gehandelt wird weiterhin dort, wo die Aktion implementiert ist. Die Zaehlung ist eine
reine Funktion (`openWork`) und ohne DOM testbar.

Verifikation nach dem letzten Commit: SPA-Unit **189 Tests, 7 Dateien**; Backend-Unit **591 Tests,
40 Dateien**; Playwright **119 passed, 3 skipped** (nur `19-cover`, das den Renderer braucht); Smoke
gruen; `tsc --noEmit` und `vite build` gruen.

Zwei Nebenbefunde: eine `?op=`-Vorgabe ohne Tab landet jetzt auf „Offene Arbeit" statt auf dem Board
(`/ops/:id/manage` nennt weiterhin ausdruecklich `fleet` und ist unberuehrt). Und im `ReleasePanel`
hat ein deutsches Anfuehrungspaar in einem JS-String das Literal beendet — deutsche Zitate in
Stringliteralen brauchen `„…“`, nicht `„…"`.

## Completed - 2026-08-22 (16): Wiedereinstiegspunkt fuer das Redesign

[`docs/REDESIGN-STAND.md`](REDESIGN-STAND.md) — Phasenstand, Git-Lage, die vier bereits gefallenen
Produktentscheidungen, der Arbeitsvorrat von Phase 3 und die zuletzt gruenen Testlaeufe. Geschrieben,
weil die Sitzung mit einem VS-Code-Neustart endet und ein kalter Wiedereinstieg sonst die
Entscheidungen neu aufmachen wuerde.

**Wegwerfdokument** nach CLAUDE.md Regel 7: loeschen, sobald das Redesign durch ist. Die Historie
steht hier im Mergelog, die inhaltliche Wahrheit in [`UI-UX-REDESIGN-MATRIX.md`](UI-UX-REDESIGN-MATRIX.md).

Git-Stand zum Zeitpunkt des Eintrags: `master` und `feat/stream-event` beide auf `8f9f48a`, nach
GitHub gepusht (`642ccb3..8f9f48a`), Worktree sauber, nicht deployt. Der eigene Redesign-Branch
fehlt noch — `git checkout -b feat/ui-ux-redesign` wurde vom auto-mode-Classifier blockiert.

## Completed - 2026-08-22 (15): Redesign Phase 2 — OperationShell, Ansehen gegen Verwalten

Handoff-Paragraph 6 und 15 Phase 2. Die Operator-Konsole hing mit `marginTop: 2.5rem` **unter** der
vollstaendigen Teilnehmerseite: verwalten hiess erst an allem vorbeiscrollen, was ein Gast sieht.
Jetzt sind es zwei Modi derselben Route unter einem permanenten Objektkopf.

**Neu.** [`src/operationMode.ts`](../apps/fleetplanner-web/src/operationMode.ts) loest den Modus aus
der URL — als eigenes Modul, weil daran jeder alte Deep Link haengt und das einzeln testbar sein
muss. [`components/OperationShell.tsx`](../apps/fleetplanner-web/src/components/OperationShell.tsx)
traegt Breadcrumb, Titel, Guild, Termin, System, Treffpunkt, Status, Belegung, offene Arbeit und den
Moduswechsel. [`components/opStatus.ts`](../apps/fleetplanner-web/src/components/opStatus.ts) haelt
das Statusvokabular an einer Stelle; die Konsole hatte eine eigene Kopie.

**Regeln der Modusaufloesung.** `?mode=view` und `?mode=manage` sind explizit. Ein vorhandenes
`?op=`, `?sub=` oder `?section=` bedeutet weiterhin Verwaltung — jeder Konsolen-Tablink und der
`/ops/:id/manage`-Redirect nennen einen Tab, also meinen sie die Verwaltung, auch wenn sie den Modus
nicht aussprechen. Ohne alles gilt Ansehen. `manage` nur bei `canManage`: ein Crew-Mitglied, das
`?mode=manage` tippt, bekommt die Teilnehmeransicht, keine leere Konsole. Das ist Oberflaeche, nicht
Autorisierung — jede Mutation dahinter prueft der Server ohnehin. Zurueck ins Ansehen faellt der Tab
mit aus der URL, sonst waere ein kopierter Link fuer den Empfaenger ein Konsolenlink.

**Zwei Regressionen, die dabei entstanden waeren, sind mitgefixt.** Die Konsole raeumte beim
Tabwechsel `sub`, `section` und `mode` aus der URL; sobald `mode=manage` etwas bedeutet, haette das
den Operator beim ersten Tabklick aus der Verwaltung geworfen. Und ihr Kopf zeigte den
Operationstitel — direkt unter dem neuen `h1` stand er damit zweimal.

**Ein `h1` pro Seite** (Paragraph 12): der Titel ist aus dem Hero in den Objektkopf gezogen, das
`data-testid="op-title"` mit ihm, damit die bestehenden Titelpruefungen weiter etwas pruefen.

**Bewusster Zwischenstand.** `DocumentsPanel`, Streams und `SquadLinkPanel` liegen weiterhin in der
Teilnehmeransicht. Ein Operator erreicht sie also ueber „Operation ansehen" statt nebenbei — einen
Klick weiter, nicht verloren. Phase 3 holt die Dokumente nach „Planung › Briefing & Medien"; bis
dahin ist das der ehrliche Stand und keine Auslassung.

Verifikation: `unit:web` **169 Tests gruen** (8 neue in `nav.test.tsx` fuer die Modi, darunter ein
Regressionstest gegen das `mode`-Loeschen); Playwright gegen den lokalen Stack **119 passed, 3
skipped** (nur `19-cover`, das den Renderer braucht); Smoke gruen; `tsc --noEmit` und `vite build`
gruen. Fuenf Tests in `app.test.tsx` zeigen jetzt auf `?op=fleet` statt auf die nackte
Operations-URL — sie pruefen die Operator-Oberflaeche, und die liegt jetzt im Verwaltungsmodus. Der
Alias-Weg ist damit nebenbei mitgetestet.

## Completed - 2026-08-22 (14): Redesign Phase 0.4 — die ungesicherten Bedienelemente getestet

Handoff-Paragraph 15 Phase 0.4, Arbeitsliste aus Abschnitt 6.1 der
[`UI-UX-REDESIGN-MATRIX.md`](UI-UX-REDESIGN-MATRIX.md). Neu:
[`apps/fleetplanner-web/src/test/preserved-controls.test.tsx`](../apps/fleetplanner-web/src/test/preserved-controls.test.tsx),
25 Tests. Kein Produktivcode angefasst.

Die Tests halten den **Bedienweg** fest — welches Element angefasst wird und welcher Request daraus
wird — nicht das Layout. Ein Test, der die heutige Kartenstruktur festnagelt, wuerde beim Umzug
brechen und damit genau das Signal zerstoeren, das er geben soll.

Abgedeckt:

- **Streams** in `OpDetailPage`: Formular oeffnen, Plattform/URL/Label senden, leere URL blockiert,
  eigenen Stream loeschen, fremden nicht.
- **`DocumentsPanel`** vollstaendig: leerer Zustand, Nur-Lese-Sicht, PDF-Upload, Nicht-PDF wird im
  Browser abgewiesen statt an den Server geschickt, Loeschen, Fuenf-Dateien-Grenze.
- **`SquadLinkPanel`** vollstaendig: Voice aus, Server nicht konfiguriert, Operation nicht
  gestartet, und der fertige Fall mit Deep-Link, Kopieren und Store-Link.
- **Verbaende** im `OperatorPanel`: anlegen per Button und per Enter, namenlos blockiert, umbenennen
  beim Fokusverlust, loeschen.
- **CQB und Jaeger**: Auto-Buendeln mit der gewaehlten Squad-Groesse, deaktiviert wenn alle
  eingeteilt sind, Jaeger-Auto-Fill.
- **Teilnahmezustand**: „bereits angemeldet", Haupteinheit-Auswahl bei mehreren Einheiten, keine
  Auswahl bei einer, leere Bahn zeigt „KEIN BEDARF".

**Ein Fixture-Fehler kam dabei ans Licht.** Der CQB-Test loeste eine React-Key-Warnung aus. Ursache
war nicht die Komponente, sondern das Testfixture: `cqbSoldiers` traegt laut Vertrag ein `id`, das
Fixture schrieb `signupId`, und ein `as never`-Cast hat die Abweichung vor dem Compiler versteckt.
Alle Fixtures dieser Suite sind jetzt cast-frei und damit typgeprueft — ein Cast, der einen
Vertragsbruch verbirgt, macht aus einem gruenen Test eine Falschaussage.

Offen geblieben und im Mergelog wie in Abschnitt 5.1 der Matrix benannt: `VoicePanel`
(`voice-copy`, `voice-assign-all`) und `NeedsEditor` (`needs-notice`, `cqb-size`). Beide ziehen um,
aber als geschlossene Panels an einen benannten Ort — vor Phase 3 faellig, nicht vor Phase 2. Die
uebrigen ehemals offenen Testids sind Container oder reine Anzeigeelemente; die Tabelle in
Abschnitt 5.1 nennt fuer jedes den Grund.

Verifikation: `./scripts/test-stack.sh unit:web` → **161 Tests, 7 Dateien, alle gruen**, keine
unhandled-request-Warnung und keine React-Warnung mehr.
`docker compose -f docker-compose.test.yml build fleetplanner-web` → `tsc --noEmit` und `vite build`
gruen (die Suite liegt unter `src`, wird vom Typecheck also erfasst).

## Completed - 2026-08-22 (13): Redesign Phase 0 + 1 — Inventar erzeugt, Phase 1 war bereits erledigt

Erster Schritt aus Eintrag (12). Ergebnis: [`docs/UI-UX-REDESIGN-MATRIX.md`](UI-UX-REDESIGN-MATRIX.md).

**Phase 0 — Inventar und Sicherungsnetz.** Aus dem Code erzeugt, nicht aus dem Handoff
abgeschrieben: Route-zu-Navigation-Matrix inklusive aller 16 Legacy-Redirects und der Tab-Aliase
innerhalb `/ops/:id`; Funktions-Erhaltungsmatrix ueber alle 122 Exporte aus `api/client.ts` mit
heutigem Traeger, Soll-Ort nach Handoff-Paragraph 7 und Unit-Test-Status; Testabdeckung je Traeger,
gemessen ueber die `data-testid`, die ein Playwright-Spec tatsaechlich ansteuert.

Zwei Befunde daraus:

- **Kein Export ist ungenutzt.** `getSession` haengt an `App.tsx`, die uebrigen 121 an einer Seite
  oder Komponente. Es gibt also nichts, was beim Umbau stillschweigend wegfallen koennte, ohne dass
  die Matrix es zeigt.
- **Die Testschulden sitzen genau dort, wo das Redesign hinfasst.** `DocumentsPanel` (0 von 3),
  `SquadLinkPanel` (0 von 4), die Stream-Bedienelemente in `OpDetailPage` (0 von 6) und die
  Verbands-/CQB-Bloecke im `OperatorPanel` sind ungesichert und sollen alle einen neuen Ort
  bekommen. Reihenfolge und Begruendung stehen in Abschnitt 6.1 der Matrix.

**Phase 1 — Gates und Kontextfehler: keine Codeaenderung noetig.** Alle fuenf Funktionsrisiken aus
Handoff-Paragraph 2.3 sind bereits im Code behoben und getestet. Nachgeprueft statt angenommen;
Belege je Punkt in Abschnitt 1 der Matrix:

- `PRIMARY_ACTION` und `/templates` tragen `needsManagedGuild` ([`nav.ts:51-67`](../apps/fleetplanner-web/src/nav.ts)).
- Ein ungueltiges `?guild=` oszilliert nicht mehr: der `urlGuildKnown`-Guard prueft die
  Mitgliedschaft vor der Uebernahme, ein abgelehnter Deep Link wird gemerkt und die URL kanonisch
  ersetzt ([`serverContext.tsx:89-125`](../apps/fleetplanner-web/src/serverContext.tsx)).
- Die absoluten `/fleetplanner/ops/...`-Links im `OperatorPanel` sind Router-`Link`s; der alte
  Zustand steht nur noch im Kommentar.
- `onUnhandledRequest: "error"` ist gesetzt, mit expliziten Defaults fuer die Hintergrund-Fetches.

Der Handoff beschreibt in Paragraph 6 und 7 ausserdem mehreres, was schon steht: vier
Arbeitsbereiche statt neun Tabs, nur *eine* `role="tablist"`, Roving Tabindex auf beiden Ebenen,
Badges mit Bedeutung statt nackter Zahl, Bedarfe als eigener Ort, `viewas-bar` und `Breadcrumbs`.
Der verbleibende Delta — Objektkopf mit Ansehen/Verwalten-Modus, „Offene Arbeit", „Briefing &
Medien", „Freigabe & Verteilung", Gefahrenbereich — ist in Abschnitt 3.2 der Matrix aufgelistet und
bleibt der Arbeitsvorrat der Phasen 2 bis 4.

Vier Punkte brauchen vor dem Bau eine Produktentscheidung (Abschnitt 6.2): „Freigabe & Verteilung"
als Verwaltungs-Unteransicht ist neue Oberflaeche ueber bestehender API, „Offene Arbeit" ebenso;
die Reihenfolge der Arbeitsbereiche (Planung zuerst gegen Flotte zuerst) ist eine Entscheidung und
keine Ableitung; und `deleteOperation` aus `EckdatenForm` herauszuloesen aendert, wo ein Nutzer das
Loeschen erwartet.

## Queued / Planned Step - 2026-08-22 (12): UI/UX-Workflow-Redesign umsetzen

Umsetzung von [`docs/UI-UX-WORKFLOW-REDESIGN-CLAUDE-OPUS.md`](UI-UX-WORKFLOW-REDESIGN-CLAUDE-OPUS.md)
in `apps/fleetplanner-web`. Oberste Bedingung des Handoffs: **keine heute erreichbare Funktion,
Berechtigung, URL, Mutation oder alternative Bedienung darf verloren gehen.**

Phasen nach §15 des Handoffs, nach jeder Phase build- und testfaehig:

0. **Inventar + Sicherungsnetz** — Route-zu-Navigation-Matrix und Funktions-Erhaltungsmatrix aus dem
   Code erzeugen (§8 verlangt sie *vor* der ersten Codeaenderung), Testluecken je Operator-Tab
   schliessen.
1. **Gates und Kontextfehler** (§2.3) — Operator-Gate fuer Create/Vorlagen, ungueltiges `?guild=`
   stabilisieren, base-path-falsche Links im `OperatorPanel`, Server-/Rollenanzeige.
2. **OperationShell** — permanenter Objektkopf, Ansehen/Verwalten als zwei eindeutige Modi,
   Breadcrumb; alte URLs (`?op=`, `tab=`, `/edit`, `/manage`, `/cover`) loesen weiter auf.
3. **Verwaltungs-IA** — Planung / Besatzung & Flotte / Kommunikation / Verwaltung; Bedarfe als
   eigener Ort; Status- und Gefahrenbereich trennen.
4. **Workflow + visuelle Hierarchie** — Open-Work-Dashboard, Kartentypen reduzieren, Typografie und
   Kontrast, Aktionshierarchie, Wizard-Post-Create.
5. **Responsive + Accessibility** — mobile Verwaltungsnavigation, Tabellen, Dialoge, Tastatur,
   Reduced Motion.
6. **Verifikation** — Contracts, SPA-Build, SPA-Unit, Backend-Unit/DB falls beruehrt, Smoke, E2E,
   Rollenmatrix von Hand.

Kein Backend-Umbau: `/api/v1` bleibt wie es ist, sofern der Handoff nicht ausdruecklich etwas
anderes verlangt und es hier begruendet steht.

## Completed - 2026-08-22: Deploy `67ece2e` (Kapitaens-DM + vier wiederhergestellte Funktionen)

Drei Commits von `feat/stream-event` als Fast-Forward auf `master` (`5d7ecb9..67ece2e`):

| Commit | Inhalt |
|---|---|
| `2b1a211` | Kapitaens-DM wieder angeschlossen und neu getextet; die vier Funktionen in `/api/v1` |
| `d356c6c` | zwei Testschwaechen (Slug-Timeout, geteiltes Rate-Limit-Bucket) |
| `67ece2e` | Doku, Roadmap, Backlog, Testcheckliste |

`docker compose -f docker-compose.prod.yml up -d --build fleetplanner fleetplanner-web`. Prisma:
"No pending migrations to apply" (57 Migrationen, kein Schema-Change — `OpPrimaryUnit` gab es schon,
nur der Schreibweg fehlte).

Nachkontrolle:
- `scripts/prod-e2e-readonly.sh` — **ALL CHECKS PASSED**
- Alle fuenf neuen Routen sind live geroutet und richtig gegatet: leerer Body → 400
  (`Invalid body.`), gueltiger Body ohne Session → 401 (`Sign in required.`), nie ein 404.
- `GET /api/v1/openapi.json` fuehrt `resource-links/order` (put), `cqb/auto-bundle` (post),
  `cqb-teams/{groupId}` (delete+patch) und `primary-unit` (put+delete).
- Backend-Log sauber, Server lauscht.

**Manuell nachzuziehen** (braucht echte Discord-Nebenwirkungen, siehe Testcheckliste Phase 3+5):
eine Einheit annehmen und pruefen, dass die DM beim Kapitaen ankommt; Auto-Buendeln, Squad
aufloesen, Links sortieren und die Haupteinheit einmal in der echten Oberflaeche anfassen.

## Completed - 2026-08-22 (10): UI/UX-Workflow-Redesign-Handoff fuer Claude Code Opus

Auftrag: Die abgeschlossene UI/UX- und Menuepruefung als maximal detailliertes, umsetzungsfertiges
Handoff fuer Claude Code Opus dokumentieren. Schwerpunkt sind ein durchgaengiger Event-Lebenszyklus,
eine fachlich nachvollziehbare Event-Verwaltung, klare visuelle Hierarchie sowie Desktop-, Mobile-,
Touch-, Tastatur- und Screenreader-Paritaet. Alle heute erreichbaren Funktionen, API-Vertraege,
Berechtigungen, Deep Links und Legacy-Redirects bleiben erhalten. Das Brandkit darf innerhalb seiner
Grundidentitaet gestalterisch weiterentwickelt werden; Backend-Semantik wird nicht nebenbei geaendert.

Geplantes Artefakt: `docs/UI-UX-WORKFLOW-REDESIGN-CLAUDE-OPUS.md` mit Rollen- und Route-Matrix,
Soll-Informationsarchitektur, Event-Workflow, Funktions-Migrationsmatrix, Komponenten- und
Responsive-Regeln, Accessibility-Anforderungen, Umsetzungsschritten und pruefbaren
Akzeptanzkriterien. Nur Dokumentation; keine Produktivcode-Aenderung in diesem Schritt.

Ergebnis: [`docs/UI-UX-WORKFLOW-REDESIGN-CLAUDE-OPUS.md`](UI-UX-WORKFLOW-REDESIGN-CLAUDE-OPUS.md).
Die Umsetzung laeuft als Eintrag (12).

## Completed - 2026-08-22 (11): Kapitaens-DM angeschlossen, vier Altfunktionen in `/api/v1` nachgebaut

### 1. Die Kapitaens-DM feuert wieder

`sendUnitAcceptedDm` (vorher `sendAcceptedCaptainVoiceDm`) haengt am Accept-Zweig von
`POST /api/v1/operations/:id/units/:unitId/accept`. Text neu: Operation, Einheit, Startzeit, Link;
die Voice-Zeilen nur, wenn `FLEETPLANNER_VOICE_CLIENT_*` konfiguriert ist — vorher versprach die DM
auch ohne Konfiguration einen "voice client" aus der LiveKit-Zeit.

**Dabei einen echten Fehler gebaut und gefunden:** die erste Fassung holte die Discord-ID mit
`await` **innerhalb** des try-Blocks. `discordUserIdForFleetplannerUser` *wirft* aber, wenn der
Kapitaen nie Discord verknuepft hat (GitHub-/Google-Login) — die Annahme kippte dann mit 409,
obwohl sie in der Datenbank laengst passiert war. Der DB-Integrationstest hat das sofort gezeigt
(`registers a squad, accepts it, and creates seats`: erwartet 200, bekam 409). Jetzt liegt die
komplette Zustellung in einem `void (async () => …)().catch(…)`, und der Test traegt den Grund als
Kommentar.

### 2. Die vier Faehigkeiten sind zurueck

Jeweils Contract → Service → Route → OpenAPI → SPA-Client → Bedienelement → Test:

| Faehigkeit | Endpunkt | Bedienung | Gate |
|---|---|---|---|
| Ressourcenlinks umsortieren | `PUT …/resource-links/order` | Hoch/Runter-Knoepfe pro Zeile im Briefing-Panel | Op-Manager |
| CQB-Auto-Bundle | `POST …/cqb/auto-bundle` | Knopf im CQB-Tab mit Groessenauswahl 2–8 | Operator |
| Squad aufloesen | `DELETE …/cqb-teams/:groupId` | Knopf am Team; Soldaten gehen in den Pool zurueck | Operator |
| Primaereinheit | `PUT`/`DELETE …/primary-unit` | Auswahl unter „Dein Status", sichtbar ab zwei Einheiten | selbst; Operator auch fuer andere |

Die Service-Funktionen kamen aus der Git-Historie zurueck (`reorderResourceLinks`, `bundleSquad`,
`autoBundle`, `unbundle`, `setPrimaryUnit`, `clearPrimaryUnit`) statt neu erfunden zu werden —
fachlich waren sie in Ordnung, ihnen fehlte nur der Aufrufer. `OperationDetail` fuehrt neu
`viewerPrimaryUnitId`, damit die Oberflaeche die eigene Wahl anzeigen kann statt nur zu schreiben.
Sortieren ist bewusst **kein** Drag: Knoepfe funktionieren auch per Tastatur und auf dem Handy.

### 3. Interest-Sync — war schon erledigt

`DiscordEventGoneError` (Discord-Fehlercode 10070) loescht die tote `discordEventId` und nimmt die
Operation aus dem Poll; seit `e0ff975` auf Produktion. Nur die Doku hinkte hinterher. Queued-Eintrag
(5) ist damit geschlossen.

### Zwei Testschwaechen nebenbei behoben

- **`serves every handbook/legal slug`** rendert zehn Handbuchseiten in einem `it` und brauchte 4,7s
  von 5s Budget — gruen oder rot je nach Maschinenlast. Jetzt ein Fall pro Slug. Dabei kam heraus,
  dass **`sc-tools` allein ueber 5s braucht**: die Seite holt OpenGraph-Karten von jedem gelisteten
  Werkzeug mit je 5s Abbruch, ohne Netz wartet sie die volle Zeit ab. Der Test stubbt `fetch` jetzt
  und prueft stattdessen den dokumentierten Rueckfall auf die kuratierten Karten.
- **`RateLimiter.reset()`** fuer Tests: anonyme `inject`-Requests teilen sich einen IP-Key, eine
  `describe`-Gruppe verbraucht also das Mutationsbudget der naechsten (die neuen Gate-Tests liefen
  prompt in ein 429). Zuruecksetzen statt sich per Cookie ein eigenes Bucket zu erschleichen — ein
  Cookie haette `requireSessionJson` in die Datenbank geschickt, die diese Tests nie erreichen.

### Doku

Routen-Inventar (126 Routen), `fleetplanner-v1.md` (die vier neuen Endpunkte + `viewerPrimaryUnitId`),
`ARCHITEKTUR.md` (beide Altlasten-Punkte gestrichen), Roadmap und Backlog #2 geschlossen,
Testcheckliste erweitert (DM-Erwartung wieder gueltig, Auto-Buendeln, Aufloesen, Sortieren,
Haupteinheit), beide Changelogs.

### Verifikation

- `unit` **591 gruen** (+10) · `unit:web` **136 gruen** (+3) · `db` **20 gruen**
- Images `fleetplanner` + `fleetplanner-web` gebaut (Typecheck)
- `smoke` gruen; `e2e` **119 gruen, 0 rot** (3 Cover-Specs skippen ohne `--with-cover`)
- `npx knip`: keine neuen Treffer

Noch nicht committed, nicht deployed.

## Completed - 2026-08-22: Deploy `3be2db2` (Dead-Code-Aufraeumen + Legacy-Layer + Doku)

Auf Produktion (LXC 103, `/opt/RDOC-Suite`). Drei Commits von `feat/stream-event` als
Fast-Forward auf `master` gepusht (`6ff2a86..3be2db2`):

| Commit | Inhalt |
|---|---|
| `5a841be` | verwaiste Pakete/Konfiguration, tote Env-Keys, ungenutzte Exporte, knip-Konfiguration |
| `e3f025d` | Legacy-Form-POST-Layer `routes/api.ts` + `@fastify/formbody` raus, Helfer umgezogen |
| `3be2db2` | Doku am Quelltext ausgerichtet |

`docker compose -f docker-compose.prod.yml up -d --build fleetplanner fleetplanner-web
mission-cover` — alle drei Images gebaut, Container neu erzeugt. Prisma: "No pending migrations to
apply" (57 Migrationen, kein Schema-Change in diesem Deploy).

Nachkontrolle:
- `scripts/prod-e2e-readonly.sh` — **ALL CHECKS PASSED** (Auth-Gates, Fehler-Envelope,
  SPA-Bundle gegen `/api/v1`, `/metrics` gesperrt, SSR-Fallback, Legacy-Redirect).
- `/fleetplanner/` 200, `/fleetplanner/api/v1/health` 200, `/fleetplanner/ops` 200.
- Die geloeschte Legacy-Oberflaeche ist auch live weg: `/fleetplanner/api/ships` und
  `/fleetplanner/api/seats/x/unassign` antworten **404**.
- Genau ein CSP-Header.
- Backend-Log sauber, Server lauscht, Prometheus scrapt (`/metrics` 200 intern).

Offen aus diesem Durchgang (nichts davon deploy-blockierend): die Kapitaens-DM beim Annehmen einer
Einheit feuert weiterhin nicht (bewusste Produktentscheidung, Backlog #2), die vier Altfunktionen
ohne v1-Zwilling, und der Interest-Sync, der geloeschte Discord-Events pollt.

## Completed - 2026-08-22 (9): Legacy-Layer `routes/api.ts` geloescht

**Die Pruefung, die der User verlangt hat.** 45 Routen, alle nach demselben Muster: CSRF pruefen,
Rolle pruefen, einen Service rufen, per `opReturnUrl` **zurueckredirecten** — die Form-POST-Aera vor
der SPA. Aufrufer im gesamten Repo: keiner. Nicht die SPA (`api/client.ts` spricht ausschliesslich
`/api/v1`), nicht die E2E-Suite, nicht `web.ts` (nur GETs), nicht die Skripte, nicht nginx. Der
einzige Treffer war ein Inject-Test, der prueft, dass die Routen *registriert sind*.

### Geloescht

- `apps/fleetplanner/src/routes/api.ts` (~1.570 Zeilen) samt Import und `app.register` in `app.ts`.
- `@fastify/formbody` — mit dem Layer verschwand der letzte Konsument von
  `application/x-www-form-urlencoded`. Die schreibende Oberflaeche ist jetzt vollstaendig JSON.
- Elf Service-Funktionen, die nur er rief: `reorderResourceLinks`, `setPrimaryUnit`,
  `clearPrimaryUnit`, `requireOpRole`, `isTemplateVisibility` und die CQB-Helfer `bundleSquad`,
  `assignToSquad`, `reassignSignup`, `autoBundle`, `setSquadSize`, `joinSquad`, `setSquadCarrier`,
  `unbundle`.
- Mitgenommen (Auftrag "2 Mitnehmen"): `renderCover`, `ENGINE_BG_KEY`, `ENGINE_CONFIG_KEY` in
  `apps/mission-cover` — `renderEngineConfig` hat `renderCover` abgeloest. Die fremde uncommittete
  Aenderung in denselben Dateien wurde nicht angefasst. Dazu die aufruferlosen SSR-Helfer
  `visibilityControl` und `visibilityTag` in `web/pages.ts`.

### Umgezogen statt geloescht

`assertRequirementFitsUnit` + `assertUniqueSquadName` → `services/units.ts` (dort wohnt schon
`registerUnit`), `canApproveUnits` → `services/guilds.ts` (direkt neben `effectiveOpRole`). `/api/v1`
importierte sie bis dahin aus dem Legacy-Layer — der einzige Grund, warum die Datei ueberhaupt noch
im Build hing.

### Was fachlich verloren geht — und was nicht

Das manuelle CQB-Buendeln ist laengst vom bedarfsgetriebenen Modell abgeloest: `needs/cqb`
materialisiert die Teams, `/api/v1/…/cqb-teams/*` verwaltet sie (Mitglieder, Traeger, Umbenennen,
Verspaetung), die SPA bedient das vollstaendig. **Vier** Faehigkeiten haben aber keinen v1-Zwilling
und verlieren mit dem Layer ihren letzten Codepfad: Ressourcenlinks umsortieren, CQB-Auto-Bundle,
Squad aufloesen, Primaereinheit setzen. Erreichbar war davon seit dem SPA-Umstieg nichts — als
P4-Punkt in der Roadmap notiert.

### Nebenbefund: die Kapitaens-DM feuert seit Monaten nicht

`sendAcceptedCaptainVoiceDm` haengt an **keinem** Endpunkt. Gerufen hat sie nur der Legacy-Layer;
`/api/v1/operations/:id/units/:unitId/accept` verschickt nichts. Beim Annehmen einer Einheit bekommt
also niemand eine DM — obwohl Backlog, Ueberblick und Testcheckliste sie zusagten. Die Funktion
bleibt **bewusst stehen**, mit Kommentar im Code: sie wieder anzuschliessen (und ihren
Voice-Aera-Text neu zu fassen) ist eine Produktentscheidung, kein Aufraeumen. Backlog #2, Roadmap
und Testcheckliste sagen jetzt den Ist-Zustand. Die Sitzzuweisungs-DM ist nicht betroffen, die
verschickt `/api/v1` weiterhin.

### Tests

- `app.inject.test.ts`: der Test, der die Legacy-Routen als *vorhanden* pruefte, prueft jetzt, dass
  sie **404** liefern (`/api/seats/:id/unassign`, `/api/ops/:id/status`, `GET /api/ships`).
- `cqb.test.ts` auf die ueberlebende Oberflaeche umgestellt (`placeInSquad`, `renameSquad`),
  `setPrimaryUnit`-Block aus `primaryUnits.test.ts` entfernt.

### Doku

Routen-Inventar (Legacy-Abschnitt raus, "ein API-Layer"), `fleetplanner-v1.md`, `CLAUDE.md` §3
("Zwei API-Layer" → einer), `ARCHITEKTUR.md` (Modulinventar, Entscheidungstabelle, Altlasten),
`security-plan.md` (der offene Punkt "zweite HTTP-Oberflaeche" faellt weg), Roadmap, Backlog #2,
Testcheckliste, CHANGELOG.

### Verifikation

- `./scripts/test-stack.sh unit` — **569 gruen** (40 Dateien; netto -5 durch die entfallenen Tests)
- `./scripts/test-stack.sh unit:web` — **133 gruen**
- `./scripts/test-stack.sh db` — **20 gruen**
- `./scripts/test-stack.sh smoke` — gruen
- `./scripts/test-stack.sh e2e` — **122 gruen, 0 rot**
- Docker-Images `fleetplanner`, `fleetplanner-web`, `mission-cover` gebaut (= Typecheck). Ein
  Fehler kam dabei hoch und wurde gefixt: `TemplateVisibility` wurde noch von `PublishInput`
  gebraucht und ist jetzt modullokal.
- `npx knip` — ein einziger Treffer: die absichtlich stehen gelassene `sendAcceptedCaptainVoiceDm`.

Noch nicht committed, nicht deployed.

## Completed - 2026-08-22 (8): Toter Code entfernt, Doku an den Quelltext gezogen

Auftrag: "aktualisiere die Dokumentation entsprechend am Quelltext, entferne vorher toten code."
Umfang vom User bestaetigt (alle vier Loesch-, alle vier Doc-Buckets).

### Geloescht

**Verwaiste Pakete und Konfiguration**
- `packages/db/` + Root-`prisma/` (Schema + 14 Migrationen) — Bridge/Bot-Schema, kein Consumer.
- Root-`package.json`: `db:generate`/`db:migrate`/`db:studio` + `prisma`/`@prisma/client`-Devdeps.
  `pnpm-lock.yaml` in Docker neu erzeugt (kein lokales pnpm), sonst scheitert
  `pnpm install --frozen-lockfile` im Test-Image.
- Root-`Caddyfile` — proxied `bridge:8787` und `livekit:7880`; die echte Konfiguration ist
  `deploy/caddy-rdoc/Caddyfile`.
- `.env.te`, `scripts/generate-livekit-config.sh`.
- Nicht getrackt, nur Plattenmuell: `packages/shared/`, `msi/`, `nsis/`, `addOns/`, `videos/`.

**Tote Env-Keys** (`config/env.ts`): `RAUMDOCK_GUILD_ID`, `RELAY_BOTS_ADMIN_URL`,
`RELAY_BOTS_ADMIN_SECRET`, `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`. Zod strippt Unbekanntes —
alte `.env`-Dateien brechen nicht.

**Toter Code.** `npx knip` meldete anfangs 46 Dateien und 105 Exporte; das meiste war Fehlalarm,
weil knip die Testdateien nicht als Einstiegspunkte kannte. Jeder Treffer wurde einzeln gegen
Produktivcode, Tests und E2E geprueft. Ergebnis: 21 echte Leichen geloescht (u.a. die SSR-Huelle
`layout()` in `web/render.ts`, `requireGuildRole`, `listOperations`, `searchShips`,
`vehicleFitsInShip`, `getTemplate`/`deleteTemplate`, `createSeats`, `ensureTeamsMaterialized`,
`getCover`, `getCoverByOp`, das nie aufgerufene Toast-Modul, `InfoCard`/`FormSection`/`PageHead`),
bei ~40 weiteren nur das `export` entfernt. Tote Coverage-Ausschluesse (`livekit.ts`, `*voice*`)
aus `vitest.config.ts`.

**`knip.json` repariert:** Testdateien als `entry` je Workspace, CLI-Binaries in `ignoreBinaries`,
der Typ-Barrel `api/types.ts` bewusst ignoriert. Uebrig: drei Treffer in `mission-cover`
(`render.ts`, `prefill.ts` — dort liegt eine fremde, uncommittete Aenderung, angefasst wurde
nichts) und drei Typen, die in exportierten Signaturen stecken.

### Doku

- `README.md`, `CLAUDE.md`, `docs/ARCHITEKTUR.md`, `docs/TESTING.md` (neu: Dead-Code-Gate),
  `docs/ROADMAP.md` (nur noch Offenes), `docs/FLEETPLANNER-BACKLOG.md`,
  `docs/FLEETPLANNER-UEBERBLICK.md`, `docs/privacy.md`, `docs/Testing-Checklist.md` (neu — die alte
  testete Companion-App, Bridge-Admin und LiveKit-PTT), `security-plan.md` (neu — beschrieb
  komplett den entfernten Voice-Stack).
- `docs/api/fleetplanner-route-inventory.md` **aus dem Code neu erzeugt** (186 Routen) statt eines
  Migrationsplans von Juni mit Dateien, die es nicht mehr gibt.
- `docs/api/fleetplanner-v1.md`: `GET /api/v1/docs` gibt es nicht mehr; die Liste "noch nicht in v1"
  war abgearbeitet.
- Alle drei `.env`-Vorlagen gegen `config/env.ts` + Compose neu geschrieben.
- `docker-compose.prod.yml`-Kopfkommentar: beschrieb Traefik auf `10.10.10.97` (= DCCC).
- Archiviert: Polls, Stream-Event, UI-Audit, beide Security-Reviews. Geloescht: Federation-Voice,
  Item-Database, Testbericht 2026-06-08, Mission-Creation-Brainstorm.

**Drei sachliche Fehler in der Doku gefunden und korrigiert:**
1. `PUBLIC_BASE_PATH` ist in Produktion `/fleetplanner` (Compose), nicht `""` wie CLAUDE.md und
   README behaupteten. Caddy strippt das Praefix; der Wert wird nur fuer absolute Links wieder
   angehaengt.
2. Das Zod-Schema **validiert** `PUBLIC_BASE_PATH` nicht (CLAUDE.md behauptete "nur `""` oder mit
   fuehrendem `/`").
3. Die README-Env-Tabelle fuehrte `LOG_LEVEL`, `OAUTH_REDIRECT_URI` und `VOICEBOT_ENCRYPTION_KEY` —
   keine davon existiert im Schema.

### Bewusst nicht angefasst

- **`routes/api.ts`** (45 Form-POST-Routen, ~1.570 Zeilen): kein Client im Repo ruft ihn noch auf,
  jede Funktion existiert unter `/api/v1`. Das Loeschen aendert aber eine oeffentlich erreichbare
  HTTP-Oberflaeche — eigene Entscheidung, jetzt dokumentiert in Routen-Inventar und Security-Plan.
- **`apps/mission-cover/src/services/render.ts` + `prefill.ts`**: dort liegt eine fremde,
  uncommittete Aenderung im Baum (`renderCover`, `ENGINE_BG_KEY`, `ENGINE_CONFIG_KEY` sind tot,
  wurden aber stehen gelassen, um diese Arbeit nicht zu verheddern).
- **`apps/fleetplanner-web/src/api/types.ts`**: 20 ungenutzte Typ-Re-Exporte. Der Barrel spiegelt
  absichtlich das Contract-Paket; jedes Pruning waere Churn beim naechsten Feature.

### Verifikation

- `./scripts/test-stack.sh unit` — **574 gruen**
- `./scripts/test-stack.sh unit:web` — **133 gruen**
- `./scripts/test-stack.sh db` — **20 gruen**
- `docker compose -f docker-compose.test.yml build fleetplanner fleetplanner-web` — beide Images
  gebaut, das ist der Typecheck (`tsc` im Backend, `tsc --noEmit` + `vite build` in der SPA)
- `npx knip` — von 105 auf 6 Treffer, alle bewusst stehen gelassen
- `./scripts/test-stack.sh smoke` — gruen (HTTP-Oberflaeche, genau ein CSP-Header, Auth-Gates,
  Seam weist ein falsches Secret ab)
- `./scripts/test-stack.sh e2e` — **122 gruen, 0 rot** (`19-cover` skippt ohne `--with-cover`)

Damit ist auch die geloeschte SSR-Huelle abgesichert: die Crawler-Dokumente, `calendar.ics` und
`participants.csv` laufen weiter durch `routes/web.ts`.

Noch nicht committed, nicht deployed.

## Completed - 2026-08-22: UI-Audit Feinschliff — die acht offenen Detailpunkte (`c3ea46d`)

Die zehn Schritte aus §15 sind umgesetzt; beim Nachpruefen gegen den Bericht blieben acht
Detailanforderungen offen. Diese acht werden hier abgeraeumt.

1. **§5 Entwuerfe als Filter, nicht als Sprungbutton.** `?status=draft` filtert die Liste auf
   Entwuerfe; der bisherige Sprungknopf (`cal-drafts`) wird zum Filter mit `aria-pressed`.
2. **§5/§8/P2-5 Status- und Badge-Begriffe.** Neues Modul `src/opStatus.ts` als einzige Quelle
   fuer Statuswort, Farbe, Sichtbarkeit und Teilnahmezustand. Die Liste zeigte bisher die rohen
   Enums (`open`, `private`), Kalender und Agenda deutsche Labels. Die Listenkachel bekommt
   ausserdem die im Audit geforderte Informationsreihenfolge: Status -> Titel -> Datum ->
   Server -> Ort -> Belegung -> Sekundaeraktion.
3. **§10 Vorlagenpicker als echter Dialog.** Escape, Fokusfalle, Rueckfokus auf den ausloesenden
   Knopf, `aria-modal` und `aria-labelledby`.
4. **§9 Badges mit zugaenglichem Label.** Die nackten Zahlen an den Konsolen-Tabs sagen jetzt,
   was sie zaehlen ("3 offene Fragen"), per `aria-label` und `title`.
5. **§9 Begriffsregeln.** "Flotte & Board" heisst in der Gruppe *Flotte* nur noch "Board" (der
   Bericht kritisiert genau die Doppelung neben "Verbaende"), "Commanders" -> "Kommandanten",
   "Admin" -> "Status, Vorlage & Serie". "Voice" bleibt: so heisst die Funktion im Produkt
   (Subraum) und in Discord.
6. **§6 empfohlenes URL-Modell zusaetzlich akzeptieren.** `?mode=manage&section=…&sub=…` loest
   auf denselben Tab auf wie `?op=`; kanonisch bleibt `?op=<leaf>`.
7. **§2 Rolle im Seitenkopf.** Die vier Serverseiten nennen neben dem Server auch die eigene
   Rolle darin (Fleetoperator / Crew).
8. **§12 breite Arbeitskarten.** Das Flotten-Board der Detailseite stand auf
   `minmax(500px, 1fr)` und zog damit auf dem Handy den Viewport auf — jetzt
   `minmax(min(100%, 500px), 1fr)`.

Dazu ein Akzeptanzkriterium aus §14, das noch nicht abgedeckt war: **Legacy-Redirects behalten
Query und Hash.** `/calendar`, `/profile`, `/account`, `/feedback` und die Dokument-Redirects
haben sie bisher verworfen.

Bewahrt: alle Testids, alle Routen, `?op=`-Deeplinks, Rollen-Gates.

Tests: Erweiterung von `src/test/ops-views.test.tsx` (Entwurfsfilter, Redirect-Query,
URL-Aliase, Badge-Labels, Serverkontext), `src/test/cards.test.tsx` (Statusbegriffe) und
`src/test/wizard.test.tsx` (Dialogverhalten).

Status: committed in `c3ea46d` (Branch `feat/stream-event`), noch nicht deployed.

Ergebnis (2026-08-22):
- `./scripts/test-stack.sh unit:web` — 131 gruen (+10).
- `./scripts/test-stack.sh unit` (Backend) — 572 gruen.
- `./scripts/test-stack.sh e2e` — 119 gruen, weiterhin nur `19-cover` rot (opt-in Service
  `mission-cover`, `--profile cover`).
- `tsc --noEmit` fuer die SPA im Test-Image: sauber.

Damit ist der Bericht `docs/UI-UX-FUNKTIONS-AUDIT-CLAUDE-OPUS.md` vollstaendig abgearbeitet —
die zehn Schritte aus §15 und die Detailanforderungen aus §2, §5, §6, §9, §10, §12 und §14.
Eine bewusste Abweichung bleibt: kanonisch ist `?op=<leaf>` statt des in §6 vorgeschlagenen
`?mode/section/sub`; die vorgeschlagene Form wird zusaetzlich akzeptiert.

## Queued / Planned Step - 2026-08-22 (5): Interest-Sync haengt an geloeschten Discord-Events

Auf Produktion protokolliert der Interest-Sync alle fuenf Minuten Stacktraces:
`Discord scheduled-event users fetch failed (404): {"message": "Unknown Guild Scheduled Event",
"code": 10070}` — fuer mehrere Ops, deren Discord-Event geloescht wurde. Der Poll versucht es
endlos weiter, weil nichts die tote `discordEventId` aufraeumt.

1. `listScheduledEventUsers` wirft bei Discord-Code **10070** einen typisierten
   `DiscordEventGoneError` statt eines generischen `Error` mit Textnachricht.
2. `runInterestSync` faengt genau den ab, setzt `operation.discordEventId = null` und loggt
   **eine** Info-Zeile. Die Op faellt damit beim naechsten Tick aus der Abfrage.
3. Bewusst NICHT aufgeraeumt wird bei **10004** (Unknown Guild) oder anderen 404ern: da kann das
   Event noch existieren und nur der Bot den Zugriff verloren haben — die Verknuepfung zu loeschen
   waere dann Datenverlust. Solche Faelle bleiben eine Fehlerzeile.

Tests: Ergaenzung von `src/__tests__/services/eventInterest.test.ts` (10070 raeumt auf und laesst
die uebrigen Ops weiterlaufen; 10004 raeumt nicht auf).

Ergebnis: Backend 574 gruen, `tsc --noEmit` sauber, `e2e` 119 gruen (30-discord-events und
33-discord-interest gezielt nachgefahren).

## Queued / Planned Step - 2026-08-22 (6): `19-cover` — der Test war rot, nicht das Feature

Befund: **kein Produktbug.** Der Test-Stack konfiguriert das Backend auf
`MISSIONCOVER_SERVICE_URL=http://mission-cover:3300`, startet den Dienst aber nicht — er haengt
am Compose-Profil `cover` (grosses Chromium-Image). Ergebnis: `serviceConfigured()` meldet true,
die Oberflaeche bietet "Generieren" an, der Aufruf laeuft ins Leere und der Test wartet 60
Sekunden auf ein Bild, das nie kommt. Mit gestartetem Dienst sind alle drei Cover-Tests gruen
(lokal verifiziert 2026-08-22).

Auch geprueft und in Ordnung: faellt der Dienst aus, antwortet
`POST /api/v1/operations/:id/cover/generate` mit 502 + `Cover render failed.` und schreibt eine
Logzeile. Das ist ehrliches Degradieren, kein Fix noetig.

Gefixt wird also die Testerzaehlung:

1. `scripts/test-stack.sh up --with-cover` startet den Dienst mit und wartet auf seine Health;
   `all --with-cover` reicht das durch. Ohne Flag bleibt alles wie bisher (kein 800-MB-Image
   fuer jeden, der nur die Navigation testet).
2. `e2e/tests/19-cover.spec.ts` **prueft den Dienst und ueberspringt mit Begruendung**, statt in
   einen nichtssagenden Timeout zu laufen. Wer die Cover-Tests wirklich fahren will, sieht in der
   Skip-Meldung, welches Kommando fehlt.
3. `docs/TESTING.md`: Flag dokumentiert, und der Satz "Cover ist opt-in" steht dort, wo man ihn
   sucht — bei den vier Ebenen, nicht nur in der Ports-Tabelle.

Ergebnis (2026-08-22), beide Richtungen verifiziert:
- Dienst gestoppt -> `19-cover` meldet 3 skipped mit dem Startkommando in der Meldung.
- Dienst gestartet -> 3 passed.
- `up --with-cover` baut, startet und wartet korrekt; ohne Flag warnt `up`.
- Volle E2E-Suite mit Renderer: **122 passed, 0 failed** — erstmals komplett gruen.

## Queued / Planned Step - 2026-08-22 (7): Mission-Cover — Positionierung und RDOC-Standardtexte

Befund nach dem Rendern aller vier Presets in allen vier Formaten (16 PNGs, angesehen):

1. **Jedes Format ausser 16:9 exportiert die Editor-Oberflaeche mit.** `render.ts` fotografiert
   `#mission-cover-canvas`; das Element ist `width:100%` mit `maxWidth` und `aspectRatio`, haengt
   also am Layout des Editors. Im Hochformat-Viewport (9:16 -> 620x1040) ist die Canvas hoeher
   als das Fenster, Playwright scrollt beim Element-Screenshot, und die sticky Editor-Leisten
   rutschen ins Bild. Ergebnis: halbes Cover, darunter "PRESETS & SCHRIFT", "COVER EXPORTIEREN".
   Fix: fuer den Export wird die Canvas per injiziertem CSS auf exakt WxH fixiert
   (`position:fixed`, `top/left:0`, kein Transform, kein Rahmen) und alles andere ausgeblendet.
   Der Export haengt damit nicht mehr am responsiven Verhalten des Editors.
2. **Badges verzerren ausserhalb von 16:9.** Breite kommt aus `badgeSize/1200`, Hoehe aus
   `badgeSize/675` — zwei verschiedene Bezugsgroessen. In 9:16 wird aus dem quadratischen Badge
   ein 34x106-Rechteck. Fix: Breite in Prozent, Hoehe ueber `aspect-ratio: 1`.
3. **Badges liegen im Header.** Standardposition y=90 (13 % von 675) schneidet die Zeile
   "MISSION DOSSIER >>>". Fix: neue Standardpositionen unterhalb der Kopfzeile.
4. **QR-Code ueberdeckt den Fusstext** und liegt in schmalen Formaten teilweise ausserhalb der
   Canvas (er ist 80x80 CSS-Pixel unabhaengig von der Canvasbreite, die Position aber prozentual).
   Fix: formatabhaengige Standardposition, die den QR innerhalb der Flaeche und ueber dem
   Fussbereich haelt.
5. **Zeilenumbrueche im Zieltext gehen verloren.** `EditableText` rendert in einem `<span>` ohne
   `white-space`, also wird aus der ASSETS-Liste ein Fliesstext. Fix: `pre-line` im
   Multiline-Modus.

**Standardtexte:** `securityText` steht auf `"CCO SPECIAL OPERATIONS COMMAND // VI5E TASK FORCE"`,
`dossierLabel` auf `"MISSION DOSSIER >>>"`. Beides sind Platzhalter aus dem Ursprungswerkzeug und
werden auf RDOC gedreht.

**Nicht angefasst:** die Autoren-Credits auf Vi5E (`AUTHOR_CREDIT` in `schema.ts`, Links im
Editor-Fuss, Nennung in beiden READMEs). Das ist die Urheberangabe der Engine, nicht ein
Platzhaltertext — die gegen "RDOC" zu tauschen waere eine falsche Zuschreibung. Der Punkt geht
zurueck an den User.

## Completed - 2026-08-22: E2E-Test-Login-Backdoor auf Produktion geschlossen

Der Fleetplanner loggte beim Start `E2E test-login seam ENABLED`. Auf LXC 103 waren in `.env`
**zwei** Dinge gesetzt: `E2E_TEST_LOGIN_SECRET` und `E2E_ALLOW_IN_PROD=1` — letzteres ist der
explizite Opt-in, ohne den sich der Seam in Produktion selbst deaktiviert
([routes/e2eAuth.ts](apps/fleetplanner/src/routes/e2eAuth.ts)). Wer das Secret kannte, konnte
sich ohne Discord-OAuth als synthetischer `e2e-*`-Nutzer anmelden.

Beide Zeilen aus `.env` entfernt (Backup `/opt/RDOC-Suite/.env.bak.20260822-121158`, root-only),
`fleetplanner` mit `--force-recreate` neu gestartet.

Verifikation:
- Startlog enthaelt keine `E2E`-Zeile mehr; Server lauscht normal.
- `POST /fleetplanner/e2e/cleanup` und `/fleetplanner/e2e/seed-ships` von aussen: **404** (die
  Routen werden gar nicht mehr registriert).
- `scripts/prod-e2e-readonly.sh`: ALL CHECKS PASSED.

Folge fuer die Testsuite: E2E gegen die Live-Instanz geht bis auf Weiteres nicht mehr — das ist
Absicht. Der lokale Docker-Stack ist davon unberuehrt und bleibt der Standardweg
([docs/TESTING.md](docs/TESTING.md)).

Nebenbefund (nicht angefasst): das Interest-Sync protokolliert im Minutentakt
`Discord scheduled-event users fetch failed (404) — Unknown Guild Scheduled Event` fuer mehrere
Ops, deren Discord-Event geloescht wurde. Fuellt das Log mit Stacktraces; gehoert als eigener
Fix behandelt (verwaiste `discordEventId` erkennen und die Op aus dem Sync nehmen).

## Completed - 2026-08-22: Deploy `0ae079f` (IA-Ueberhaul + Audit-Feinschliff + Review-Fixes)

`master` per Fast-Forward von `c7f164d` auf `0ae079f` gezogen (der Branch `feat/stream-event`
enthielt alles), gepusht, auf LXC 103 `git pull` und
`docker compose -f docker-compose.prod.yml up -d --build fleetplanner fleetplanner-web`.

- Prisma: "No pending migrations to apply" — kein Schema-Wechsel in diesem Deploy.
- Beide Container laufen, Backend lauscht auf :3200.
- `scripts/prod-e2e-readonly.sh` gegen https://suite.raumdock.org: ALL CHECKS PASSED.
- Stichprobe der neuen Pfade unter dem echten Base-Path: `/fleetplanner/operationen?view=liste`,
  `/fleetplanner/templates`, `/fleetplanner/ops/new`, `/fleetplanner/calendar?typ=combat` — alle 200.

**Offen und sicherheitsrelevant:** der Fleetplanner loggt beim Start
`E2E test-login seam ENABLED`. Auf der Produktionsinstanz ist also `E2E_TEST_LOGIN_SECRET`
weiterhin gesetzt — die Test-Login-Backdoor (nur synthetische `e2e-*`-Nutzer) steht offen. Laut
`docs/TESTING.md` gehoert sie nach einem Lauf entfernt. Nicht von diesem Deploy verursacht.

## Completed - 2026-08-22: Review-Findings zur IA-Ueberarbeitung abgearbeitet

Externes Review der IA-Arbeit, acht Findings, alle im Code bestaetigt und behoben.

**P1 — ungueltiger `?guild=` loeste einen State-Zyklus aus.** Ein Deep Link auf eine fremde oder
geloeschte Guild wurde ungeprueft uebernommen; die Fallback-Logik setzte danach wieder eine
zulaessige, worauf der URL-Effekt erneut die ungueltige uebernahm — Endlosschleife aus
State-Updates. Jetzt wird `?guild=` gegen die Mitgliedschaften geprueft (erst nachdem die Session
geladen ist, sonst wuerde ein Deep Link vor dem Eintreffen der Daten verworfen), und die URL wird
auf den tatsaechlich gezeigten Server kanonisiert — auch dann, wenn eine Seite auf eine andere
Guild einengen musste. Der abgelehnte Link wird benannt statt stillschweigend ersetzt
(`server-scope-unknown`, Audit §11).

**P1 — "Neue Operation" wurde der falschen Zielgruppe angeboten.** `PRIMARY_ACTION` war nur mit
`auth: true` geschuetzt, jedes eingeloggte Crew-Mitglied sah die Aktion und lief in den Gate des
Wizards. Jetzt `needsManagedGuild: true`. Der Test, der das falsche Verhalten festgeschrieben
hatte, prueft nun das richtige.

**P2 — `/templates` war fuer Gaeste und Crew im Hauptmenue**, obwohl nur Operatoren Vorlagen
anwenden koennen. Gleiches Gate.

**P2 — Arbeitsbereiche waren fachlich falsch geschnitten.** Nach der Zielstruktur des Audits (§6):
Fragen gehoeren zu *Planung*, Kommandanten zu *Kommunikation*. War genau andersherum.

**P2 — Bedarfe waren nicht auffindbar** (der Editor haing unten am Board und an CQB). Eigener Tab
"Bedarfe" in der Gruppe Flotte; `?op=needs` zeigt jetzt darauf statt auf das Board.

**P2 — Tab hiess "Status, Vorlage & Serie", enthielt aber nur Vorlage und Serie** (der Status
steht dauerhaft ueber allen Tabs). Heisst jetzt "Vorlage & Serie".

**P2 — veraltete absolute Links** `/fleetplanner/ops/:id/manage?tab=…` im nicht eingebetteten
OperatorPanel: Produktion laeuft ohne diesen Prefix. Sind jetzt Router-Links auf `?op=` mit den
aktuellen Begriffen.

**P3 — zwei konkurrierende Tab-Ebenen** zeigten beide auf dasselbe Panel. Die Arbeitsbereiche sind
jetzt eine Toolbar mit `aria-pressed`; echte Tabs sind nur noch die Unterpunkte.

Dazu die Hygiene-Punkte aus dem Review: die Testsuite hat **keine unbehandelten Requests** mehr
(Default-Handler fuer `changelog/unseen`, `public/orgs`, `hangar`, `content/:slug`,
`guilds/:id/partnerships`, `operations/:id/operator`) und **keine React-Style-Warnungen**
(Shorthand/Longhand-Mischung bei `border`). Neue Tests fuer beide P1-Faelle.

Ergebnis: `unit:web` 133 gruen, Backend 572 gruen, `e2e` 119 gruen (weiterhin nur `19-cover`,
opt-in Service), `tsc --noEmit` sauber.

## Completed - 2026-08-22: "Needs sighting" aus der Roadmap entfernt

Der Eintrag "silentknight: Paul Content nachliefern" war Unsinn (User 2026-08-22) und ist raus.
Damit blieb in "Needs sighting / clarification" nur noch die laengst aufgeloeste "Vi5E
Tools"-Zeile stehen — der Abschnitt faellt komplett weg. Die Roadmap ist forward-looking;
Aufgeloestes gehoert in Changelog und Mergelog, nicht in eine Sichtungsliste.

## Completed - 2026-08-22: Testsuite der SPA laeuft in Docker (`0c1bbe9`)

`./scripts/test-stack.sh unit:web` baut `tests/Dockerfile.web-unit` und faehrt die
vitest+jsdom+msw-Suite der SPA im Container — bis dahin ging das nur mit einem gesunden lokalen
pnpm-Store, und genau der ist im Zweifel nicht von einem echten Testfehler zu unterscheiden. Das
Image baut vorher `@rdoc-suite/fleetplanner-contracts` neu, weil die SPA ihre Typen aus `dist`
zieht. `all` faehrt jetzt beide Unit-Suiten.

## Completed - 2026-08-22: UI-Audit Schritte 6 + 9 — Kartentypen und Responsive (`c5d77ca`)

**6. Kartentypen.** `fpw-card` ist heute Sammelbegriff fuer klickbare Objektkachel,
Auswahlkachel, Statuspanel, Formularcontainer, Tabelle und Verwaltungssektion — 27 Fundstellen,
sechs verschiedene Erwartungen. Neue, wiederverwendbare Bausteine in
[components/ui.tsx](apps/fleetplanner-web/src/components/ui.tsx) plus CSS-Klassen in
`styles.css`, jeweils mit `data-card="…"` zur Pruefbarkeit:

| Baustein | Regel |
|---|---|
| `ObjectTile` | ganze Kachel oeffnet genau EIN Primaerziel, sichtbarer Fokusring, Kindaktionen loesen sie nicht mit aus |
| `ChoiceTile` | Auswahlzustand ueber `aria-pressed`, kein Navigationsziel |
| `InfoCard` | nicht klickbar, kein Hover-/Pointer-Verhalten |
| `WorkCard` | lokale Aktionen im Inneren, die Karte selbst ist kein Ziel |
| `FormSection` | Ueberschrift, Beschreibung, Felder, Aktionen am Ende |
| `DangerZone` | destruktive Aktionen, raeumlich abgesetzt, nie mit Routine gemischt |

Migriert werden Operations-, Umfrage- und Server-Kacheln (Objekt), Missionstyp / Sichtbarkeit /
Schiffsbedarf im Wizard und im Eckdaten-Formular (Auswahl), Roadmap- und Statuspanels (Info),
Vorlagen, Bedarfe und Partnerzeilen (Arbeit), die Einstellungs- und Profil-Sektionen (Formular)
sowie Operation loeschen, Umfrage loeschen und Server entfernen (Gefahr).

**9. Responsive.** Tabellen (Schiffsdatenbank, Org-Flotte) bekommen kontrolliertes horizontales
Scrollen mit fixierter erster Spalte statt eines ueberlaufenden Layouts; breite Arbeitskarten
duerfen auf schmalen Viewports nicht mehr horizontal ueberlaufen; die Handbuch-Navigation wird
mobil zum Inhaltsmenue statt zur zweiten permanenten Sidebar.

Bewahrt: alle Testids, alle Aktionen, alle Ziele. Reine Struktur- und Semantikarbeit, kein
Brandkit — die Bausteine benutzen dieselben Tokens wie die Karten vorher.

Tests: `src/test/cards.test.tsx` (Kartenregeln: ein Primaerziel, Sekundaeraktion navigiert nicht,
Auswahlzustand, Info-Karte nicht klickbar) und Ergaenzungen in
`e2e/tests/03-surfaces.spec.ts` fuer die mobilen Tabellen und die Handbuch-Navigation.

Status: committed in `c5d77ca` (Branch `feat/stream-event`), noch nicht deployed.

Ergebnis (2026-08-22):
- `./scripts/test-stack.sh unit:web` — 121 gruen.
- `./scripts/test-stack.sh unit` (Backend) — 572 gruen.
- `./scripts/test-stack.sh e2e` — 119 gruen, weiterhin nur `19-cover` rot (braucht den opt-in
  Service `mission-cover`, `--profile cover`).
- `tsc --noEmit` fuer die SPA im Test-Image: sauber.

Bewusste Grenze bei der Kartenmigration: Objekt-, Auswahl- und Gefahrenkarten sind auf die neuen
Komponenten umgestellt; Info-, Arbeits- und Formularkarten behalten ihr Markup und bekommen nur
das `data-card`-Attribut. Ein Umbau ihrer Ueberschriften auf `FormSection` waere eine optische
Aenderung gewesen — und die war ausdruecklich nicht Auftrag.

Damit sind alle zehn Schritte des Implementierungsauftrags aus
`docs/UI-UX-FUNKTIONS-AUDIT-CLAUDE-OPUS.md` abgearbeitet.

## Completed - 2026-08-22: rote SPA-Tests + UI-Audit Schritt 4-Rest (`c5d77ca`)

Zwei Teile.

**A. Die 6 roten Tests in `apps/fleetplanner-web/src/test/app.test.tsx` gruen bekommen.**
Alle stammen aus der IA-Arbeit vom 2026-08-21, keiner ist ein Produktfehler:

1. + 2. `Overview > guest` / `authenticated`: `opSummaryFixture.scheduledAt` steht fest auf
   2026-06-20 und liegt damit in der Vergangenheit — Agenda und Liste blenden es aus. Fixture
   auf ein relatives Datum (heute 23:59) umstellen, wie es die Kalender-Tests schon machen.
3. + 6. `Op detail 401` / `Login page`: jsdom meldet `navigator.language = "en-US"`, die Suite
   behauptet aber deutsche Strings. Locale im Test-Setup deterministisch auf Deutsch pinnen.
4. `operator panel`: seit die Konsole in der Detailseite lebt, steht eine anstehende Einheit
   zweimal im DOM (oeffentliche Flotten-Lane + Operator-Triage) — das ist so gewollt, der Test
   muss `findAllByText` benutzen.
5. `stops a recurring series`: `stopSeries()` fragt `window.confirm`, das in jsdom nichts
   zurueckgibt. Test stubbt `confirm` wie der Delete-Test.

**B. UI-Audit Schritt 4-Rest — URL-Zustand und echte Tab-Semantik.**
`?view=` existiert bereits ([CalendarPage.tsx](apps/fleetplanner-web/src/pages/CalendarPage.tsx));
offen sind:

1. Filter in die URL: Typ (`typ`), Stream (`stream`), vergangene Ops (`past`), Monat (`m`) und
   ausgewaehlter Tag (`d`). Reload, Deep Link und Browser-Zurueck reproduzieren die Ansicht.
2. Ansichtswechsel als echter Tablist (`role="tablist"`/`role="tab"`/`aria-selected`,
   Pfeiltasten, Home/End) statt loser Buttons.
3. Streamfilter als benannte Auswahl "Alle / Nur Streams / Ohne Streams" statt
   Drei-Zustands-Knopf mit wechselndem Text.
4. Mobile: "Kalender" sichtbar deaktiviert mit Begruendung statt stiller Umwandlung in Agenda.
5. Leerer Zustand nennt die aktiven Filter und bietet "Filter zuruecksetzen".
6. Dieselbe Tab-Semantik fuer Konto, Rechtliches, Handbuch-Navigation und die Operator-Konsole
   (dort fehlen `tablist`-Rolle, `aria-controls` und Pfeiltasten-Navigation).

Bewahrt: alle Testids, `?view=`-Werte inkl. `kalender`, `/calendar`-Redirect, Rollen-Gates.

Tests: `src/test/ops-views.test.tsx` (URL-Filter, Tastatur-Tabs, leerer Zustand) plus
Erweiterung von `e2e/tests/07-calendar-overview.spec.ts`.

Status: committed in `c5d77ca` (Branch `feat/stream-event`), noch nicht deployed.

Ergebnis (2026-08-22):
- `./scripts/test-stack.sh unit:web` — 115 gruen, 0 rot (vorher 6 rot).
- `./scripts/test-stack.sh unit` (Backend) — 572 gruen.
- `./scripts/test-stack.sh e2e` — 118 gruen, weiterhin nur `19-cover` rot (braucht den opt-in
  Service `mission-cover`, `--profile cover`).
- `tsc --noEmit` fuer die SPA im Test-Image: sauber.

Nicht in diesem Schritt (Audit-Reihenfolge 6 und 9, weiterhin offen): die Kartentypen
(Objekt-/Auswahl-/Info-/Arbeits-/Formular-/Gefahrenkarte) und die responsiven Loesungen fuer
Tabellen, breite Flotten-Karten und die Handbuch-Navigation auf schmalen Bildschirmen.

## Completed - 2026-08-22: UI-Audit P0-Rest — Drag-and-drop + Wizard (`c5d77ca`)

Status: committed in `c5d77ca` (Branch `feat/stream-event`), noch nicht deployed.

Auftrag aus `docs/UI-UX-FUNKTIONS-AUDIT-CLAUDE-OPUS.md`, Schritte 7 und 8 (P0 5 + 6). Nur
Interaktionslogik, kein Brandkit — ausschliesslich bestehende Tokens/Klassen.

**7. Drag-and-drop haerten** (`components/OperatorPanel.tsx`)
1. Zustandsmodell nach 7.2: Ruhend (sichtbarer Griff + Hinweis), Aufgenommen, ueber gueltigem Ziel
   ("<Person> auf <Sitz> setzen"), ueber ungueltigem Ziel (Grund statt Stille), Speichern
   (Pending am Sitz, weitere Aktion gesperrt), Erfolg, Fehler (Rollback + Meldung am Sitz), Abbruch.
2. Pflichtalternativen nach 7.3: Klickweg "Einteilen" -> Sitz bleibt; Sitze werden echte
   Tastaturziele (`role=button`, `tabIndex`, Enter/Space); Escape bricht Platzier-/Dragmodus ab;
   `aria-live`-Region meldet jeden Zustandswechsel; Touch nutzt den Auswahlmodus (HTML5-Drag bleibt
   reine Beschleunigung).
3. Gruppierungsregeln nach 7.4: belegte/deaktivierte Sitze sind keine Ziele und sagen warum;
   Kapitaenssitze sind als solche gekennzeichnet; bereits eingeteilte Personen unterscheiden
   "Verschieben" von "zusaetzlich einteilen"; Partner-Herkunft steht auch an der Flexibel-Liste.
4. Keine neuen Drops: anstehende Einheiten bleiben ueber "Annehmen" (fachliche Grenze aus 7.1).

**8. Wizard** (`pages/WizardPage.tsx`)
1. "Weiter" validiert die aktuelle Stufe, fokussiert das erste fehlerhafte Feld, meldet den Fehler.
2. Schrittsprung nur zu erreichbaren Stufen (alle vorherigen Pflichtstufen gueltig), Rest
   `aria-disabled` mit Begruendung.
3. Zusammenfassung + Pruefen-Liste sind Buttons zum jeweiligen Schritt.
4. Verlustschutz: Entwurf in `localStorage` (Wiederherstellen-Hinweis + "Verwerfen") plus
   `beforeunload`-Warnung, solange etwas eingegeben und noch nichts erstellt ist.
5. Post-Create ist eine Entscheidung: "Operation oeffnen" oder "Cover & Freigabe ergaenzen"
   (Panels erst nach Wahl). `wiz-to-op` bleibt als Testid erhalten.
6. Schrittnamen nach Nutzerziel: Eckdaten / Briefing / Treffpunkt & Freigabe / Bedarf / Pruefen /
   Erstellen & Teilen.

Bewahrt: alle Testids (`op-target-*`, `op-pick-*`, `wiz-step-*`, `wiz-next`, `wiz-create`,
`wiz-to-op`), alle API-Aufrufe, Rollen-Gates, Redirects. Backend unveraendert.

Tests: neue `src/test/board-dnd.test.tsx` + `src/test/wizard.test.tsx` (Akzeptanzkriterien aus
Audit 14 "Drag-and-drop" und "Wizard"), Ergaenzungen in `e2e/tests/13-wizard-full.spec.ts` und
`e2e/tests/21-board.spec.ts`.

Ergebnis (2026-08-22):
- `./scripts/test-stack.sh unit:web` — 98 gruen, darunter die 19 neuen. Die 6 verbleibenden
  Fehler liegen alle in `src/test/app.test.tsx` und stammen aus der IA-Arbeit vom 2026-08-21
  (Overview-Karten, Login-CTA, 401-Zustand, doppeltes "Hammerhead", `manage-notice` bei
  recurrence/stop) — nicht aus dieser Aenderung.
- `./scripts/test-stack.sh e2e` — 116 gruen, 1 rot: `19-cover` braucht den opt-in Service
  `mission-cover` (`--profile cover`), der im Standard-Stack nicht laeuft.
- `tsc --noEmit` fuer die SPA im Test-Image: sauber.


## Completed - 2026-08-21: Informationsarchitektur + Menuefuehrung (nur IA, kein Brandkit) (`c5d77ca`)

Auftrag: ausschliesslich Informationsarchitektur und Menuefuehrung ueberarbeiten. Brandkit und
visuelles Erscheinungsbild bleiben unveraendert - neue Struktur benutzt ausschliesslich bestehende
Klassen und Tokens (`.nav-group`, `.nav-item`, `--dim2`, MONO ...).

1. **"Neue Operation" ist eine Aktion, kein Hauptmenuepunkt.** Raus aus `NAV_GROUPS`, rein als
   `PRIMARY_ACTION` ueber der Gruppenliste (Sidebar + Mobile), gleiche Auth-Regel.
2. **`/ops/*` gehoert zu "Operationen".** `NavItem.match` traegt zusaetzliche Prefixe; `bestMatch`
   beruecksichtigt sie. `/ops/:id`, `/ops/new`, `/calendar` markieren jetzt "Operationen".
3. **Mobile Navigation = Desktop-Navigation.** Das flache `<select>` faellt weg; stattdessen ein
   Drawer mit denselben Gruppen, denselben Gates und derselben Aktion.
4. **Persistenter Serverkontext.** Neuer `ServerContextProvider` (`src/serverContext.tsx`):
   aktive Guild in `localStorage` + `?guild=`-Query. Org-Flotte, Server-Einstellungen,
   Partnerschaften und Diagnose haengen sichtbar an dieser Auswahl (Picker in der Sidebar-Gruppe,
   Guild-Query an jedem serverbezogenen Link, `useGuildSelection` in den vier Seiten).
5. **Feedback raus aus "Konto"**, rein in die Hilfe-Gruppe. Route `/konto/feedback` bleibt.
6. **API-Doku raus aus der Primaernavigation** -> Entwickler-/Footer-Bereich der Sidebar.
7. **`/templates` unter "Operationen"** sichtbar gemacht (war Route ohne Menuepunkt).
8. **Operator-Konsole: 9 Tabs -> 4 fachliche Bereiche** (Flotte / Planung / Kommunikation /
   Verwaltung) mit Unter-Tabs. Aktiver Tab steht in der URL (`?op=<leaf>`, Push statt State), damit
   Reload, Deep Link und Browser-Zurueck funktionieren. Alte `?op=`-Deeplinks bleiben gueltig.
9. **Praezisere Labels**: "Discord-Server", "Server-Einstellungen", "Schiffsdatenbank" (die Seite
   ist die Datenbank mit Hangar-Schnellaufnahme, nicht "Meine Schiffe").
10. **Breadcrumbs / Ruecksprung** auf Detail- und Unterseiten (Op-Detail, Wizard, Umfragen,
    Vorlagen, die vier Serverseiten, Konto, Handbuch, Rechtliches, API-Doku, System).

Bewahrt: alle bestehenden Routen (Redirects unveraendert), Rollenpruefungen serverseitig
unangetastet, `nav-<to>`- und `manage-tab-<key>`-Testids stabil.

Tests: neue `src/test/nav.test.tsx` (aktive Menuepunkte, rollenabhaengige Sichtbarkeit,
Serverkontext, Mobile-Navigation, URL-Tabs) plus Anpassung der Konsolen-Tests auf Deep-Link-Einstieg.

**Nebenbefund: die SPA-Unit-Suite hatte gar keinen Docker-Pfad.** `test-stack.sh unit` baut nur
`@rdoc-suite/fleetplanner`; `@rdoc-suite/fleetplanner-web` lief nur mit gesundem lokalen pnpm-Store.
Neu: `tests/Dockerfile.web-unit`, Compose-Service `web-unit-tests`, Target
`./scripts/test-stack.sh unit:web` (auch Teil von `all`), dokumentiert in `docs/TESTING.md`.

**Messergebnisse (2026-08-22, lokaler Docker-Stack):**

| Suite | Ergebnis |
|---|---|
| Backend-Unit (`unit`) | 572 gruen |
| SPA-Unit (`unit:web`) | 79 gruen / 6 rot |
| SPA-Typecheck (`tsc --noEmit`) | sauber |
| E2E (`e2e`) | 114 gruen / 1 rot |

Die **6 roten SPA-Tests sind Altbestand**, kein Regress: derselbe Lauf gegen HEAD (`c7f164d`, per
Worktree gebaut) liefert exakt dieselben 6 Fehler bei 55 gruenen — die 24 neuen IA-Tests laufen alle
durch. Ursachen (unangetastet, eigener Schritt): `Overview`-Tests haengen an einer Fixture mit
Datum 2026-06-20, das inzwischen Vergangenheit ist und darum aus der Standardliste faellt;
`Login page` erwartet einen Text, der nicht mehr so lautet; `manage-notice` in
"stops a recurring series"; "Found multiple elements: Hammerhead". Dazu ein fehlender
`GET /changelog/unseen`-Handler in `src/test/handlers.ts`, der jeden angemeldeten Test anschreit.
Der eine rote E2E-Test ist `19-cover` und braucht den `cover`-Profile-Service (mission-cover), der
bewusst nicht Teil von `up` ist.


## Completed - 2026-08-13: Startseite auf volle Breite + Voice-App heisst Subraum

**Breite.** Der User hat markiert, dass rechts neben dem Org-Panel viel Platz leer bleibt. Gemessen
auf einem 1856-px-Fenster: `.app-content` ist 1600 breit, die Startseite deckelte sich selbst auf
1080 — **488 px ungenutzt**. Der Deckel steht jetzt auf 1600. Ergebnis (gemessen ueber mehrere
Breiten):

| Viewport | Seite | Luecke rechts | Funktionsspalten | Panel |
|---|---|---|---|---|
| 1856 | 1536 | 32 (Shell-Padding) | 4 | rechte Spalte |
| 1440 | 1120 | 32 | 3 | rechte Spalte |
| 1280 | 960 | 32 | 2 | rechte Spalte |
| 1024 | 704 | 32 | 2 | unter dem Raster |
| 390 | 364 | 13 | 1 | volle Breite |

Kein Seitwaerts-Scrollen in keiner Breite. Fliesstext behaelt seine `ch`-Grenzen, die Zeilenlaenge
aendert sich also nicht.

**Umbenennung.** "RDOC SquadLink" heisst jetzt **Subraum** (subraum.cc). Geaendert wurde nur, was
sichtbar ist: Startseite (de/en), Handbuch (Voice, Add-on-Tabelle, unsignierte Anwendung),
Op-Konsole und Eckdaten-Schalter, SC-Tools-Karte (Ziel jetzt `https://subraum.cc/`), Datenschutz,
ARCHITEKTUR, UEBERBLICK, CLAUDE.md, README.

**Bewusst nicht umbenannt** — das ist der Vertrag mit der App, nicht der Produktname:
`squadlink://connect`, `SQUADLINK_*`, `services/squadLink.ts`, `Operation.squadLinkVoiceEnabled`,
die i18n-Schluessel. `SQUADLINK_WS_URL` zeigt weiter auf `wss://squadlink.raumdock.org/ws`; laut
Mergelog vom 2026-08 antwortet der Host noch. **Offen:** falls Subraum Schema oder Signaling-Host
gewechselt hat, muessen Env und ggf. das Schema nachgezogen werden — geraten wird das nicht.

Beim lokalen Test fiel nebenbei auf, dass der neue Guild-Sweep die zu Testzwecken eingefuegten
Guilds sofort deaktiviert, weil der Discord-Simulator sie nicht kennt. Loesung fuer den Test: die
Guilds zusaetzlich per `POST /__mock/seed` im Simulator anlegen — danach bleiben sie aktiv und der
Sweep zieht sogar den Icon-Hash aus dem Simulator. Der Simulator deckt damit auch diesen Pfad ab.

572 Unit, 115 E2E gruen. Der E2E-Test pinnt den neuen Namen: der Voice-Block muss "Subraum" nennen
und darf "SquadLink" nicht mehr enthalten.

## Completed - 2026-08-13: Server-Icons frisch halten + Used-by-Panel als Seitenspalte

Meldung des Users: das Raumdock-Icon im neuen Panel bleibt leer.

**Ursache** (verifiziert, nicht geraten): `Guild.iconHash` und `Guild.name` werden ausschliesslich in
`installGuild()` geschrieben, also einmal bei der Bot-Installation. Danach nie wieder. Raumdock hat
sein Server-Icon seither gewechselt, der gespeicherte Hash zeigt auf eine 404:

```
404  cdn.discordapp.com/icons/1431307397842079777/410a4ac4….png?size=64   (Das Raumdock)
200  cdn.discordapp.com/icons/389133028531634176/a_e071c9e9….png?size=64  (Hexenwerk)
200  cdn.discordapp.com/icons/770349097433169981/45e819d3….png?size=64    (Voidforge)
```

Nicht die CSP, nicht das Panel — die gespeicherten Daten.

**Fix in drei Teilen:**

1. `fetchGuildPresence()` in `services/discord.ts` gibt Praesenz **und** Guild-Objekt zurueck.
   `sweepGuildPresence` warf den Body bisher weg; jetzt aktualisiert derselbe Aufruf Name und Icon,
   wenn sie sich geaendert haben. Keine zusaetzliche Discord-Anfrage.
2. `startGuildRefreshScheduler` (30 s nach Start, danach alle 6 h). Vorher lief der Sweep nur, wenn
   ein Superadmin `/api/v1/admin/guilds` aufrief — fuer eine oeffentliche Seite viel zu selten.
3. `OrgLogo` auf der Startseite faellt per `onError` auf das neutrale Server-Zeichen zurueck. Ein
   veralteter Hash sieht damit nie wieder nach kaputtem Bild aus.

Beim lokalen Test hat der neue Sweep prompt die drei Fake-Guilds deaktiviert, weil der
Discord-Simulator sie nicht kennt (404 → "absent"). Genau das erwartete Verhalten.

**Panel-Platzierung** (Wunsch des User, mitten im Lauf): das Used-by-Panel steht jetzt als
Seitenspalte rechts neben dem Funktionsraster statt darunter — Cyan-Rahmen, abgesetzter Fond,
`position: sticky`. Auf schmalen Bildschirmen wrappt es unter das Raster; kein Seitwaerts-Scrollen.

Tests: die E2E-Pruefung verlangt jetzt pro Org-Karte ein Zeichen (Icon **oder** Fallback). Bewusst
**keine** Pixelpruefung — die Icons kommen von Discords CDN, und die Suite muss ohne Internet
durchlaufen.

### Nachtrag: warum der Sweep in Prod trotzdem nichts tat

Nach dem Deploy blieb der Hash stehen. Discord liefert per Bot `icon=eec7e5c78cd3312db26da7723704cfba`,
die DB hielt weiter `410a4ac4…` — der Sweep hatte also nicht aktualisiert. Ursache in den Prod-Logs:

```
[interest] sync failed for op … Discord scheduled-event users fetch failed (429):
{"message": "You are being rate limited.", "retry_after": 2.492}   (x viele)
```

Der Interest-Tick feuert die Anfrage fuer **jede** offene Operation ohne Pause. Discord drosselt, und
`fetchGuildPresence` faengt sich im selben Fenster ebenfalls eine 429 → `presence: "unknown"`,
`basic: null` → kein Refresh. Der Icon-Bug hat einen zweiten, groesseren Fehler sichtbar gemacht:
**die Instanz laeuft dauerhaft ins Ratelimit.**

Fix: `discordFetch()` respektiert `Retry-After` (max. zwei Versuche, gedeckelt bei 6 s) in der
Interest-Abfrage und im Guild-Refresh; der Interest-Tick laesst 250 ms zwischen den Operationen und
erzeugt den Burst gar nicht erst. Zwei Unit-Tests decken beides ab (Retry nach 429, Aufgeben mit
sauberem Fehler). 572 Unit, 115 E2E gruen.

## Completed - 2026-08-13: Deploy `b8a968a` (Testsuite, Architekturdoku, Audit, Used-by-Panel)

Auf Anweisung des Users deployed. `master` af629a5 -> **b8a968a**, LXC 103, `fleetplanner` +
`fleetplanner-web` neu gebaut.

- Migration `20260813090000_guild_landing_opt_in` beim Container-Start angewandt (57 Migrationen
  gefunden, eine neu). Keine bestehende Guild wurde dabei veroeffentlicht — das Feld ist Opt-in.
- Opt-in danach fuer die drei vom User genannten Orgs gesetzt; Hexenwerk hatte keinen Invite
  hinterlegt, der wurde als `https://` nachgetragen (der Validator lehnt `http://` ab):

  | Org | Guild-ID | Invite |
  |---|---|---|
  | Das Raumdock | `1431307397842079777` | `https://discord.gg/raumdock` (war vorhanden) |
  | Hexenwerk Gaming | `389133028531634176` | `https://discord.gg/H7wrrEgGMd` (neu gesetzt) |
  | Voidforge Armaments | `770349097433169981` | `https://discord.gg/vfar` (war vorhanden) |

- Verifiziert: `/api/v1/health` ok, `/api/v1/public/orgs` liefert die drei Orgs mit Icons, die
  Startseite rendert 15 Funktionsbloecke + das Panel, `/handbuch/architektur` rendert drei Diagramme,
  keine JS-Fehler. `scripts/prod-e2e-readonly.sh`: **ALL CHECKS PASSED**.

### Sicherheitsbefund aus dem Boot-Log

Der Fleetplanner protokolliert beim Start `E2E test-login seam ENABLED`. Nachgesehen:

```
NODE_ENV=production
E2E_ALLOW_IN_PROD=1
E2E_TEST_LOGIN_SECRET=SET
E2E_TEST_LOGIN_EXPIRES=   (leer)
```

Die Test-Backdoor steht in **Produktion offen**, unbefristet — jemand hat sie nach einem E2E-Lauf
nicht wieder geschlossen, obwohl der Seam genau das vorschreibt. Sie kann nur synthetische
`e2e-*`-Nutzer in den synthetischen Guilds anlegen, also keine echten Konten uebernehmen; ein
Geheimnisleck erlaubt aber dauerhaft Sitzungen auf der oeffentlichen Instanz.

Seit heute gibt es dafuer keinen Grund mehr: die E2E-Suite laeuft gegen den lokalen Stack und
braucht keine Live-Instanz. **Empfehlung:** `E2E_TEST_LOGIN_SECRET` und `E2E_ALLOW_IN_PROD` aus der
Prod-`.env` entfernen und den Container neu starten. Nicht eigenmaechtig gemacht — Aenderung an der
Prod-Konfiguration.

## Completed - 2026-08-13: "Wird genutzt von"-Panel auf der Startseite (Opt-in aus der DB)

Wunsch des Users: die Startseite soll zeigen, welche Orgs den Fleetplanner einsetzen — Hexenwerk
Gaming, Raumdock, Voidforge Armaments. Entscheidung des Users (Rueckfrage): **datengetrieben mit
Opt-in**, nicht fest im Code. Grund: fremde Discord-Invite-Links im Quelltext sind eine
Zustimmung, die nirgends dokumentiert ist, und jede weitere Org waere ein Deploy.

Umfang:

- **Schema**: `Guild.landingOptIn Boolean @default(false)` + Migration. Die Guild entscheidet selbst,
  ob sie auf der oeffentlichen Startseite erscheint — das ist die Zustimmung, und sie ist widerrufbar.
- **Oeffentlicher Endpunkt** `GET /api/v1/public/orgs`: liefert Name (bevorzugt `orgName`), Icon und
  `discordInviteUrl` jeder Guild, die zugestimmt hat, aktiv und nicht gesperrt ist **und** einen
  gueltigen Invite-Link hinterlegt hat. Ohne Invite kein Eintrag — ein Panel-Eintrag ohne Ziel waere
  sinnlos. Kein Auth, keine personenbezogenen Daten.
- **Contract + OpenAPI + Presenter** wie bei jeder anderen API-Aenderung.
- **Guild-Einstellungen**: Schalter fuer Fleet Operators ("Unsere Org auf der Startseite zeigen"),
  sichtbar nur wenn ein Invite-Link gesetzt ist. Kuration bleibt beim Superadmin ueber
  Deaktivieren/Sperren der Guild.
- **Startseite**: neues Panel unter den Funktionsbloecken. Leere Liste = Panel wird gar nicht
  gerendert, damit eine frische Instanz keinen leeren Kasten zeigt.
- i18n de/en, Tests (Endpunkt-Vertrag + Panel-Verhalten bei leerer Liste).

Prod (vom User freigegeben, lesend + Opt-in setzen): Voidforge' Invite-Link steht bereits in den
Guild-Einstellungen und wird von dort gelesen. Das **Setzen** der drei Opt-in-Haken geht erst nach
dem Deploy der Migration — die Spalte existiert vorher nicht.

### Umgesetzt

- `Guild.landingOptIn Boolean @default(false)` + Migration `20260813090000_guild_landing_opt_in`.
  Opt-in, nie Opt-out: die Migration veroeffentlicht keine einzige bestehende Guild.
- `listPublicOrgs()` in `services/guilds.ts` — drei Bedingungen, alle noetig: zugestimmt, aktiv und
  nicht gesperrt, Invite gesetzt. Die synthetischen E2E-Guilds sind per `notIn` ausgeschlossen; die
  Prod-DB zeigt genau, warum das noetig war (`E2E-Testserver` hat dort `orgName` **und**
  `discordInviteUrl` gesetzt und waere sonst auf der Startseite gelandet).
- `GET /api/v1/public/orgs` (anonym), Contract `PublicOrg`/`PublicOrgsResponse`, OpenAPI-Eintrag,
  Client-Aufruf, Typen-Re-Export.
- Schalter in den Guild-Einstellungen, deaktiviert solange kein Invite-Link gesetzt ist.
- Panel `UsedBy` auf der Startseite: rendert **gar nichts**, wenn die Liste leer ist oder der Abruf
  scheitert — eine frische Instanz zeigt keinen leeren Kasten, und ein Fehler in einem dekorativen
  Panel darf die Landingpage nicht kippen.

Tests: `guilds.test.ts` (Filter, orgName-Vorrang, Icon-URL, Null-Invite), `apiV1.inject`
(registriert, dokumentiert, ohne Session), DB-Suite (leer → Opt-in ohne Invite bleibt leer → mit
Invite sichtbar → Bann blendet sofort aus), E2E (Panel stimmt mit dem Endpunkt ueberein, jede Karte
verlinkt und traegt `noopener`). Suite: 570 Unit, 20 DB, 115 E2E gruen.

### Prod-Stand (nur gelesen)

| Org | Guild-ID | `discordInviteUrl` in Prod |
|---|---|---|
| Das Raumdock | `1431307397842079777` | `https://discord.gg/raumdock` |
| Voidforge Armaments | `770349097433169981` | `https://discord.gg/vfar` |
| Hexenwerk Gaming | `389133028531634176` | **leer** |

Zwei Dinge fehlen noch und beide brauchen den Deploy:

1. Die Spalte `landingOptIn` existiert in Prod erst nach der Migration. Vorher laesst sich kein Haken
   setzen.
2. Hexenwerk hat keinen Invite hinterlegt. Der vom User genannte Link ist `http://` — der Validator
   (`routes/apiV1.ts`) akzeptiert nur `https://discord.gg/...`, also muss er als
   `https://discord.gg/H7wrrEgGMd` gespeichert werden.

Nicht geschrieben, weil Deploy laut Regel 3 Sache des Users ist. Der vorgesehene Weg ist ohnehin die
Oberflaeche: jede Org hakt selbst an, dann ist die Zustimmung dort dokumentiert, wo sie hingehoert.

## Completed - 2026-08-12: Funktionsumfang gegen den Quelltext geprueft, Startseite und Doku richtiggestellt

Meldung des Users: auf der Startseite steht unter "Sprache" noch *"Captains gehen ueber SquadLink in
einen CommandNet-Raum. Funkrelais-Bots tragen ein zweites Netz in eure Discord-Sprachkanaele."* Der
zweite Satz ist falsch — **Funkrelais-Bots gibt es im Code nicht mehr**: kein `GuildVoiceBot`-Modell
im Schema, kein Service, keine Route, keine Oberflaeche. Uebrig sind nur Leichen:
`services/secrets.ts` (`encryptSecret`/`decryptSecret`) ohne einen einzigen Konsumenten, die
Env-Variable `VOICEBOT_ENCRYPTION_KEY`, die damit nichts mehr verschluesselt, und der i18n-Schluessel
`gs.tokensNote` ("sechs Funkrelais-Bots"), den keine Oberflaeche mehr rendert.

Das ist kein Einzelfall, sondern ein Symptom: die Doku beschreibt teilweise einen Stand, den der Code
nicht mehr hat. Deshalb nicht nur den einen Satz streichen, sondern **den kompletten Funktionsumfang
gegen den Quelltext pruefen** und alles danach richtigstellen.

Umfang:

- **Audit**: `nav.ts`, SPA-Seiten, `/api/v1`-Endpunktfamilien, Services und Prisma-Modelle gegen jede
  Behauptung in Startseite und Doku halten. Ergebnis als Tabelle im Mergelog: behauptet / im Code /
  Massnahme.
- **Startseite** (`StartPage.tsx` + i18n de/en): falsche Aussagen raus, fehlende Funktionen rein.
- **Handbuch** (`web/pages.ts`: `whatIsBody`, `whatIsTechBody`, `howToBody`) und
  `docs/ARCHITEKTUR.md` auf denselben Stand.
- **Repo-Doku**: `CLAUDE.md` (fuehrt die Funkrelais-Bots noch als lebende Bot-Kategorie inkl.
  Env-Tabelle und Troubleshooting), `README.md`, `docs/FLEETPLANNER-UEBERBLICK.md`, `docs/privacy.md`.
- **Toter Code**: `services/secrets.ts` und die zugehoerige Env + der verwaiste i18n-Schluessel
  gehen raus, statt weiter eine Funktion vorzutaeuschen.
- Tests fuer die Behauptungen, die pruefbar sind (Startseiten-Bloecke, Doc-Slugs).

Regel wie beim Architekturdokument: der Code gewinnt. Was er nicht kann, steht auch nicht auf der
Seite.

### Audit-Ergebnis

| Behauptet in der Doku | Im Code | Massnahme |
|---|---|---|
| "Funkrelais-Bots tragen ein zweites Netz in eure Discord-Sprachkanaele" (Startseite, UEBERBLICK) | **nichts** — kein Modell, kein Service, keine Route | Satz raus, Voice-Block neu geschrieben |
| "Er vergibt Sprachrollen waehrend der Operation" (Startseite) | **kein Rollen-Grant** — der Bot liest `admiralRoleId`, er schreibt keine Rollen | Satz raus, dafuer Interest/Ankuendigungen benannt |
| Guild-Rolle `captain` (CLAUDE.md, ARCHITEKTUR.md, README) | `GuildRole = "fleetoperator" \| "crew"` — `"captain"` als Guild-Rolle kommt nirgends vor | ueberall korrigiert; "Captain" = Kapitaen einer Einheit |
| `captainRoleId` → `captain` (CLAUDE.md) | Feld existiert nicht | entfernt |
| `services/secrets.ts` + `VOICEBOT_ENCRYPTION_KEY` | **null Konsumenten** | Modul, Test, Env und `.env.example`-Block geloescht |
| i18n `gs.tokensNote` ("sechs Funkrelais-Bots") | keine Oberflaeche rendert den Key | aus de/en geloescht |
| "Relay voice-bot tokens are stored encrypted" (Datenschutzseite) | es gibt keine solchen Tokens | Absatz raus |
| "Mission voice is currently being rebuilt ... unavailable" (Handbuch EN) | widersprach der DE-Seite im selben File | ersetzt durch eine SquadLink-Zeile in der Add-on-Tabelle |
| "Discord.js" im Stack (Handbuch) | keine Abhaengigkeit — nur `fetch` gegen die REST-API | korrigiert |
| "Intents: Guilds, GuildVoiceStates" (CLAUDE.md) | REST-only, keine Gateway-Verbindung → Intents bedeutungslos | korrigiert |
| Bot-Permissions "5 Bits" (CLAUDE.md) | `BOT_PERMISSIONS` fordert **9**, benutzt werden **5** | Tabelle mit benutzt/unbenutzt; siehe Befund unten |
| LiveKit-Commander-Raum + Relay-Bots (UEBERBLICK) | entfernt 2026-06 | Abschnitt neu |
| `docs/privacy.md` insgesamt | beschrieb `CommanderSession`, `GuildConfig`, Companion-JWT, LiveKit-Bridge — alles weg | Datei komplett neu gegen das aktuelle Schema |
| 12 Funktionsbloecke auf der Startseite | Vorlagen, Streams, Bodentruppe/Q&A und der Kalender-Export fehlten | drei Bloecke ergaenzt (15), zwei Texte praezisiert |

Bestaetigt korrekt geblieben: Operationen, Flotte/Sitzplaetze, Anmeldung, Serien (weekly/biweekly/
monthly_nth/yearly, 504 h Vorlauf), Schiffskatalog + Hangar-Import + Org-Flotte, Mission-Cover,
Umfragen, Mandanten/Partnerschaften, Nachbereitung, offene Schnittstellen.

### Befund, der eine Entscheidung braucht

`BOT_PERMISSIONS` ([routes/guilds.ts](../apps/fleetplanner/src/routes/guilds.ts)) fordert vier Bits
an, die kein Code benutzt: `MANAGE_CHANNELS` (4), `CONNECT` (20), `MOVE_MEMBERS` (24) und
`MANAGE_ROLES` (28) — Reste des Voice-Stacks. Least Privilege sagt: raus aus der Invite-URL. Das
aendert die Installations-URL (bestehende Installationen behalten ihre Rechte, bis sie neu
eingeladen werden), deshalb **nicht nebenbei gemacht**, sondern hier als Entscheidung notiert.

### Geaendert

Startseite (`StartPage.tsx` + i18n de/en), Handbuch (`web/pages.ts`: Voice, Stack, Add-ons,
Datenschutz), `docs/ARCHITEKTUR.md`, `docs/FLEETPLANNER-UEBERBLICK.md`, `docs/privacy.md` (neu),
`CLAUDE.md` (Bot-Abschnitt, Regeln 7+8, Quirks), `README.md`, `.env.example`. Geloescht:
`services/secrets.ts` + Test.

Neuer Test `16-anon-docs-nav`: die Startseite darf die Begriffe der entfernten Voice-Aera nicht mehr
enthalten, der Voice-Block muss SquadLink nennen, und jeder Funktionsblock muss Text statt eines
rohen i18n-Schluessels zeigen. Suite danach: 565 Unit, 19 DB, 114 E2E gruen.

## Completed - 2026-08-11: Softwarearchitektur-Dokumentation (Repo + Handbuch-Seite)

Es gibt keine Architekturdokumentation. `README.md` hat ein Grobdiagramm, `CLAUDE.md` einen
"Architektur-Pickup" fuer Claude, und die Handbuch-Sektion "Technobabble" nennt den Stack in zwei
Absaetzen. Wer wissen will, welche Module es gibt, wie das Datenmodell aussieht oder was beim
Veroeffentlichen einer Operation tatsaechlich passiert, muss den Code lesen.

Ziel: eine detaillierte Architekturbeschreibung - Modul-/Schichtenmodell, Datenmodell, Ablaufplaene -
einmal als Repo-Dokument und einmal als Seite im Handbuch der Website.

Umfang:

- `docs/ARCHITEKTUR.md`: Kontext- und Schichtenmodell, Modulinventar (Routen, Services, Contracts,
  SPA), vollstaendiges Datenmodell aus `prisma/schema.prisma` (Entitaeten, Beziehungen, Kardinalitaeten,
  Loesch-Kaskaden), Programmablaufplaene fuer die tragenden Fluesse (Op-Lebenszyklus inkl.
  Discord-Sync, Auth/Session/CSRF, Event-Distribution mit Approval, Interest-Sync, Recurrence-Spawn),
  Querschnitt (Fehler-Envelope, Rollen/AuthZ, Scheduler, Secrets). Mermaid, weil GitHub das rendert.
- **Handbuch-Sektion "Architektur"** auf der Website: neuer Builder in `web/pages.ts`, Slug in
  `api/docContent.ts`, Sektion in `HandbuchPage.tsx`, i18n de/en, Crawler-Liste in `routes/web.ts`.
  Die Diagramme dort als **inline SVG** - die App-CSP verbietet Inline-Script, also kein Mermaid im
  Browser.
- Verweis aus `README.md` und `CLAUDE.md` auf das neue Dokument.

**Ergebnis:** `docs/ARCHITEKTUR.md` (Mermaid) und die Handbuch-Sektion `/handbuch/architektur`
(drei Inline-SVG-Diagramme, fuenf Tabellen). Der Slug `architecture` haengt an derselben Kette wie
die uebrigen Doc-Seiten: `web/pages.ts` → `api/docContent.ts` → `/api/v1/content/:slug` → `DocPage`,
plus Crawler-Route in `routes/web.ts`.

Neu abgesichert: `apiV1.inject` prueft alle zehn Doc-Slugs (Tippfehler in der Registry fielen bisher
nur als leere Seite im Browser auf) und dass die Architekturseite genau drei SVGs, kein `<script>`
und keine Inline-Handler enthaelt. `16-anon-docs-nav` prueft das Rendering und dass die Seite bei
1280px und bei 390px nicht seitwaerts scrollt — der Test hat dabei zwei echte Ueberlaeufe gefunden
(nicht umbrechende Button-Zeile im Kopf, nicht trennbares Wort in der Ueberschrift), beide behoben.

Suite danach: 574 Unit, 19 DB, 113 E2E gruen.

**Bewusst nicht gemacht:** kein Mermaid im Browser. Die App-CSP erlaubt kein Inline-Script, und eine
CSP-Ausnahme fuer eine Doku-Seite waere der falsche Handel — die Diagramme sind deshalb Markup.

Regel: Inhalt kommt aus dem Code (Schema, Routen, Services), nicht aus der Erinnerung. Wo Doku und
Code auseinanderlaufen, gewinnt der Code und die Abweichung wird benannt.

## Completed - 2026-08-10: Echte Testsuite auf lokalem Docker-Stack + Discord-Simulator

Heute testet nichts den echten Stack. `pnpm test` mockt Prisma weg, `test:db` startet nur ein
nacktes Postgres, und die 21 Playwright-Specs laufen gegen die LIVE-Instanz `suite.raumdock.org`
(braucht `E2E_TEST_LOGIN_SECRET` auf Prod - das ist ein Backdoor-Fenster in Produktion). Discord
wird nirgends geprueft: jeder Aufruf in `services/discord.ts` geht gegen `https://discord.com`,
also ist er in Tests entweder tot (kein Bot-Token) oder verboten (echte API). `scripts/test-integration.sh`
prueft ausserdem noch Container des 2026-06 entfernten Voice-Stacks (bridge/bot/livekit) und ist Muell.

Ziel: ein lokaler Docker-Stack, gegen den die komplette Suite laeuft - ohne Prod, ohne echtes Discord.

Umfang:

- **Discord-Endpunkt konfigurierbar.** `DISCORD_API_BASE` (default `https://discord.com/api/v10`)
  und `DISCORD_SITE_BASE` (default `https://discord.com`) in `config/env.ts`. Verdrahtet in
  `services/discord.ts`, `auth/providers.ts`, `routes/auth.ts`, `routes/guilds.ts`, `web/pages.ts`.
  Prod aendert sich nicht (Defaults = heutige Hardcodes); der Testverbund zeigt auf den Simulator.
  Boot-Warnung, wenn die Base vom Default abweicht - eine umgebogene Discord-Base darf nie
  unbemerkt in Prod stehen.
- **`tests/discord-mock/`** - Discord-Simulator ohne Fremdabhaengigkeiten (node:http):
  OAuth2 (authorize/token/users/@me/users/@me/guilds), Bot-REST (guilds, members, roles, channels,
  scheduled-events CRUD + `/users`, DM-Channels, Messages, `users/@me` Bot-Identity) und eine
  Kontrollebene `/__mock/*` (reset, seed, state, calls, interest, interaction). Der Simulator kennt
  auch den Rueckweg: `POST /__mock/interaction` signiert eine Discord-Interaction mit Ed25519 und
  schickt sie an `/discord/interactions` der App - damit ist der Approval-Button aus FR-P1 testbar.
- **`docker-compose.test.yml`** wird vom Live-Smoke-Container zum echten lokalen Stack:
  `postgres` + `discord-mock` + `fleetplanner` + `fleetplanner-web` (nginx-Frontdoor wie Prod) +
  `mission-cover`. Feste Testsecrets in `tests/stack/env.test`, E2E-Seam an, Port 8099.
- **`scripts/test-stack.sh`** - `up|down|reset|logs|unit|db|e2e|all` als eine Eintrittstuer.
- **Playwright** zeigt per Default auf den lokalen Stack (`http://localhost:8099`) statt auf Prod;
  neuer Helper `helpers/discordMock.ts`; neue Specs fuer die Discord-Flows (Scheduled Event bei
  Op-Anlage/Update/Loeschung, Event-Distribution inkl. signiertem Button, Interest-Sync,
  Feedback-Ticket, Guild-Diagnostics).
- **Unit-Tests** fuer die bisher ungetesteten Services.
- `scripts/test-integration.sh` + `tests/integration/` werden durch den lokalen Stack ersetzt
  (Voice-Stack-Checks sind seit 2026-06 tot).
- `docs/TESTING.md` als eine Wahrheit ueber die Testebenen; CHANGELOG-Eintrag.

**Ergebnis:** 572 Unit-Tests, 19 DB-Integrationstests und 112 E2E-Tests gruen gegen den lokalen Stack
(`docker compose -f docker-compose.test.yml`), Smoke gruen. Der Stack hat unterwegs zwei echte Bugs
gefunden, die keine der alten Testebenen sehen konnte:

1. **`/` verliert Query und Hash.** Die Startseite (`af629a5`) leitet eingeloggte Nutzer per
   `<Navigate to="/operationen">` weiter; `?view=liste` und jeder andere Deep-Link auf die Liste
   landeten in der Default-Ansicht. Fix: `RootRedirect` haengt `search` + `hash` wieder an.
2. **`acceptPartnerToken` → HTTP 500.** Die Dublettenpruefung sah nur *aktive* Partnerschaften,
   `(guildAId, guildBId)` ist aber unique. Ein neuer Token zwischen einem schon (auch revoked)
   verbundenen Paar lief in einen rohen Prisma-P2002. Fix: neuer Grund `pair_revoked` → 409.

Ausserdem vier Alt-Specs korrigiert, die gegen Prod-Daten geschrieben waren: `app.inject` erwartete
die 2026-06 geloeschten SSR-Seiten, `units.test` fehlte ein Prisma-Mock, `apiV1.inject` erwartete beim
Feedback 400 statt 401 (Auth vor Body), und `02-admin` testete Rollenwechsel/Ban an Testdaten, die
die Admin-API bewusst ausblendet. Neu im Seam: `POST /e2e/seed-ships` (deterministischer
Mini-Schiffskatalog) und `/e2e/cleanup` raeumt jetzt auch Partnerschaften ab.

Die DB-Integrationsebene lief anfangs nicht im Container, weil `globalSetup` selbst ein Postgres per
Docker-CLI startete. Sie nimmt jetzt ein externes Postgres ueber `TEST_DATABASE_URL` (eigene Datenbank
`fleetplanner_test` auf dem Stack-Server, `db push --force-reset` pro Lauf, Namensguard auf "test");
`db:local` behaelt den Container-Weg. Dabei kam heraus, dass **beide DB-Suites seit dem
API-only-Refactor tot waren** - sie fuhren gegen geloeschte SSR-Formularrouten. Neu gegen `/api/v1`
geschrieben, 12 -> 19 Tests.

**Offen:** `mission-cover` liegt im Compose-Profile `cover` (das Chromium-Image ist ~800 MB) und ist
im Default-`up` nicht dabei.


## Completed - 2026-08-10: Startseite fuer den Fleetplanner

Bisher landet jeder Besucher auf `/` in der Operationsliste. Wer den Fleetplanner nicht kennt, sieht
eine leere oder fremde Liste und keinen Satz darueber, was das Werkzeug tut.

**Textregeln:** ASD-STE100 Simplified Technical English, Modus "STE-flavored", aus
`CC-Giveaway/blog/videos/ep01-the-cure-for-ai-slop/ste-writing-skill.md`. Kurze Aussagesaetze,
Aktiv, ein Gedanke pro Satz, hoechstens 20 Woerter, keine Semikola, keine Marketing-Adjektive,
keine Gedankenstriche. Der Linter `ste-lint.py` aus demselben Verzeichnis prueft die englische
Fassung gegen. Das deckt sich mit der Copy-Doktrin des Brandkits (`scripts/brands/rdoc.js`):
beschreibend statt aspirativ, sagt was das Ding tut statt was es verspricht.

**Inhalt** kommt aus dem Code und aus `docs/FLEETPLANNER-UEBERBLICK.md`, nicht aus der Vorstellung.
Der Ueberblick ist vom 2026-06-07 und an zwei Stellen ueberholt (LiveKit-Bridge und Companion sind
raus, Voice laeuft ueber SquadLink), also wird gegen `nav.ts`, die Routen und die Env geprueft, bevor
eine Funktion auf der Seite behauptet wird.

Umfang:

- `apps/fleetplanner-web/src/pages/StartPage.tsx`: was der Fleetplanner tut, die Funktionen in
  Bloecken, drei Schritte "wie es laeuft", ein Login-Aufruf.
- Routing (Entscheidung des Users): `/` zeigt Ausgeloggten die Startseite, Eingeloggten weiter die
  Operationsliste. Zusaetzlich eine feste Route, damit die Seite auch eingeloggt erreichbar bleibt.
- i18n de/en fuer alle Texte.
- OG/SEO: `useSeo` kann jetzt `og:image` und `twitter:image` setzen - vorher kam das Bild
  ausschliesslich aus dem statischen `index.html`. Startseite bekommt Titel, Beschreibung, Bild und
  JSON-LD; `index.html` behaelt die Crawler-Variante, weil Bots kein JS zuverlaessig rendern.
  Als Bild bleibt das `og.png` aus dem Brandkit-Build - ein eigenes Fleetplanner-OG von Hand waere
  Markenmaterial ausserhalb von `npm run build`, was Kapitel 16 des BrandGuide ausschliesst.

**Waehrend der Arbeit dazugekommen.** `/` war fuer Gaeste bisher der Weg zu den oeffentlichen
Operationen, und die Nav zeigte dorthin. Mit der Startseite auf `/` haette ein Gast die Ops nicht
mehr erreicht. Die Liste hat deshalb mit `/operationen` eine eigene Adresse bekommen; Nav,
`/calendar` und alle "Zur Uebersicht"-Links zeigen jetzt dorthin. `/` leitet Eingeloggte dorthin
weiter.

Gegen den Code geprueft statt aus der Doku uebernommen: der Login zieht nur den Scope `identify`
(`routes/auth.ts`), die Seite behauptet also nicht, sie frage Discord-Server ab.

Verifikation: `tsc --noEmit` gruen, `vite build` gruen, drei neue Tests (Gast auf `/`, Mitglied auf
`/`, `/start` eingeloggt). Uebrige Failures unveraendert gegenueber dem Stand davor (SPA 6).
Die englische Fassung der Texte laeuft mit `ste-lint.py` bei 0,00 Verstoessen pro 100 Woerter.

## Completed - 2026-08-09: Wiederkehrende Serien im Fleetplanner sichtbar gemacht

**Fund.** Op `cmsf3j45s002zo507bd0glbve` ("LET`S PLAY // Community Event", Guild
389133028531634176) ist als 14-taegige Serie angelegt. Auf Discord erscheint sie korrekt
wiederkehrend, im Fleetplanner sieht man nichts davon. Zwei unabhaengige Ursachen, beide *kein*
Rechenfehler - die Serie `cmsf3j49p0039o507yr60j6jp` ist sauber: `freq=biweekly`, `byWeekday=6`
(Sonntag), `timeOfDay=20:00`, `timezone=Europe/Berlin`, `anchorAt=2026-08-09`,
`nextRunAt=2026-08-23`, `active=t`. 09.08. und 23.08. sind beide Sonntag, Abstand 14 Tage.

1. **Rolling-Spawn-Horizont.** `leadTimeHours=168` - der Scheduler materialisiert eine Occurrence
   erst 7 Tage vorher als echte Operation, hier also am 16.08. fuer den 23.08. Discord kennt
   dagegen eine native `recurrence_rule` und zeigt sofort jeden kuenftigen Termin.
2. **Die Serie ist in der API unsichtbar.** Weder `presenters.ts` noch die Contracts liefern
   `recurrenceId`, `occurrenceAt` oder Serieninfos aus. Die SPA hat nur "Serie erstellen" /
   "Serie stoppen" in der Operator-Konsole und kann gar nicht anzeigen, dass eine Op zu einer
   Serie gehoert. Fuer den Nutzer sieht es aus, als sei nichts angelegt worden.

**Entscheidung des Users:** Serien-Info + Terminvorschau **und** Rolling-Spawn auf 21 Tage.

Umfang:

- `packages/fleetplanner-contracts`: `OperationSummary.isRecurring` (Flag fuer die Liste),
  `OperationDetail.recurrence` mit Muster, Zeitzone, Status und den naechsten berechneten Terminen.
- `apps/fleetplanner/src/services/recurrence.ts`: `upcomingOccurrences()` als reine Funktion neben
  `nextOccurrence()`; Default-Lead 168 -> 504 Stunden.
- `apps/fleetplanner/src/api/presenters.ts` + `openapi.ts`: Mapping und Schema-Registry.
  `getOperation()` laedt `recurrence` bereits, der Listen-Loader liefert `recurrenceId` als Skalar -
  keine Query-Aenderung noetig.
- `apps/fleetplanner/prisma/schema.prisma` + Migration: `leadTimeHours` Default 504, und die
  Bestandsserien von 168 auf 504 ziehen. Der Wert ist ueber keine Route setzbar, alle Zeilen
  tragen also den alten Default.
- `apps/fleetplanner-web`: Serien-Badge auf Karte und Detailseite, Block "Naechste Termine" mit den
  berechneten Folgeterminen und der Kennzeichnung, welche davon noch nicht angelegt sind. i18n
  de/en.

Nicht Teil dieser Aenderung: die naechsten Termine als echte Ops vorausspawnen, ueber die 21 Tage
hinaus. Jede materialisierte Op zieht ein eigenes Discord-Event und eine eigene Flotte nach sich;
die Vorschau kostet nichts und faellt nicht auseinander, wenn die Serie gestoppt wird.

Verifikation: `tsc --noEmit` gruen fuer beide Workspaces, `vite build` gruen, drei neue Unit-Tests
fuer `upcomingOccurrences` (Reihenfolge, `seriesEnd`-Abbruch, Limit 0). Uebrige Test-Failures
unveraendert gegenueber dem Stand davor (SPA 6, Backend 8).

Nebenbefund mitgefixt: `tagStyle()` in `CalendarPage.tsx` baute Transparenz als `${color}55`
zusammen. Die Haelfte der Aufrufer uebergibt ein Token, und `var(--green)55` ist keine Farbe -
Rahmen und Hintergrund fielen dort still weg. Laeuft jetzt ueber `tint()`.

## Completed - 2026-08-08: Brandkit v2.2 uebernommen (Michroma, Patina, Light-Mode) (c56921b)

Quelle: `RDOC-Brandkit/brandkit` (BrandGuide v2.2, 2026-08-08). Das Restyling vom 2026-08-07
(aac6b60) setzte v2.0 um; v2.1/2.2 haben vier Dinge geaendert, die im Code noch fehlen:

1. **Display-Schrift Michroma statt Space Grotesk** (v2.1). Michroma hat genau einen Schnitt (400) -
   jedes `font-weight: 700` auf einer Display-Zeile laesst der Browser synthetisieren, und ein
   gefaketes Bold sieht sichtbar anders aus als ein echter Cut. Michroma setzt ~1,35x breiter bei
   0,75em Cap-Height (Space Grotesk: 0,70em), deshalb faellt die Groessen-Leiter auf 48/34/28/21 und
   das negative Tracking entfaellt.
2. **Patina `#4FB5B5` als Zweitakzent** (v2.2). Vorher trug die Palette genau eine Buntfarbe, alles
   Nicht-Primaere fiel auf Steel zurueck. Patina traegt Struktur (Sektionsmarken, Tabellenkoepfe,
   eine Datenreihe) - nie den Ring, nie eine zweite primaere Aktion, nie einen Status.
3. **Funktionsfarben im Farbton verschoben** (v2.2): Success `#5bb98a` -> `#63C271`, Warning
   `#d9a94e` -> `#EBCF52`, Error `#e4736a` -> `#EE6E76`. Grund: Warning lag 8 Grad neben Kupfer und
   war neben einem Kupfer-Button nicht als Warnung lesbar; Success lag 30 Grad neben Patina.
4. **Gemessene helle Palette** (v2.2, nicht invertiert). Der Light-Mode der SPA ist ein
   `invert(1) hue-rotate(180deg)`-Filter auf `.app-root` - der invertiert auch Logos und Bilder und
   produziert Farben, die niemand gemessen hat.

Ausserdem hat sich die **Wortmarken-Zeichnung** geaendert (`rdoc_logo_horizontal_{dark,light}.svg`,
`og.png` weichen ab); Signet, Favicons und Icons sind identisch geblieben.

Umfang:

- `apps/fleetplanner-web/public/`: neue Logo-SVGs + `og.png`, `Michroma-Regular.ttf` rein,
  `SpaceGrotesk-*.ttf` raus.
- `apps/fleetplanner-web/src/styles.css`: `@font-face` auf Michroma 400 (ein Schnitt, keine
  Weight-Ranges), Display-Regeln auf `font-weight: 400` + `letter-spacing: 0`, Patina-Token,
  v2.2-Funktionsfarben, `[data-theme="light"]`-Block mit der gemessenen hellen Palette.
- `apps/fleetplanner-web/src/theme.ts`: Eintrag "Light Mode" setzt `data-theme` statt eines
  Invert-Filters. Die Hersteller-Filter bleiben, wie sie sind (bewusste In-Fiction-Spielerei).
- `apps/fleetplanner/src/web/render.ts`: der SSR-Token-Block steht noch komplett auf der alten
  Neon-Palette (`#00d4ff`, `#00ff88`, Share Tech Mono, Rajdhani, Scanline-Overlay, Glow). Auf
  Brand-Palette ziehen und die Effekte entfernen (BrandGuide Paragraph 8 "Kein Effekt").
- `apps/error-page/server.js`: dieselbe Neon-Palette, 84 Zeilen, mitziehen.

Nicht angefasst: `apps/mission-cover`. Dessen CSS ist die Bildsprache der *generierten Cover*
(Star-Citizen-Missionsgrafik), nicht die Marken-Chrome der Suite - ein Umfaerben wuerde die
Ausgabe aendern, nicht die Marke schaerfen.

**Waehrend der Arbeit dazugekommen** (Details im CHANGELOG-Eintrag vom selben Tag):

- **~420 eingefrorene `rgba()`-Literale** in Inline-Styles plus die `rgb: "r,g,b"`-Felder der
  Datentabellen ersetzt. Ohne das kann kein Theme-Wechsel funktionieren - der v2.0-Lauf hatte die
  alten Neon-Tripel durch Brand-Tripel ersetzt statt durch Tokens. Neu: `tint(color, pct)` in
  `components/ui.tsx` (color-mix ueber das Rollen-Token) und `--tint-*`/`--edge-*`/`--wash*`.
- **Zwei kaputte Tokens:** `--card: var(--card)` und `--text-hi: var(--text-hi)` waren
  Selbstreferenzen. CSS loest das zu guaranteed-invalid auf - jedes `background: var(--bg2)` hat
  transparent gerendert. Beide Karten-/Textgruende stehen jetzt sauber auf Space/Graphite.
- **Kategorie-Hues gefallen:** 7 Op-Typen, 9 SSR-Op-Typen, 4 Board-Lanes hatten je eine eigene
  Farbe. Die Palette ist geschlossen - sie teilen sich den Struktur-Akzent, Icon und Label
  unterscheiden. Severity-Tabellen behalten ihre Funktionsfarbe, Drittmarken ihre eigene.
- **Glows entfernt** (Guide Kapitel 11 listet Gluehen unter "Falsch"); Drop-Shadows unter Modals
  bleiben. Das CRT-Scanline-Overlay lag permanent ueber jeder Ansicht und rendert jetzt nur noch im
  Toy-Theme "Green CRT".
- **Lockup in der Sidebar** statt eines generischen Schild-Icons; "FLEETPLANNER" darunter nur
  typografisch, weil Kapitel 14 Projektnamen nicht mit dem Zeichen kombiniert.
- Label-Tracking auf die 0,07 em des Guides (war 0,10-0,18 em).

Verifikation: `tsc --noEmit` gruen fuer `fleetplanner` und `fleetplanner-web`, `vite build` gruen.
Unit-Tests unveraendert gegenueber dem Stand vor der Aenderung (SPA 6, Backend 8 Failures - alle
schon vorher rot, mit `git stash` gegengeprueft).

**Deployed** auf LXC 103: `fleetplanner`, `fleetplanner-web`, `error-page` neu gebaut, alle drei
Container laufen, Migrationen ohne pending. Prod-Smoke `scripts/prod-e2e-readonly.sh` gruen.

Dabei aufgefallen und mitgefixt: der Smoke-Test prueft `api docs` noch unter `$API/docs`. Die
Swagger-UI ist mit dem Cutover in die SPA gewandert (`/fleetplanner/api-docs`, rendert
`openapi.json` selbst); das Backend ist API-only und hat dort keine Route. Der Check zeigt jetzt auf
die SPA - der `swagger-ui`-Marker ist im Bundle, nicht im HTML-Shell, deshalb faellt die
Inhaltspruefung weg.

**Offen, nicht Teil dieser Aenderung:** auf Prod ist `E2E_TEST_LOGIN_SECRET` gesetzt - der
Fleetplanner loggt beim Start `E2E test-login seam ENABLED`. Laut CLAUDE.md gehoert die Variable
nach einem E2E-Lauf wieder entfernt.

## Completed - 2026-08-07: Aufraeumen (gitignore-Luecke, CLAUDE.md-Drift, Companion-Reste)

Kein Deploy noetig - reine Repo-Hygiene und Doku. Dieser Eintrag ist Teil desselben Commits.

**1. Sicherheitsrelevante gitignore-Luecke geschlossen.** Auf Prod lagen `.env.bak.20260615` und
`.env.bak2.20260615` untracked **und ungeignored** - `.gitignore` deckte nur `.env`, `.env.local` und
`.env.*.local` ab, `.env.bak.*` matchte keins davon. Ein `git add -A` auf dem Server haette Secrets ins
GitHub-Repo committet. Ebenfalls ungeignored waren `backup-2026-06-01-1932.sql` (68 MB),
`downloads/subraum/` (215 MB, das live von Caddy ausgelieferte Installer-Verzeichnis), `data/` und
`deploy/caddy-rdoc/Caddyfile.bak-subraum-*`. Neue Muster: `.env.bak*`, `.env.*.bak*`, `data/`,
`downloads/*` (mit `!downloads/.gitkeep`), `*.bak`, `*.bak-*`, `backup-*.sql`, `*.sql.gz`. Gegen die
echten Prod-Dateinamen mit `git check-ignore` geprueft - alle sechs greifen, `.gitkeep` bleibt getrackt.
Die Dateien selbst wurden **nicht geloescht**: `downloads/subraum/` ist Live-Inhalt, die Backups
gehoeren dem User.

**2. CLAUDE.md-Drift bereinigt** (Fund aus dem `/init`):
- 7 tote Doc-Links entfernt; die `FR-P*`-Dateien liegen in `docs/archiv/`. Alle Links jetzt gueltig.
- Die Tabelle "Planungsdokumente" widersprach dem Code (recurring-events, eventcreation-simplification,
  language-switch waren als "Plan, kein Code" gelistet, obwohl umgesetzt bzw. teilweise umgesetzt).
  Sie dupliziert ROADMAP.md und driftet, deshalb reduziert auf: Verweis auf ROADMAP als
  Status-Wahrheit, die vier echt offenen Plaene, eine kurze "teilweise umgesetzt"-Tabelle und ein
  Zeiger auf `docs/archiv/`.
- Die vier Test-Ebenen dokumentiert - vorher stand dort nur `pnpm test`, das nur die erste abdeckt:
  Unit, `test:db` (echtes Postgres via globalSetup), Playwright-`e2e/` (eigenes npm-Projekt gegen eine
  Live-Instanz, inkl. der Warnung, `E2E_TEST_LOGIN_SECRET` danach wieder zu entfernen) und die
  Prod-Smokes. Dazu `npx knip`.
- Architektur ergaenzt: die zwei API-Layer (`apiV1.ts` = aktuell, neue Endpoints dorthin; `api.ts` =
  aelter, SSR-nah) plus `src/api/`, die `trustProxy`-Kette Caddy -> nginx -> Fastify, und dass i18n
  zweischichtig ist (Backend 5 Locales, SPA 2). Nummerierung der Liste nachgezogen.
- Fehlende Doku-Zeilen ergaenzt: `docs/api/*`, `Testing-Checklist.md`, `FLEETPLANNER-UEBERBLICK.md`,
  `docs/archiv/`.

**3. Companion-Reste geloescht.** `apps/companion/` lag nach dem Entfernen noch als untracked
Build-Muell auf Platte (17 MB, u.a. `src-tauri/gen/`, das seit dem Wegfall der Tauri-Ignore-Regeln in
`git status` auftauchte). Vorher verifiziert: 0 getrackte Dateien darunter. `packages/shared/` war
bereits weg. Arbeitsverzeichnis ist jetzt sauber.

**Weiterhin offen:** `DROP TABLE "CompanionSession"` (Modell ist aus dem Schema, Tabelle steht noch in
Prod - braucht explizite Freigabe, weil die Migration beim Container-Start automatisch laeuft);
`www.subraum.cc` fehlt in der nginx-SNI-Map auf LXC 101; SSR/mission-cover/error-page noch auf der
alten Palette; Fonts als TTF statt WOFF2.

## Completed - 2026-08-07: subraum.cc-Caddyfile ins Repo uebernommen (c7fbdfc)

Beim Deploy blockierte ungetrackte Live-Config den `git pull`: `deploy/caddy-rdoc/Caddyfile` war auf
Prod von Hand um 21 Zeilen erweitert worden, ohne je im Repo zu landen.

Uebernommene Drift:
- `squadlink.raumdock.org` Download-Root von `/srv/downloads/squadlink` auf `/srv/downloads/subraum`
- neuer Vhost `subraum.cc:9443` - gleicher InitConnection-Backend (`127.0.0.1:8090`) wie
  squadlink.raumdock.org, plus `handle_path /download*` auf dasselbe Verzeichnis
- neuer Vhost `www.subraum.cc:9443` - permanenter Redirect auf die Apex-Domain

Die Prod-Fassung wurde **byte-genau** uebernommen statt abgetippt (base64 uebertragen, sha256
`41ec4e4895598aec612a12b31801eecfbce8702beaf25ac7302fe0c4da786778` auf beiden Seiten identisch, Tabs
und UTF-8 erhalten). Auf Prod wurde die lokale Aenderung danach verworfen und neu gezogen - risikolos,
weil beide Seiten bitgleich waren; Backup unter `/root/Caddyfile.safety.*`. Caddy wurde nicht neu
geladen, kein Ausfall.

Ergebnis: Prod steht auf `c7fbdfc`, **0 getrackte Aenderungen**, Datei-sha unveraendert. Der naechste
Deploy laeuft ohne Stash durch.

Verifiziert: `subraum.cc` 200, `subraum.cc/download/` 200, `squadlink.raumdock.org` 200,
`suite.raumdock.org/fleetplanner/` 200.

**Vorbestehendes Problem, nicht durch diese Aenderung verursacht:** `www.subraum.cc` antwortet nicht
(TLS-Handshake bricht ab, bevor Caddy den Host sieht). DNS zeigt korrekt auf dieselbe IP wie die
Apex-Domain. Ursache ist die fehlende Zuordnung in der **nginx-SNI-Map auf LXC 101** - genau der
Vorbehalt, der als Kommentar im Caddyfile steht. Liegt ausserhalb dieses Repos und ist offen.

## Completed - 2026-08-07: Fleetyards-Import, Companion-Removal + Brandkit-Restyling deployed (aac6b60)

Vier Commits, gepusht und auf LXC 103 deployed:
- `8d47a56` feat: Fleetyards.net Flotten-Import (Migration `20260807120000_fleetyards_import` angewandt)
- `4496457` chore: Tauri-Companion + Voice-Era-Reste entfernt
- `9dd8e33` style: SPA aufs RDOC-Brandkit v2.0
- `f0a0e0f` + `aac6b60` fix: nginx liefert die Brandkit-Assets bzw. Fonts mit korrektem MIME

Zwei Sachen, die beim Deploy hochkamen:

**1. Prod hatte ungetrackte Live-Config.** `git pull` scheiterte an lokalen Aenderungen in
`deploy/caddy-rdoc/Caddyfile`: 21 Zeilen von Hand fuer `subraum.cc` + `www.subraum.cc` (Vhosts auf
InitConnection, Download-Root von `squadlink` auf `subraum` umgestellt). **Diese Config ist nicht im
Repo.** Sie wurde vor jedem Pull gestasht, danach zurueckgespielt und verifiziert; `subraum.cc` und
`squadlink.raumdock.org` antworten weiter 200. Backup zusaetzlich unter `/root/Caddyfile.predeploy.*`.
**Offen: gehoert ins Repo**, sonst blockiert sie jeden Deploy und ein unachtsames `git checkout .`
schaltet die Domain ab.

**2. nginx liefert nur eine Allowlist aus.** Alles, was keine eigene `location` hat, faellt in den
Backend-Proxy und wird 404 - also saemtliche Brandkit-Assets: Fonts, Icons, Favicons, Manifest, OG-Bild.
Die SPA lief damit in System-Fallback-Schriften. Dieselbe Luecke hatte schon vorher `/favicon.svg`
verschluckt. Behoben in `f0a0e0f`. Nachgezogen in `aac6b60`: das nginx-Image kennt kein `.ttf`, die
Fonts gingen als `application/octet-stream` neben einem `nosniff`-Header raus; Fonts brauchen eine
eigene Location, weil ein `types`-Block die Mime-Map ersetzt statt sie zu erweitern.

Verifiziert live: SPA 200, `/api/v1/health` 200, alle 5 Fonts 200 mit `font/ttf`, Icons 200 `image/png`,
Favicon/Manifest/OG 200, ausgeliefertes CSS enthaelt Copper `#c48a4a` und Space `#121416` und **kein**
`#00d4ff` und keinen `googleapis`-Verweis, CSP ohne Drittanbieter-Hosts, Migration im Log angewandt.

Weiter auf der alten Palette (bewusst ausserhalb des Scopes): SSR `web/render.ts`, `mission-cover`,
`error-page`.

## Queued / In Progress - 2026-07-22: Operator konnte CQB-Soldat nicht entfernen

Status: ⏳ In Arbeit. Bug: Operator kann Personen einem CQB-Team hinzufügen (`addCqbTeamMember`), aber
nicht mehr entfernen. `assignCqbSoldier(…, null)` löst nur die Team-Zuordnung, der Soldat bleibt im
CQB-Pool; ein Operator-Delete des Signups fehlte (nur `withdrawCqbSignup` = Selbst-Abmeldung existierte,
funktioniert). Fix: neue Route `DELETE /operations/:id/cqb/:signupId` (requireOperator, löscht das
`CqbSignup` op-scoped), client `removeCqbSoldier`, ✕-Button auf jeder CQB-Soldaten-Zeile im OperatorPanel.
Nur SPA + Backend, keine Migration. Deploy: `fleetplanner` + `fleetplanner-web`.



## Queued / In Progress - 2026-07-22: Event-Erstellung — YouTube + PDF hinterlegen

Status: ⏳ In Arbeit. Wunsch: bei der Event-Erstellung ein YouTube-Video + ein PDF-Dokument hinterlegen.
Entscheidung (User): PDF = **echter Datei-Upload** (nicht nur Link).

Umsetzung:
- **YouTube**: reuse bestehende `OperationResourceLink` (`kind: youtube`, Thumbnail via `youtubeId`).
  Neues Wizard-Feld (post-create) ruft `addResourceLink`. Op-Detail zeigt Links bereits.
- **PDF-Upload**: neues Prisma-Modell `OperationDocument` (id, operationId, filename, storedName, size,
  addedById) + Migration `20260722140000_op_documents`. Disk-Storage `OP_DOCS_DIR=/app/data/op-docs`
  (neues Compose-Volume `fleetplanner_docs`), Service `services/opDocuments.ts` (max 5 × 8 MB, nur
  `application/pdf`, randomUUID-storedName). Routes in apiV1: `POST/GET/DELETE …/operations/:id/documents[/:docId]`
  (Upload = `canApproveUnits`-Manager + multipart-`document`-Part; Download = Op-Sichtbarkeit wie GET op,
  streamt `application/pdf`; Delete = Manager). Contract `OperationDocumentSchema` + `OperationDetail.documents`;
  Presenter + `getOperation`-Include. SPA: client `uploadOpDocument`/`deleteOpDocument`/`opDocumentUrl`,
  Komponente `DocumentsPanel` (Wizard post-create + Op-Detail), Wizard `YoutubeField`. Web-Fixture um
  `documents: []` ergänzt (Contract-Pflichtfeld).

Deploy: `fleetplanner` (Migration + neues Volume `fleetplanner_docs`) **und** `fleetplanner-web`.
Volume muss beim `up -d` angelegt werden.



## Completed - 2026-07-22: YouTube + PDF an Ops deployed (25cd30d)

Committed `25cd30d`, master gepusht (`69957c4..25cd30d`), LXC 103 `git pull` → `25cd30d`,
`fleetplanner` + `fleetplanner-web` neu gebaut. Volume `fleetplanner_docs` angelegt, Migration
`20260722140000_op_documents` angewandt. Verify: SPA 200, `/api/v1/health` 200, Server listening,
keine Fehler. YouTube (Resource-Link `kind youtube`) + PDF-Upload (`OperationDocument`, DocumentsPanel)
im Wizard + Op-Detail live.

## Completed - 2026-07-22: Feature-/Fix-Batch deployed (fc6168c, afec6f3)

Committed (`afec6f3` CLAUDE.md-Rewrite, `fc6168c` Batch), master `9dd91e9..fc6168c` gepusht,
LXC 103 `git pull` → `fc6168c`, `fleetplanner` + `fleetplanner-web` neu gebaut. Beide Migrationen
(`op_partner_targets`, `user_last_seen_changelog`) beim Container-Start angewandt. Verify: SPA 200,
`/api/v1/health` 200, keine Fehler im Log. Umfasst die untenstehenden Queued-Einträge vom 2026-07-22:
CLAUDE.md-Rewrite, Partner-Discord-Auswahl (FR-P1), „Was ist neu?"-Popup, Op-Board-Live-Refresh,
Board-Dropdown-Overflow, LateArrival-Label, CQB-Größe ≤20, Mission-Cover-`formatOk`-Fix.

Offener Folge-Task (noch nicht gebaut): Event-Erstellung — YouTube-Video + PDF-Dokument hinterlegen.



## Queued / In Progress - 2026-07-22: Generiertes Mission-Cover erschien nicht (Editor-Save)

Status: ⏳ In Arbeit. Bug: über „Editor öffnen" erstellte Covers erschienen nicht in der Operation.
Ursache: `formatOk` in [apps/fleetplanner/src/routes/cover.ts](apps/fleetplanner/src/routes/cover.ts) (Zeile 46) prüfte das `format`-Feld gegen
Bild-Formate `["png","jpg","jpeg","webp"]`. `format` ist aber das **Seitenverhältnis** (`"16:9"` etc.,
`coverFormatSchema`). Jeder Editor-Save wurde am Gate (`cover.ts:72`) abgewiesen → `opCover.upsert` nie
erreicht → kein Cover. Regression aus `a69f313` (Security-Härtung, 2026-06-15). Quick-„Generate"-Button
(`apiV1.ts:1242`) war nie betroffen (kein `formatOk`), daher fiel es nur beim Editor auf.

Fix: `formatOk` validiert jetzt die Aspect-Ratio-Enum `["16:9","1:1","9:16","4:3","custom"]` (deckungs-
gleich mit `apps/mission-cover` `coverFormatSchema`). Read-/Display-Pfad war intakt. Nur Backend.
Deploy: `fleetplanner`.

## Queued / In Progress - 2026-07-22: CQB-Teamgröße 1–8 → 1–20

Status: ⏳ In Arbeit. Max. CQB-Teamgröße von 8 auf 20 erhöht (Default bleibt 4). Drei Stellen:
`needs.ts` `CQB_TEAM_MAX 8→20` (propagiert zu Service-Clamp, `NeedsResponse.cqbTeamMax` → NeedsEditor
`max={needs.cqbTeamMax}`, SSR), Contract `SetCqbTeamsRequest.size.max(8)→max(20)`, Wizard-Input
`wiz-cqbsize max={8}→20`. `RegisterUnit.squadSize` (Fleet-Unit-Squads, min 2/max 8) bleibt unberührt —
das ist nicht CQB. Deploy: `fleetplanner` + `fleetplanner-web`.

## Queued / In Progress - 2026-07-22: „Was ist neu?"-Popup nach Deploy (1x pro Release/User)

Status: ⏳ In Arbeit. Wunsch: nach einem Fleetplanner-Update sieht jeder eingeloggte User einmalig ein
Popup mit den neuen Änderungen (OK-Button), genau 1x pro Veröffentlichung, serverseitig pro User.

Umsetzung (server-per-user, kein localStorage):
- Schema: `User.lastSeenChangelog String?` + Migration `20260722130000_user_last_seen_changelog`.
- `lib/changelog.ts`: `latestChangelogVersion()` (= `CHANGELOG[0].date`) + `unseenChangelog(lastSeen)`
  (lastSeen==latest ⇒ []; null ⇒ nur neuestes Release; sonst alle Einträge mit date > lastSeen).
- apiV1: `GET /api/v1/changelog/unseen` (session-guarded) → `{version, entries}`; `POST /api/v1/changelog/ack`
  setzt `lastSeenChangelog = latest`. Beide über `requireSessionJson` (CSRF inklusive).
- SPA: `getUnseenChangelog`/`ackChangelog` (client), `ChangelogPopup` (global in App gemountet) — lädt beim
  Login unseen, zeigt Modal wenn entries>0, OK ackt. Gäste/aktuelle User sehen nichts.
- Marker = neuestes Changelog-Datum. Caveat: zwei Releases am selben Tag teilen den Marker (akzeptiert).
  Bestandsuser (lastSeen null) sehen beim ersten Deploy das aktuelle Release einmal.

Deploy: `fleetplanner` (Migration + API) **und** `fleetplanner-web` (Popup). Migration beim Container-Start.

## Queued / In Progress - 2026-07-22: Op-Board live — Änderungen ohne Page-Reload

Status: ⏳ In Arbeit. Problem: Änderungen (Bedarf via NeedsEditor, Rollen, Roster) erschienen im
Operator-Board erst nach vollständigem Page-Reload. Ursache: `OperatorPanel` lud seine `view`
(getOperatorView → requirements/assignablePeople) nur bei `op.id`-Wechsel oder eigenen Board-Aktionen.
Wenn ein anderer Panel-Teil den Parent-`op` neu lud (`onChanged=load`), blieb `op.id` gleich → die
`view` blieb stale.

Fix (nur SPA):
- `OperatorPanel`: view-reload-Effekt-Dependency `[op.id]` → `[op]` (neue Objekt-Ref bei jedem
  Parent-Reload ⇒ view refetch). Eigene optimistische Aktionen lösen keinen Parent-Reload aus → keine
  Refetch-Schleife.
- `OpDetailPage`: visibility-aware Poll (20s, pausiert bei hidden, sofort-Resync bei Re-Focus) ruft
  `load()` → Änderungen anderer Operatoren/Admins erscheinen live. Kleines Risiko: optimistische Aktion,
  die exakt in ein Poll-Fenster fällt, kann kurz zurückspringen bis persistiert (self-heal nächster Tick).

Deploy: `fleetplanner-web`.

## Queued / In Progress - 2026-07-22: Partner-Discords pro Op auswählbar (FR-P1)

Status: ⏳ In Arbeit. Problem: `distributeOperation` verteilt eine Op an ALLE aktiven Partner-Guilds,
gated nur durch die empfängerseitige `PartnerSharePolicy.autoShare` — kein host-seitiges „an welche
Partner". Folge: Event entsteht ungewollt auf jedem Partner-Discord. Gewünscht (User): Partner beim
Erstellen einzeln auswählbar, Default **keine**.

Umsetzung:
- Schema: `Operation.partnerTargetGuildIds String[] @default([])` + Migration `20260722120000_op_partner_targets`
  (`ALTER TABLE ... ADD COLUMN ... TEXT[] DEFAULT ARRAY[]::TEXT[]`).
- `createOperation` (operations.ts) nimmt/persistiert `partnerTargetGuildIds`.
- `distributeOperation` (eventDistribution.ts) liest die Auswahl frisch aus der Op-Zeile und schneidet
  `getActivePartnerGuildIds` damit (leer ⇒ keine Verteilung). Keine Signatur-/Call-Site-Änderung nötig.
- Contract `CreateOperationRequest.partnerTargetGuildIds` (`z.array(string).max(100).default([])`).
- apiV1 Create-Handler reicht das Feld durch; client `createOperation` um optionales Feld erweitert.
- Wizard (Schritt „Treffpunkt"): lädt aktive Partner via `getPartnerships`, Multi-Select-Chips, nichts
  vorausgewählt, Auswahl in Payload + Review. Guild-Wechsel resettet die Auswahl.
- Empfängerseitige autoShare-Logik (auto vs. Approval) unverändert. SSR-Create sendet keine Auswahl.
- Changelogs: CHANGELOG.md [Unreleased] + Spieler-Changelog (2026-07-22).

Deploy: `fleetplanner` (Migration + Backend) **und** `fleetplanner-web` (Wizard). Migration läuft beim
Container-Start.

## Queued / In Progress - 2026-07-22: Board-Dropdowns überlaufen Card bei 1080p

Status: ⏳ In Arbeit. Im Flotten-Board ([apps/fleetplanner-web/src/components/OperatorPanel.tsx](apps/fleetplanner-web/src/components/OperatorPanel.tsx))
ragen die BEDARF/ROLLE/STAFFEL-Selects bei schmaler Card (1080p) über die rechte Card-Kante in die
Lane-Lücke. Ursache: `<select>`-min-content = breiteste Option, die umschließenden `inline-flex`-Spans
haben `min-width:auto` → kein Shrink. Fix: `minWidth:0` auf Feld-Spans + Selects (`reqSelect`, ROLLE,
STAFFEL/VERBAND, TRÄGER), damit sie schrumpfen statt überzulaufen. Nur Frontend. Deploy: `fleetplanner-web`.

## Queued / In Progress - 2026-07-22: LateArrival-Button-Label klarer

Status: ⏳ In Arbeit. Button-Label „kommt später" in [apps/fleetplanner-web/src/components/LateArrival.tsx](apps/fleetplanner-web/src/components/LateArrival.tsx)
liest sich wie eine Zustands-Aussage, ist aber eine Aktion. → „Verspätung eintragen". Nur Frontend-Text.
Deploy: `fleetplanner-web`.

## Queued / In Progress - 2026-07-22: CLAUDE.md gegen aktuellen Stack neu schreiben

Status: ⏳ In Arbeit. Folge-Schritt zur README-Neufassung (2026-07-20). CLAUDE.md beschreibt an
denselben Stellen noch den mit `dbd2c3f` (`chore: remove legacy voice/CC stack`) entfernten
Voice-Stack. Abgleich Ist-Stand vs. CLAUDE.md:

| CLAUDE.md behauptet | Realität |
|---|---|
| Projektname „Discord Channel Commander Voice Bridge" | Fleetplanner-Suite; Voice-Stack raus |
| Workspace-Tabelle listet `bot`, `bridge`, `relay-bots` | existieren nicht mehr (`apps/`) |
| Architektur-Pickup §1–10 (Bridge/WS/JWT/LiveKit/Sessions/Relay/2-PTT/Voice-Enforcement) | Code entfernt |
| Dev-Commands `--filter bot/bridge/relay-bots dev`, `node apps/bot|bridge/dist` | Workspaces weg |
| Mermaid-Diagramm Companion/Bot/Bridge/RelayBots/LiveKit | nur noch fleetplanner + web + mission-cover + Postgres + Caddy |
| „Ziel" + „rechtliche Rahmenbedingungen" = Channel-Commander-Voice | gegenstandslos |
| Proxy = Traefik (Deploy-Tabelle, Open Decision #4, Ports-Tabelle) | **Caddy** (`Caddyfile`, `caddy-rdoc`-Service) |
| Ports 7880/7881/7882 (LiveKit) | entfernt 2026-06-18 |
| `db:migrate`-Quirks, `--node-ip`, tauri single_instance, `dccc-bridge.service`, `@discordjs/opus`, `BRIDGE_FLEET_SECRET` | betreffen entfernte Services |
| Prod-Services unvollständig | fehlten: `grafana`, `alertmanager`, `postgres-exporter`, `node-exporter` |

Neu: Fleetplanner-zentrierte CLAUDE.md. Erhalten bleiben Mergelog-first-Regel, Deploy-Regeln (LXC 103,
Caddy statt Traefik), Fleetplanner-Bot-Tabelle, Claude-Regeln, Fleetplanner-Architektur (Rollen-Scoping,
Contracts-SoT, SPA-Front-Door, Funkrelais-Verschlüsselung), noch gültige Quirks, Doku-/Plan-Tabellen.
Als **Löschkandidaten** ehrlich markiert (verwaister Voice-Era-Cluster): `apps/companion` → `packages/shared`,
`packages/db`, Root-`prisma/` + `pnpm db:*`. Nur `apps/companion` ruft noch tote Bridge/LiveKit.

Nur Doku. Kein Deploy nötig.

## Queued / In Progress - 2026-07-20: README vollständig neu schreiben

Status: ⏳ In Arbeit. Die README beschreibt fast durchgehend den Voice-Stack, der mit `dbd2c3f`
(`chore: remove legacy voice/CC stack`) entfernt wurde. Abgleich Ist-Stand vs. README:

| README behauptet | Realität |
|---|---|
| `apps/bot`, `apps/bridge`, `apps/relay-bots` | existieren nicht mehr |
| LiveKit-SFU, `livekit.yaml`, Ports 7880/7881/7882 | entfernt (2026-06-18) |
| `docker-compose.yml` (dev) für LiveKit | Datei existiert nicht |
| `/cc`-Slash-Commands, Bridge-Admin-UI, Command Net / Global Radio Net | alles weg |
| Prod-Stack „Caddy, LiveKit, Bridge, Bot, Fleetplanner, Postgres, Relay bots, Prometheus, Grafana" | tatsächlich: caddy-rdoc, fleetplanner, fleetplanner-web, fleetplanner-db, error-page, mission-cover, monitoring, alertmanager, postgres-exporter, node-exporter, grafana |
| Bandbreiten-/Voice-Kapazitätstabellen | gegenstandslos |
| `apps/fleetplanner-web`, `apps/mission-cover`, `apps/error-page`, `packages/fleetplanner-contracts` | fehlen komplett |

Neu: Fleetplanner-zentrierte README mit echtem Apps-/Services-Inventar, korrigiertem
Architektur-Diagramm, realistischen Anforderungen (nur noch Port 443), echten Env-Gruppen aus
`.env.prod.template`, echtem Repo-Layout und echten Doku-Links. `apps/companion` wird ehrlich als
ruhend markiert (Code ruft noch Bridge/LiveKit, beide Backends sind weg). Auch notiert: die
Root-`prisma/` + `pnpm db:*`-Skripte gehören zum entfernten bridge/bot-Schema und sind verwaist.

Folge-Notiz: **CLAUDE.md ist an denselben Stellen veraltet** (Workspace-Tabelle listet bot/bridge/
relay-bots, Architektur-Punkte 1-10 beschreiben Bridge/LiveKit/Companion-PTT, Ports-Tabelle,
Mermaid-Diagramm). Nicht Teil dieses Schritts — separat anzugehen.

Nur Doku. Kein Deploy nötig.

Umgesetzt (2026-07-20): README komplett neu. Alle Link-Ziele und jede genannte Env-Variable gegen
`apps/fleetplanner/src/config/env.ts` und `docker-compose.prod.yml` verifiziert. Zusätzlicher Fund,
in der README dokumentiert: **beide .env-Vorlagen sind gedriftet** — `.env.example` fehlen
`DISCORD_CLIENT_ID`, `WEB_PUBLIC_URL`, `SUPERADMIN_DISCORD_ID`, `VOICEBOT_ENCRYPTION_KEY`;
`.env.prod.template` trägt noch `BRIDGE_*` + `RELAY_BOTS_*` für gelöschte Services. Als
autoritative Quelle ist jetzt das Zod-Schema verlinkt.

## Queued / In Progress - 2026-07-20: Spieler-Changelog überarbeiten

Status: ⏳ In Arbeit. Die vier 2026-07-20-Einträge in `apps/fleetplanner/src/lib/changelog.ts` waren
zu entwicklernah (Ursachenbeschreibungen wie „wrote to a different place than the operator's panel
was reading", Interna wie „requirement squadrons" / „hand-built formations") und verstoßen damit
gegen den Datei-Kommentar „Keep entries short and player-readable — this is not the git log."
Vier Einträge am selben Tag sind für Spieler außerdem Rauschen.

Umbau: auf drei Feature-Einträge konsolidieren (Struktur/Captains, Sichtbarkeit, Schiffsrolle) plus
einen kurzen Fixes-Eintrag ohne Interna. Reine Textänderung, kein Verhalten.
Deploy: rebuild `fleetplanner`.

Umgesetzt (2026-07-20): 4 → 4 Einträge, aber neu geschnitten: „Squadrons, ground troops and captains" /
„See where you were placed" / „You decide what your ship is here for" / „Fixes". Ursachen- und
Interna-Sprache raus („wrote to a different place…", „requirement squadrons", „hand-built formations",
„needs editor", „dropdown"), Wirkung statt Diagnose. tsc grün.

## Queued / In Progress - 2026-07-20: Fix — CQB-Bedarf lässt sich auf dem CQB-Tab nicht setzen

Status: ⏳ In Arbeit. User meldete „wenn ich 2 CQB Teams anfordere sehe ich diese nicht".
Diagnose an `cmrqu6mpp006snz07go27aeil` (Status `open`, liegt in der Vergangenheit — die Edit-Sperre
greift nur bei `completed`/`cancelled`, war also nicht die Ursache):

Das Auditlog zeigt als letzte CQB-Änderung `needs:cqb 1x4` vom 2026-07-18 und **keinen** Eintrag, der
auf 2 setzt. Der Bedarf stand also nie auf 2 — die eine angezeigte Gruppe ist korrekt. Der
Speichern-Request kam nie an.

Ursache: `NeedsEditor` wird in `OperatorConsole.tsx:257` **nur für `tab === "fleet"`** gemountet. Auf
dem CQB-Tab — wo man CQB-Teams verwaltet — gibt es kein Bedienelement, um welche anzufordern.
`reconcileTeams`/`setCqbTeams` und die Roster-Anzeigelogik sind korrekt (für count=2 mit 1 besetzten
+ 1 leeren Team durchgerechnet: beide würden angezeigt).

Fix: `NeedsEditor` zusätzlich auf dem CQB-Tab rendern. Zuteilen war nie das Problem — der CQB-Tab
rendert `cqbBlock` inkl. „+ Person"-Picker pro Team.

Nur SPA. Keine Migration. Deploy: rebuild `fleetplanner-web`.

## Queued / In Progress - 2026-07-20: Fix — „Flexibel angemeldet" erscheint nicht im Operator-Panel

Status: ⏳ In Arbeit. Live gemeldet. Zwei verschiedene Tabellen heißen beide „flexibel":

- Roster-Button „Flexibel anmelden" („Teilt mich ein — der Operator gibt dir einen Platz",
  `OpDetailPage.tsx:1012`) ruft `cqbSignup()` **ohne** `groupId` → Zeile in **`CqbSignup`**
  (`assignedGroupId: null`).
- Operator-Panel „FLEXIBEL" (`flexPanel`) und der Sitz-Picker „WER SOLL HIER REIN?" lesen
  ausschließlich `view.crewRequests` → **`CrewAssignmentRequest`**.

Wer sich also flexibel anmeldet, erscheint für den Operator nirgends als flexibel — er taucht nur im
CQB-Block als „Soldat" auf, was die Absicht falsch wiedergibt (er wollte irgendeinen Platz, nicht
explizit Bodentruppe).

Fix (Variante A, wirkt auch auf Bestandsdaten): das Operator-Panel bildet die **Vereinigung** beider
Quellen — `crewRequests` plus `cqbSoldiers` ohne Gruppe, die noch keinen Sitz halten; dedupliziert
über `userId`. Gilt für `flexPanel`, den Zähler `flexWaiting` und den Sitz-Picker, damit der Operator
sie auch tatsächlich einteilen kann. Dafür braucht `OperatorView.cqbSoldiers` ein `userId`-Feld
(bisher nur die Signup-`id`) — Contract + Route.

Nicht gewählt: den Roster-Button auf `CrewAssignmentRequest` umzubiegen — das würde die bestehenden
Zeilen verwaisen lassen und die CQB-Bedeutung des Signups zerstören.

Betroffen: `packages/fleetplanner-contracts`, `apps/fleetplanner` (apiV1 operator view),
`apps/fleetplanner-web` (OperatorPanel). Keine Migration. Deploy: rebuild `fleetplanner` +
`fleetplanner-web`.

Umgesetzt (2026-07-20): `OperatorView.cqbSoldiers[].userId` (Contract + Route). `flexPeople` im
OperatorPanel als Map-Dedup über beide Quellen; `seatedUserIds` filtert bereits Sitzende raus.
Verdrahtet in `flexPanel`, `flexWaiting`, Sitz-Picker und Drag-Label. tsc grün; Backend 13 = Baseline
(null neue), Web 6 vorbestehend.

## Queued / In Progress - 2026-07-20: Fix — Jäger landen in OHNE STAFFEL, obwohl zugeteilt

Status: ⏳ In Arbeit. Regression aus `bd5c19a`, live gesichtet in `cmrqu6mpp006snz07go27aeil`.
Datenlage dort: `Fighter Squad 2` (kind `fighter_squad`, 0 Units) UND `Staffel 1`/`Staffel 2`
(kind `formation`, 3 bzw. 2 Units).

(1) Die Fighter-Lane wählt `op.fighterSquads.length ? fighterSquads : formations` — **entweder/oder**.
Sobald beide Gruppentypen existieren, gewinnt `fighter_squad`, und die an Formations hängenden Jäger
fallen unter „OHNE STAFFEL", obwohl sie zugeteilt sind (der „VERBAND: STAFFEL 1"-Chip auf denselben
Karten belegt die Zuteilung). Fix: **Vereinigung** — alle `fighter_squad`-Gruppen plus alle
Formations, die tatsächlich Jäger halten.

(2) Das Kompositions-Dropdown auf dem Operator-Board listet nur `view.formations`, deshalb lässt sich
ein Jäger gar nicht in eine `fighter_squad`-Gruppe schieben. Das Backend erlaubt es längst
(`assignUnitToFormation` akzeptiert `SLOTTED_KINDS`) — nur die UI bot es nicht an. Fix: beide
Gruppentypen im Dropdown, per `<optgroup>` getrennt (Staffeln / Verbände). Gleiches im
Fighter-Block des Operator-Panels (`fighterFormations` nutzt denselben Entweder-oder-Ausdruck).

Nur SPA. Keine Migration, kein Contract. Deploy: rebuild `fleetplanner-web`.

Umgesetzt (2026-07-20): Fighter-Lane bildet die Vereinigung (alle `fighter_squad` + die Formations,
die tatsächlich Jäger-Units oder Piloten halten — reine Schiffs-Verbände tauchen dort nicht auf).
`fighterFormations` im Operator-Panel ebenso. Beide Kompositions-Dropdowns (Board-Zeile +
`compUnitRow`) listen jetzt beide Gruppentypen per `<optgroup>` „Staffeln"/„Verbände"; Gate und
Label auf „STAFFEL / VERBAND" erweitert. Die ZUSAMMENSETZUNG-Sektion iteriert beide Kinds, sonst
erscheinen Units in einer Bedarf-Staffel dort fälschlich als „ohne Zuordnung". tsc grün,
Web-Tests 6 = unveränderte Baseline.

## Queued / In Progress - 2026-07-20: Schiffsrolle wird deklariert statt geraten (Gap 1)

Status: ⏳ In Arbeit. Letzte offene Lücke des Konzept-Audits. Bisher wird „ist das ein Jäger?" zur
Laufzeit aus `Ship.role/size/career` geraten (`shipClass()` in `services/composition.ts`).

**Beleg gegen jede Heuristik** (Prod-Katalog, 298 Schiffe, 48 Rollen):
- `size=small` + `maxCrew 1–2` fängt MISC Prospector (Mining), Vulture (Salvage), Pisces Rescue
  (Medical), Hull A + Avenger Titan (Freight), 7× Racing, 8× Pathfinder mit ein.
- Verliert gleichzeitig echte Jäger: Vanguard Warden ist `medium`/`maxCrew 5`.
- Hybriden sind im Katalog wörtlich doppeldeutig: Cutlass Black = `Light Freight / Medium Fighter`,
  Constellation Andromeda = `Medium Freight / Gun Ship`, Vanguard Harbinger = `Heavy Fighter / Bomber`.
  Freelancer MIS ist `Gunship`/`maxCrew 9`, wird aber als schwerer Jäger geflogen.
- Falsch-Positive der aktuellen Regel (`role.includes("fighter")`): Cutlass Black (Frachter!) landet
  in der Jäger-Lane; ebenso Dropship/Interdiction/Pathfinder mit `small`+`Combat`.

Schlussfolgerung (User-Entscheidung): **die Rolle ist keine Schiffs-Eigenschaft, sondern eine
taktische Entscheidung pro Op** — dieselbe Cutlass ist heute Dropship, morgen Escort. Also
deklarieren statt raten: `FleetUnit.roleOverride String?` (null = abgeleitet). Effektive Klasse =
`roleOverride ?? shipClass(ship)`; der Presenter liefert die effektive Klasse in `shipClass`, damit
Lane-Zuordnung, Staffel-Fähigkeit und Bedarf-Matching automatisch folgen. Teilnehmer wählt beim
Anbieten (Katalogwert vorbelegt), Operator überschreibt per Dropdown; Änderung → Audit `unit:role`.
Vokabular (User: volle Klassenliste): Fighter | Transport | Support | Mining | Salvage | Exploration
| Capital | Sub-capital | Ground vehicle.

**Zusätzlich zwei echte String-Bugs** (im selben Commit): `matchesCategory`/`shipClass` prüfen
`career === "transport"` (matcht **1** Schiff — echter Wert ist `Transporter`, 42×) und
`career === "mining"` (matcht **0** — echter Wert ist `Industrial`, 19×). Die Rollen heißen
`Medium/Light/Heavy Freight`, enthalten also weder „transport" noch „cargo" — ~40 Frachter fielen
durch alle Zweige und bekamen ihre Größe als Klasse.

Betroffen: `apps/fleetplanner` (schema+Migration, composition.ts, units.ts, apiV1.ts, presenters),
`packages/fleetplanner-contracts`, `apps/fleetplanner-web` (OfferShip, OperatorPanel, OpDetailPage).
Migration additiv. Beide Changelogs. Deploy: rebuild `fleetplanner` + `fleetplanner-web`.

Umgesetzt (2026-07-20): Migration `20260720140000_unit_role_override`. `SHIP_CLASSES` liegt in den
**Contracts** (Regel 16), `composition.ts` importiert sie; neu `effectiveShipClass(unit)`
(= `roleOverride ?? shipClass(ship)`, ungültige Overrides fallen auf die Ableitung zurück).
Presenter liefert die effektive Klasse in `shipClass` + `roleOverride` separat → alle Consumer
(Lane, Staffel-Auto-Fill, Carrier-Regeln, Bedarf) folgen ohne Einzelanpassung; alle bisherigen
`shipClass(x.ship)`-Aufrufe in formations/cqb/units/apiV1 auf `effectiveShipClass(unit)` umgestellt
(+ `roleOverride` in den jeweiligen Prisma-`select`s).
`matchesCategory` leitet jetzt aus derselben Klasse ab (`CLASS_BY_CATEGORY`) statt eigener
OR-Bedingungen — dadurch verschwindet ein alter Selbstwiderspruch: Large-Frachter war Klasse
„Sub-capital", matchte aber Kategorie „transport". **Reihenfolge in `shipClass` geändert: Zweck vor
Hüllengröße**, sonst fällt jeder große Frachter durch den Transport-Bedarf. Capital/Sub-capital ist
jetzt Fallback für große Hüllen ohne klaren Zweck (Idris, Heavy Gunship). Bomber/Interceptor zählen
als Fighter. Karriere-Strings auf die echten Katalogwerte gezogen (`Transporter`, `Industrial`,
Rollen `… Freight`); „Industrial" allein entscheidet nichts (deckt Mining, Salvage UND Freight ab) —
die Rolle diskriminiert.
SPA: `src/shipRoles.ts` (OFFERABLE_ROLES + deutsche Labels, „Ground vehicle" bewusst nicht wählbar —
Fahrzeuge sind ein eigener unitType), Rollen-Select in `OfferShip` (Modus „ship"), Operator-Dropdown
pro Schiff im Board, „ROLLE: …"-Chip im Roster **nur wenn deklariert** (sonst Rauschen auf jeder Karte).
`PatchUnitRequest`/`RegisterUnitRequest` um `roleOverride` erweitert.
tsc grün. Backend 13 Failures = Baseline, **null neue** (+2 neue Tests grün: Katalog-Vokabular und
Override-Vorrang). Web 6 vorbestehende. Damit sind **alle 9 Gaps des Konzept-Audits geschlossen.**

## Queued / In Progress - 2026-07-20: Roster-Transparenz — Verband sichtbar, Auditlog für Teilnehmer, Carrier-Baum

Status: ⏳ In Arbeit. Zweiter Teil des Konzept-Audits (Gap 7+8), Fundament ist mit `bd5c19a` drin.
Leitsatz des Users: „Es muss alles transparent sein — wenn etwas einem Verband hinzugefügt worden ist,
muss das in der GUI auch für den Teilnehmer sichtbar sein."

(7a) **Verband auf JEDER Einheit sichtbar.** Bisher rendert `unitCard` `formationId` nicht — wer auf
einem Schiff sitzt, das zu „Task Force Alpha" gehört, sieht das im Roster nirgends. Verband-Chip auf
Schiff-/Fahrzeug-/Jäger-Karten + Zeile im „Dein Status"-Panel („Platz X auf Schiff Y · Verband Z").

(7b) **Auditlog für Teilnehmer.** `AuditLog` existiert (~50 Call-Sites) und wird bereits in
`getOperation` geladen (take 50), ist aber nur im Operator-Panel eingeklappt sichtbar. Neu:
`OperationDetail.auditLogs` (Contract) + einklappbare „Aktivität"-Sektion im Roster für eingeloggte
Teilnehmer. Anonyme Public-Viewer bekommen die Liste redigiert (kein Actor-Name) — gleiche
`redact`-Regel wie bei Sitzen/Membern.

(8) **Carrier-Baum im Roster.** `carrierUnitId` wird auf der Detailseite nie gerendert; ein Fahrzeug
im Schiff erscheint als eigenständige Kachel in FAHRZEUGE. Neu: „FÄHRT IN: <Schiff>"-Chip auf der
geladenen Einheit (Fahrzeug + Jäger) und „AN BORD"-Liste auf der Trägerkachel. CQB-Trupp-Chip
existiert seit `bd5c19a`.

(Website-Changelog) **`apps/fleetplanner/src/lib/changelog.ts` ist der SPIELER-sichtbare Changelog**
unter `/handbuch/changelog` — separat von `CHANGELOG.md` (Entwickler). Stand war 2026-06-07, also
um die Roster-Einträge (07-18/07-19/07-20) nachgezogen. **Regel: bei jedem user-sichtbaren Feature
BEIDE pflegen.**

Betroffen: `packages/fleetplanner-contracts` (auditLogs), `apps/fleetplanner` (presenters,
lib/changelog.ts), `apps/fleetplanner-web` (OpDetailPage). Keine Migration. Deploy: rebuild
`fleetplanner` + `fleetplanner-web`.

Umgesetzt (2026-07-20): `OperationDetail.auditLogs` im Contract + Presenter. **Security-Entscheidung
geändert:** `presenters.test.ts` verbot `auditLogs` bisher komplett in der Player-Payload
(„operator-only"). Das kollidiert mit der Transparenz-Anforderung. Neue Grenze: eingeloggte Viewer
sehen das Log, **anonyme bekommen eine leere Liste** (nicht nur redigierter Actor) — dieselbe Linie
wie bei Captain-/Leader-Identitäten. Guard-Test entsprechend umgestellt (prüft jetzt
`out.auditLogs === []` für `role: null`), `hangarShares` bleibt komplett verboten.
SPA: `unitChips()` (Staffel-/Verband-/FÄHRT-IN-/AN-BORD-Chips) auf jeder Unit-Karte, `groupOfUnit()`
löst Staffel→Verband auf, `placement()` erweitert „Dein Status" um Verband/Träger/Slot/Captain +
neue Einträge für CQB-Trupp- und Staffel-Platzierung, einklappbares „MISSIONS-LOG" (`logOpen`).
Website-Changelog um 3 Einträge (07-18/07-19/07-20) nachgezogen + CLAUDE.md Regel 8 auf ZWEI
Changelogs erweitert (Entwickler `CHANGELOG.md` + Spieler `lib/changelog.ts`).
tsc grün (Backend + Web). Backend 13 Failures = Baseline, **null neue**; Web 6 vorbestehende.
Damit sind alle 9 Audit-Gaps geschlossen bis auf: Jäger-Typ ist weiterhin abgeleitet
(`shipClass` aus Katalogdaten, kein eigener `unitType`) — bewusst offen gelassen, wäre ein
Katalog-/Migrationsthema.

## Queued / In Progress - 2026-07-20: Roster-Fundament — Verband/Staffel-Hierarchie, Gruppen-Captain, CQB-Slots, Jäger-Carrier

Status: ⏳ In Arbeit. Ergebnis eines Konzept-Audits (User-Vorgabe vs. Ist-Stand). Bestätigte Lücken:
(3) `CompositionGroup` ist flach — kein `parentId`, also kein „Staffel 1 + Staffel 2 bilden einen Verband";
(4) kein Captain/Leader auf Gruppen (nur `FleetUnit.captainId` + Sitz `order===0`), also kein Staffel-
Captain und kein Trupp-Captain (`CqbSignup` hat weder `order` noch Rollenfeld);
(5) CQB-Trupp hat keine echten Slots — flache Member-Liste + Zähler statt „Kachel mit 4 Plätzen";
(2) Jäger können nicht in Schiffen transportiert werden (Carrier-Relation nur Fahrzeug→Schiff,
CQB-Group→Schiff);
(9) Bug: Carrier-Route erlaubt `unitType: {in:["vehicle","ship"]}` als geladene Einheit → Schiff-in-Schiff,
obwohl `registerUnit` das verbietet.
Nicht in diesem Schritt (User-Reihenfolge „Fundament zuerst"): Gap 7 (Verband/Auditlog-Transparenz für
Teilnehmer) + Gap 8 (Carrier-Baum im Roster) folgen danach.

Modell-Entscheidung: **Verband = `kind:"formation"`** (kann Schiffe direkt UND Staffeln enthalten),
**Staffel = `kind:"fighter_squad"`** (Kapazität = Bedarf `squadSize`, default 2), **Trupp = `kind:"squad"`**.
`CompositionGroup.parentId` (self, `onDelete: SetNull`) hängt Staffel/Trupp unter einen Verband.
`FleetUnit.formationId` bleibt der generische „gehört zu Gruppe"-Zeiger (Schiff→Verband, Jäger→Staffel);
Verband eines Jägers wird über `staffel.parentId` abgeleitet. Bestandsdaten bleiben gültig (Formation mit
direkt zugewiesenen Jägern rendert weiter) — keine Daten-Migration, nur additive Spalten.

Änderungen: Migration `CompositionGroup.parentId`, `CompositionGroup.leaderId` (Staffel-/Trupp-Captain),
`CqbSignup.slotIndex` (Slot im Trupp, 0 = Captain). Backend: `formations.ts` (Parent setzen/lösen,
`setGroupLeader`), `cqb.ts` (Slot-basierte Platzierung, Slot 0 ⇒ Captain, Leader-Sync), `units.ts` +
Carrier-Route (Jäger→Schiff erlauben, Schiff-in-Schiff verbieten). Gap 6: Personen-Picker zieht bei
Partner-Events zusätzlich die Mitglieder der geteilten Partner-Guilds (Spieler muss min. einmal
eingeloggt gewesen sein — kein Freitext/Platzhalter). Contracts: `parentId`/`leader`/`slots`.
SPA: Roster rendert Verband → Staffel verschachtelt; CQB-Trupp als N Slots mit Slot 0 = Captain;
OperatorPanel: Staffel/Trupp einem Verband zuordnen, Captain setzen, Jäger-Carrier wählen.
Deploy: Migration + rebuild `fleetplanner` + `fleetplanner-web`.

Umgesetzt (2026-07-20): Migration `20260720090000_roster_foundation` (`CompositionGroup.parentId` +FK
+Index, `CqbSignup.slotIndex`, `FleetUnit.formationSlot` — alle nullable/additiv). `formations.ts`:
`setGroupParent` (1 Ebene, self/too_deep-Guards), `nextFreeSlot` (Units + Personen teilen EINEN
Slot-Raum), `setMemberSlot` (Tausch statt Doppelbelegung), `fighterSquads()` mit Legacy-Fallback auf
Formations, Auto-Fill zielt wieder auf `fighter_squad`. `cqb.ts`: alle Join-Pfade über `joinData()`
→ Slot; Detach/Unbundle setzt `slotIndex: null`; `bundleSquad` vergibt Slots in Reihenfolge.
`units.ts` + Carrier-Route: Jäger ladbar, Schiff-in-Schiff verboten, Fighter trägt nichts.
Neu `services/people.ts` → `assignablePeople` (Host-Guild + distribuierte/partners-sichtbare
Partner-Guilds, dedupliziert, Host zuerst) im OperatorView; SPA-Picker ersetzt `getGuildSettings`.
Routen: `PUT /groups/:gid/parent`, `PUT /member-slot` (+Audit `group:parent`/`group:captain`/`group:slot`).
Contracts: `GroupMemberSchema` (slotIndex), `formationSlot`, `parentId`/`carrierUnitId` auf Gruppen,
`assignablePeople`, `SetGroupParentRequest`, `SetMemberSlotRequest`. SPA: CQB-Kachel als N Slots
(Slot 1 = CAPTAIN, „FREI"), Verband-Chip + „FÄHRT IN"-Chip im Roster, Captain-Tag, OperatorPanel
Verband-Dropdown + ★CPT-Button (Trupps, Staffeln, Fighter-Units).
tsc grün (Backend + Web). Backend-Tests: 13 Failures vs. 14 auf Baseline → **null neue** (eine
vorbestehende Contract-Fixture repariert); Web: 6 vorbestehende (login/overview/recurrence).
OFFEN (Gap 7+8, User-Reihenfolge): Verband-Anzeige auf Schiff-/Fahrzeug-Karten + im „Dein Status",
Auditlog für Teilnehmer sichtbar, Carrier-Baum (Fahrzeug/Jäger im Schiff) im Roster.

## Queued / In Progress - 2026-07-19: Jäger Auto-Fill auch für Bestand (Button)

Status: ⏳ In Arbeit. Auto-Fill soll auch bereits akzeptierte, staffellose Jäger treffen. Operator-
Button „Auto-Fill" im Fighter-Block: `autoFillAllFighters(operationId)` iteriert alle accepted Fighter
ohne `formationId` (nach createdAt) durch dieselbe erste-freie-Slot-Logik. Endpoint
`POST /operations/:id/fighter-squads/auto-fill` (operator), Client `autoFillFighters`. Nur Backend+SPA.
Deploy: rebuild fleetplanner + fleetplanner-web.

PIVOT (2026-07-19, User-Entscheidung): Jäger-Staffel = **Verband (Formation)**, nicht fighter_squad-Group
(User legt „Staffel 1/2" als Formations an + weist Fighter dort zu). Umbau: Auto-Fill zielt auf
Formations (Kapazität = fighter_squad-Requirement squadSize, default 2); `placeInSquad`/`reassignSignup`/
add-member/assign akzeptieren jetzt kind `formation`; `OperationDetail.formations` trägt `members`
(Piloten); Roster-Fighter-Lane gruppiert nach Formation (Cap aus needs.fighterSquadSize); OperatorPanel
Fighter-Block iteriert `view.formations` (+Pilot → Formation, Auto-Fill, Late); Kompositions-Dropdown
listet nur noch Verbände. `fighterSquads` (Contract/Operator-View) bleibt, im SPA ungenutzt. tsc grün.

## Queued / In Progress - 2026-07-19: Jäger Auto-Fill in erste freie Staffel

Status: ⏳ In Arbeit. Beim Akzeptieren eines Fighters (ohne Staffel) automatisch der ERSTEN
`fighter_squad`-Group mit freiem Platz zuweisen (belegt = Fighter-Units + Personen-Piloten < targetSize,
nach `order`). Alle voll → bleibt OHNE STAFFEL. KEINE neuen Staffeln erzeugen (Staffelzahl = Bedarf, fix).
Helper `autoAssignFighterToSquad` in formations.ts, aufgerufen aus `setUnitStatus` (accepted).
Nur Backend. Deploy: rebuild fleetplanner. Keine Migration.

## Queued / In Progress - 2026-07-19: Late-Arrival (nachkommen +ETA) + Operator-direkt-Fighter-Platzierung

Status: ⏳ In Arbeit. Zwei Features in einem Deploy.
(A) **Operator platziert Piloten direkt in Jäger-Staffeln** (ohne eingebrachtes Fighter-Schiff): reuse
CQB-Personen-Infra — `placeInSquad`/`reassignSignup` akzeptieren bereits kind `fighter_squad`; neuen
Endpoint `POST /cqb-teams/:groupId/members` + `/assign` auf `fighter_squad` relaxen. `OperationDetail.
fighterSquads` bekommt `members` (Personen-Signups); Roster-Staffel-Karte zeigt Piloten; OperatorPanel
Fighter-Block mit „+ Person".
(B) **Late-Arrival „nachkommen" +ETA (HH:MM)**: `lateEta String?` auf FleetUnit, SeatAssignment,
CqbSignup (+Migration). Contracts (FleetUnit/Seat/members lateEta + `SetLateArrivalRequest`). 3 PATCH-
Endpoints (owner oder operator). SPA: gelbe Markierung „⏱ EST 21:00" auf Unit-Karten/Sitzen/CQB-Members
+ Setz-Control. Deploy: rebuild fleetplanner + fleetplanner-web + Migration.

Umgesetzt (2026-07-19): (A) OperatorPanel „JÄGER-STAFFELN · PILOTEN EINTEILEN"-Block (+Pilot-Picker,
reuse `memberPicker`/`addCqbTeamMember`; assign/add-member akzeptieren jetzt `fighter_squad`).
`OperationDetail.fighterSquads.members` + Roster-Staffel-Karte zeigt Piloten. (B) `lateEta` auf 3
Modellen (Migration `20260719120000_late_arrival`), Contracts (Seat/FleetUnit/members lateEta +
`SetLateArrivalRequest`), 3 PATCH-Endpoints (owner-or-operator), `LateArrival`-Komponente (gelbe
„⏱ EST HH:MM" + `<input type=time>`-Control), verdrahtet in Unit-Card/Sitz/CQB-Member/Fighter-Pilot +
OperatorPanel-Soldaten. Backend+Web tsc grün. 6 vorbestehende app.test-Failures (login/overview/
recurrence) unabhängig — auf clean master identisch. OFFEN: ggf. self-service CQB/Pilot-Late im Roster.

## Queued / In Progress - 2026-07-19: Fighter-Domäne aufräumen (#3 Bedarf, #4 Überfüll-Zuteilung, #2 Staffel im Roster)

Status: ⏳ In Arbeit. Aus Live-Event cmrqu6mpp006snz07go27aeil: Fighter/Staffel/Bedarf-Logik verworren.
Ziele: (a) Jäger-Bedarfsanzeige konsistent (Requirement `fighter_squad` count/squadSize — parallele
materialisierte `fighter_squad`-Groups vs `formation`-Groups entwirren), (b) Operator kann Jäger
auch bei erfülltem/überfülltem Bedarf platzieren/zuteilen (aktuell `fighterEmptyO = max(0,count-filled)`
→ 0 Slots blockiert), (c) Staffel-/Formation-Zuteilung (`FleetUnit.formationId`) im Roster/Board sichtbar
gruppieren. Danach separat: #5 CQB (Operator kann JEDE Person — auch Ship-Seat-Insassen — einem
CQB-Team zuweisen) + #1 Late-Arrival (HH:MM). Betroffen: `apps/fleetplanner-web` (OperatorPanel,
OpDetailPage), evtl. `apps/fleetplanner` (needs.ts/presenters), evtl. Contracts. Deploy: rebuild
fleetplanner-web (+fleetplanner falls Backend). Migration nur falls Schema.

Umgesetzt (2026-07-19, no-migration): Jäger-Staffeln = joinbare Karten im Roster (Fighter binden via
`formationId` an `fighter_squad`-Group). `assignUnitToFormation` akzeptiert jetzt kind `formation`+
`fighter_squad` (nie durch Ziel-Größe gedeckelt → #4). `OperationDetail`+`OperatorView` liefern
`fighterSquads` (+ Detail `formations`) → Roster gruppiert Fighter-Lane nach Staffel, „Ohne Staffel"
für Rest (#2). Fighter-Lane rendert keine „Jäger"-Platzhalter mehr → Bedarf konsistent aus einer
Quelle (#3). Operator-Dropdown listet Staffeln+Verbände. Betroffen: contracts, presenters.ts,
formations.ts, apiV1.ts (operator view), OpDetailPage, OperatorPanel + Test-Fixtures. Backend-tsc grün
nach `db:generate` (stale Prisma-Client).

#5 umgesetzt (2026-07-19): Operator fügt jede Person einem CQB-Team zu. Neuer Endpoint
`POST /operations/:id/cqb-teams/:groupId/members {userId}` (requireOperator) → bestehendes
`placeInSquad` (upsert CqbSignup accepted, no cap, löscht crewRequest). Contract `AddCqbMemberRequest`.
Client `addCqbTeamMember`. OperatorPanel: pro CQB-Team „+ Person"-Picker (Guild-Members-Suche).
OFFEN als nächstes: #1 Late-Arrival (HH:MM) + evtl. Operator-direkt-Fighter-Platzierung (User-Frage).

## Queued / In Progress - 2026-07-18: Teilnahme-Status-Feedback nach Anmeldung (OpDetail)

Status: ⏳ In Arbeit. FR: nach Anmeldung (v.a. eigenes Schiff einbringen) bekommt der Spieler
kein Statusfeedback — `signupState==="waitlist"` (pending Ship-Offer) rendert im SPA nichts, nur
`"joined"` zeigt „Du bist Teilnehmer". Fühlt sich an wie „nicht angemeldet".
Fix (nur SPA, client-side aus vorhandenen Daten): neue „DEIN STATUS · BEREITS ANGEMELDET"-Karte in
[apps/fleetplanner-web/src/pages/OpDetailPage.tsx](apps/fleetplanner-web/src/pages/OpDetailPage.tsx)
— listet meine eingebrachten Schiffe (`units.captain.id===me.id`) mit Status (pending=„noch nicht
bestätigt" gelb / accepted=„bestätigt" grün / rejected=„abgelehnt" rot), meine belegten Sitze und
Flex-Anmeldung; generischer Waitlist-Fallback für `crewAssignmentRequest`. Keine API-/Contract-Änderung.
Deploy: rebuild fleetplanner-web. Keine Migration.

Follow-up (gleicher Tag): pending eingebrachte Schiffe waren im Board unsichtbar (Lanes rendern nur
`accepted`) → wirkte wie „Schiff verschwunden". Jetzt werden pending Units im passenden Lane
mitgerendert (ausgegraut, Tag „WARTET AUF BESTÄTIGUNG"); Nicht-Captains sehen statt Claim-Buttons
einen Hinweis; Header-Count + `filled` bleiben accepted-only. User-Entscheidung: „alle pending" sichtbar.

## Queued / In Progress - 2026-07-18: CLAUDE.md re-init (stale Workspace-/Architektur-Doku)

Status: ⏳ In Arbeit (nur Doku). `/init`-Refresh: Workspace-Tabelle um `fleetplanner-web`,
`fleetplanner-contracts`, `error-page`, `mission-cover` ergänzt; neue Architektur-Punkte 15
(SPA `fleetplanner-web` + nginx-Front-Door + SSR jetzt sekundär) & 16 (`fleetplanner-contracts`
= Single Source of Truth für API-Typen); Quirk „stale contracts/dist bricht lokalen SPA-Typecheck";
Deploy-/Dev-Command-Beispiele um `fleetplanner-web` erweitert. Kein Code, kein Deploy.

## Queued / In Progress - 2026-07-10: Fleetplanner UX-Feedback (Jericho Ramirez)

Status: ⏳ In Arbeit. 4 Punkte aus Feedback-Ticket:
1. **Feedback-Button auffindbar** — bereits erledigt (2026-07-09 Nav-Eintrag `nav.feedback`).
2. **Schiff aus Schiffsliste → Hangar** — `/ships` (ShipsPage) war read-only; pro-Zeile
   „In Hangar"-Button (`addHangarShip`), `IM HANGAR`-Tag für vorhandene. Session in ShipsPage
   durchgereicht (App.tsx Route), Hangar-Set beim Login geladen.
3. **Hinzufügen-Button näher an Schiffsname** — ProfilePage Hangar-Suchergebnis: Button direkt
   hinter den Namen gerückt (Meta nach rechts).
4. **Turret AN/AUS eindeutiger** — OpDetailPage Sitz-Toggle (`s.active ? "AUS":"AN"`) las sich als
   Status statt Aktion; auf verb-basiertes/status-klares Label umgestellt.
Betroffen: `apps/fleetplanner-web` (ShipsPage, ProfilePage, OpDetailPage, App.tsx, i18n).
Deploy: rebuild fleetplanner-web. Keine Migration.

## Queued / In Progress - 2026-07-09: Feedback in Hauptnavigation (SPA)

Status: ⏳ In Arbeit. Feedback war seit IA-merge-C nur noch als Tab in `/konto` erreichbar
(`/feedback` → Redirect `/konto/feedback`) — im SPA-Nav-Rail nicht sichtbar genug (User-Report).
Fix: neuer NavItem `nav.feedback` → `/konto/feedback` (icon `chat`, `auth:true`) in `NAV_GROUPS`
(konto-Gruppe) in `apps/fleetplanner-web/src/nav.ts`; i18n-Key `nav.feedback` (de/en).
Deploy: rebuild fleetplanner-web. Keine Migration.

## Queued / In Progress - 2026-07-03: SC-Tools in Top-Seitennavigation + mining.doesi.wtf

Status: ⏳ In Arbeit. (1) SC-Tools raus aus Handbuch-Submenu → eigener Top-Level-Sidebar-Eintrag.
Nav-Item `/sc-tools` (info-Gruppe), eigene `ScToolsPage` (SEO + DocPage slug=sc-tools),
`/handbuch/sc-tools` → Redirect auf `/sc-tools`; sc-tools aus `HandbuchPage`-SECTIONS entfernt.
(2) Neuer Tool-Link `https://mining.doesi.wtf/` in `scTools.ts` TOOLS.
Betroffen: `apps/fleetplanner-web` (nav.ts, App.tsx, Sidebar unverändert, ScToolsPage, i18n de/en),
`apps/fleetplanner` (services/scTools.ts). Deploy: rebuild fleetplanner + fleetplanner-web. Keine Migration.

## Queued / In Progress - 2026-06-29: Stream-Event Phase B1 — Streamer-Links (self-service)

Status: ⏳ In Arbeit. `OperationStream`-Model (userId?, platform twitch|youtube|vdo_ninja|other,
url, label) + Migration. Self-service: jeder mit Op-Zugriff trägt eigenen Stream ein; Löschen =
Owner oder fleetoperator. Erster Stream setzt `isStreamEvent=true`. Contracts (OperationStream +
OperationDetail.streams + AddStreamRequest), Service `streams.ts` (Muster resourceLinks), API
POST/DELETE `/operations/:id/streams`, SPA OpDetail „STREAMS"-Sektion + Icons twitch/youtube.
B2 (Live-Status) + B3 (Discord-Embed) später. Deploy: rebuild fleetplanner + fleetplanner-web + Migration.

## Queued / In Progress - 2026-06-29: Admin-Console Operationen-Metriken verfeinern

Status: ⏳ In Arbeit. SuperAdmin system-health/metrics erweitern:
- **Operationen-Aufschlüsselung** nach Visibility: statt nur Gesamtzahl ("31 live") →
  `private / partners / public` einzeln (z.B. 11 Private, 4 Partner, 20 Public).
- **Neue Metrik "Aktivster Discord für Events"** + Events-pro-Discord-Aufstellung
  (Operation→guildId→Guild.name, count), damit inaktive Discords erkennbar sind.
- **E2E-User/-Guild ausblenden** aus allen Zählungen (E2E_GUILD_ID `100000000000000001`
  + zugehörige Test-User). Betrifft system-health-Endpoint + ops-metrics-Service.

Betroffen: `apps/fleetplanner` (metrics/system-health service + route), `apps/fleetplanner-web`
(Admin/System-Page). Deploy: rebuild fleetplanner + fleetplanner-web. Keine Migration.

## Queued / Planned - 2026-06-29: "Fleetplanner Light" — Design-Doc (FR-P2, kein Code)

Status: 📝 Nur Planungs-Dokument. `docs/FR-P2-fleetplanner-light.md` + Roadmap-Zeile.
Feature: jeder Guild-Member darf "Light"-Ops anlegen (Deep-Link, ohne Discord-Bot);
fleetoperator = "Org-Operator" (voller Discord-Flow); Op-Tier `personal|org` + Upgrade.
Kein Code in diesem Schritt — Implementierung nur auf explizite Freigabe.

## Queued / In Progress - 2026-06-29: Stream-Event-Markierung + Filter (FR-P3, Feedback exrelax)

Status: ⏳ In Arbeit (branch `feat/stream-event`, basiert auf master `c258ca8`). Phase A (MVP).
Feedback exrelax: Operation als Stream-Event markieren → eigenes Icon in Liste/Detail/Discord
+ Filter (nur Stream / Stream ausblenden). Phase B (Twitch/YT/vdo.ninja-Streamer-Links) verschoben.

**Änderungen:**
- Schema: `Operation.isStreamEvent Boolean @default(false)` + Migration `*_op_stream_event`
  (ALTER TABLE ADD COLUMN, Postgres-Prod). Vorbild: `squadLinkVoiceEnabled`.
- Contracts (`packages/fleetplanner-contracts`): `isStreamEvent` in `OperationSummarySchema`
  (→ Detail erbt), `CreateOperationRequestSchema` (default false), `EditOperationRequestSchema` (optional).
- API: `operations.ts` (CreateOperationInput + create/update), `apiV1.ts` (create + patch
  durchreichen), `presenters.ts` (OpListRow + presentOperationSummary).
- Discord: `discord.ts` `createScheduledEvent` + `updateScheduledEvent` Event-Name mit
  🔴-Präfix bei Stream-Events (sichtbares Icon im Discord-Event).
- SPA (`fleetplanner-web`): `opForm.ts` (shared form-feld), `client.ts` (create+edit body),
  `WizardPage` (Toggle Schritt 1 + Review), `EckdatenForm` (Autosave-Toggle-Karte),
  `Icons.tsx` (`i-stream` Broadcast-Symbol), `OpDetailPage` (Hero-Badge),
  `CalendarPage` (Badge in Liste+Agenda-Card + Filter-Toggle Alle/Nur/Aus).

Deploy: Rebuild `fleetplanner` (Schema/Migration/API/Discord) + `fleetplanner-web` (SPA).
Migration läuft automatisch beim Container-Start. Keine neue ENV.

## Completed - 2026-06-28: Monitoring + Ops-Metriken, Feedback-Anhänge, Token-Kopierbutton — `ff8cda6` + `fd829dd`

Status: ✅ Deployed (LXC 103: fleetplanner + fleetplanner-web + monitoring rebuilt, grafana
restart). Datenfund: es gibt eine Legacy-Sichtbarkeit `guild` (neben private/partners/public,
~7 Ops in prod) — `OP_VISIBILITIES` kennt sie nicht. Ops-Total nutzt daher `count()` (alle),
die benannten Buckets bleiben private/partners/public; Summe der Buckets < Total ist erwartet
(Fix `fd829dd`). Falls `guild` konsolidiert werden soll → separater Task. Betroffen: `apps/fleetplanner` (services/metrics.ts,
services/systemHealth.ts, routes/apiV1.ts), `packages/fleetplanner-contracts` (SystemHealthResponse
+ OperationsMetric), `apps/fleetplanner-web` (SystemPage, FeedbackPage, PartnershipsPage, api/client,
api/types, i18n), `apps/monitoring/alerts.yml`, `deploy/grafana/dashboards/rdoc-suite-overview.json`.

Vier Aufgaben (User):
1. **Monitoring an neue Gegebenheiten.** Analyse: Stack war nach Voice-Removal bereits sauber
   (keine toten Scrape-Jobs/Dashboards) — nur der `rdoc-suite-relay`-Alert-Kommentar war Altlast →
   entfernt. „Anpassen" = neue Ops-Metriken (Punkt 3) ergänzt.
2. **Ops-Metriken.** `fleetplanner_operations_total` + `fleetplanner_operations_visibility{visibility}`
   Gauges; 2 Grafana-Panels. In der Admin-Konsole (SystemPage) neue OPERATIONEN-Kachelsektion,
   gespeist aus `getSystemHealth().operations` (total/private/partners/public).
3. **Feedback-Bild-Anhänge** wiederhergestellt (SSR→SPA-Parität-Verlust): `POST /api/v1/feedback`
   multipart (`screenshots`, ≤4×8MB, image/*) → Discord-Attachments; SPA-Bildauswahl. Multipart-Plugin
   + `sendDiscordChannelMessage(…, attachments)` waren schon da, nur Route+UI fehlten.
4. **Partner-Token Kopieren-Button** in PartnershipsPage (navigator.clipboard).

Hinweis: Parallel existieren überlappende Änderungen im Branch `test/spa-coverage-final` (eigener
Worktree) — Kopierbutton + Operationen-Page. Auf User-Wunsch trotzdem alles auf master gebaut.

Deploy: Rebuild `fleetplanner` (Metriken/Health/Feedback/Contracts) + `fleetplanner-web` (UI) +
`monitoring` (alerts.yml gebacken). Grafana liest Dashboards per Bind-Mount → restart genügt.
Keine Migration, keine neuen ENV.

## Completed - 2026-06-28: Superadmin Cross-Guild-Bypass entfernen (außer Admin-Console) — `9ebd221`

Status: ✅ Deployed (LXC 103, fleetplanner + fleetplanner-web rebuilt, keine Migration). Betroffen: `apps/fleetplanner` (auth/middleware.ts, services/guilds.ts,
routes/apiV1.ts, routes/api.ts), `apps/fleetplanner-web` (WizardPage, CalendarPage,
DiagnosticsPage, PartnershipsPage, TemplatesPage). Tests: guilds.test.ts u.a.

**Problem:** Superadmin (`User.role`) wurde überall operativ als `fleetoperator` jeder Guild
behandelt (`effectiveOpRole`, `requireGuildRole`, `requireGuildOperator`, Inline-Checks in
apiV1 + Frontend `|| superadmin`). Dadurch konnte ein Superadmin in Guilds, in denen er nur
`crew` ist (z.B. per Login-Auto-Sync frisch angelegte Membership nach Bot-Install), Events
erstellen/verwalten und alle seine Guilds als Operator-Guilds sehen.

**Entscheidung (User):** Superadmin verhält sich außerhalb der Admin-Console wie ein
normaler User mit seiner echten `GuildMembership.role`. Sichtbarkeit ≠ Befugnis:
- **Serverübersicht / Guild-Sicht** ist membership-basiert — JEDER User (inkl. Superadmin)
  sieht genau die Discords, in denen er eine Rolle (>= crew) hat; keine Rolle → nicht gelistet.
- **Operieren** (Op erstellen/verwalten, Settings, force-delete) erfordert eine echte
  `fleetoperator`-Membership in der jeweiligen Guild. God-Mode/Cross-Guild bleibt
  ausschließlich in der Admin-Console (`/admin`, `requireSuperadmin`, instance-management).

**Änderungen:**
- Backend-Authz Bypass raus: `effectiveOpRole` (guilds.ts), `requireGuildRole` (middleware),
  `requireGuildOperator` + Inline `ctx.user.role === "superadmin"`-Klauseln in apiV1
  (guild settings GET/PATCH, fleet, diagnostics, channels, member-role, op-create,
  templates list/apply). `canApproveUnits` (api.ts) korrigiert automatisch via effectiveOpRole.
- Frontend `|| superadmin` aus den operativen Guild-Filtern entfernt (Wizard/Kalender/
  Diagnostics/Partnerships/Templates → nur echte `fleetoperator`-Guilds).
- `deleteUnit`/`unclaimSeat`-Routes übergeben effektive Guild-Rolle (`effectiveOpRole`)
  statt roher Instanz-Rolle (behebt auch latenten Bug für echte Guild-fleetoperators).
- Guild-Listen (session, op-liste, /api/v1/guilds) bleiben bei rohem `listUserGuilds`
  (membership-basiert für alle). KEIN superadmin-Spezialfilter — der zwischenzeitlich
  eingebaute `listVisibleGuilds` wurde nach User-Klarstellung wieder entfernt (Folge-Commit).
- BEHALTEN superadmin: `requireSuperadmin` + alle instance-management Endpunkte, maintenance-
  Bypass (app.ts), nav `/admin`/`/admin/system`, AdminPage/SystemPage/ProfilePage-Badge.

Deploy: `9ebd221` (Backend+UI) + Folge-Commit (listVisibleGuilds-Revert, nur `fleetplanner`).
Keine Migration, keine neuen ENV. Daten unverändert (crew-Rows bleiben, nur Authz ändert sich).

## Queued / In Progress - 2026-06-24: Security-Review-Härtung (6 Befunde)

Status: ⏳ In Arbeit. Betroffen: `apps/fleetplanner` (app.ts, session.ts, env.ts, e2eAuth.ts,
prisma schema + neue Migration, auth.ts, Dockerfile), `apps/fleetplanner-web` (nginx.conf,
Dockerfile), `apps/mission-cover` (package.json, Dockerfile), root `pnpm-lock.yaml`.

Externer Security-Review listete 6 Befunde; alle adressiert:

1. **Doppelte/konfliktäre Security-Header.** nginx `add_header` lag auf Server-Ebene und wurde
   vom Proxy-`location /` geerbt → API/SSR-Antworten trugen NGINX-Header (`X-Frame-Options: DENY`,
   `frame-ancestors 'none'`) UND die Backend-`onSend`-Header (`SAMEORIGIN`/`'self'`) doppelt+
   widersprüchlich. Fix: nginx-Header nur noch dort, wo nginx selbst Inhalt ausliefert
   (`@spa`, Static-Assets) via `include security-headers.conf`; Server-Ebene entfernt →
   proxied Backend-Antworten tragen NUR die Backend-Header (kanonisch). Backend-Frame-Policy
   auf `DENY`/`frame-ancestors 'none'` vereinheitlicht (eine Policy app-weit).
2. **E2E-Login-Seam.** Bereits secret-gated + nur `e2e-*`. Zusätzlich: in `NODE_ENV=production`
   bleibt der Seam AUS, außer `E2E_ALLOW_IN_PROD=1` ist explizit gesetzt; optionales
   `E2E_TEST_LOGIN_EXPIRES` (ISO) → nach Ablauf 404. Lauter Startup-Warn bleibt.
3. **Session-IDs als Bearer.** `UserSession.id` (cuid) war direkt der Cookie-Wert. Jetzt:
   Cookie = `crypto.randomBytes(32)` hex (64 Zeichen), DB speichert nur `sha256(token)` in
   neuem Feld `tokenHash @unique`; Lookup per Hash. PK `id` bleibt intern. Migration
   `20260624120000_session_token_hash` (nullable Spalte → Alt-Sessions werden ungültig =
   einmaliger Logout-all, akzeptiert).
4. **`trustProxy: true`.** Ersetzt durch explizite CIDR-Allowlist (Loopback + RFC1918),
   env-konfigurierbar via `TRUST_PROXY`. Defense-in-depth hinter Caddy→nginx.
5. **Dockerfile.** `--no-frozen-lockfile` → `--frozen-lockfile` (Lockfile vorher regeneriert,
   sonst Build-Fail); fleetplanner-Runtime läuft als non-root (`USER node`, `chown` data+app).
6. **Dependency-Audit.** Echte deployte High: `playwright` 1.49.1 → 1.55.1 in mission-cover
   (npm-Pin + 3× Docker-Image-Tag `mcr.microsoft.com/playwright:v1.55.1-noble` synchron).
   Übrige Highs sind Phantome aus dem veralteten Lockfile (`apps/relay-bots`, `apps/bot` —
   beide beim Voice-Removal 2026-06-12 gelöscht, aber im Lockfile verblieben) bzw. Prisma-
   Dev-Tooling (`@prisma/dev>hono`, nicht Runtime). `pnpm install --lockfile-only` entfernt die
   Phantome.

Deploy: Rebuild `fleetplanner` (Backend-Header/Session/trustProxy/Dockerfile) UND
`fleetplanner-web` (nginx-Header) UND `mission-cover` (playwright). Migration läuft via
entrypoint. ENV neu in prod: ggf. `TRUST_PROXY` (sonst Default RFC1918), KEIN
`E2E_ALLOW_IN_PROD` setzen.


## Completed - 2026-06-24: Caddy /vod route entfernt — TWITCH-Generator auf eigene LXC

Status: ⏳ PR. Nur `deploy/caddy-rdoc/Caddyfile` betroffen.

TWITCH-Generator zog von co-hosted (`suite.raumdock.org/vod`, loopback 9444 auf LXC 103) auf
eine **dedizierte LXC 105 `vod`** (10.10.10.3, eigener Caddy, `vod.raumdock.org`) um, weil 103
überlastet war. Damit entfällt die `handle_path /vod*`-Route (+ `/vod`→`/vod/` Redirect) im
`suite.raumdock.org:9443`-Block. nginx-101 SNI-Route `vod.raumdock.org → 10.10.10.3:443` und
DNS-A-Record existieren bereits. Nach Merge: 103 `git pull` + `caddy validate` + `docker compose
restart caddy-rdoc` (admin off → kein reload, Restart nötig, kurzer suite-weiter TLS-blip).
Anschließend TWITCH-Generator-Stack auf 103 abgeräumt (compose down + Verzeichnis/Image entfernt).


## Queued / Planned - 2026-06-24: Caddy-Route /vod → TWITCH-Generator (co-hosted, separates Repo)

Status: ⏳ Queued. Nur eine Datei in DIESEM Repo betroffen: `deploy/caddy-rdoc/Caddyfile`.

TWITCH-Generator (separates Projekt/Repo, Pattern wie RDOC-LRC / SquadLink) wird auf LXC 103
unter `/opt/TWITCH-Generator` als EIGENES Compose-Projekt deployt (eigene
`docker-compose.prod.yml`, Loopback-Bind `127.0.0.1:9444:9443`, Login + Whisper/LLM-Pipeline).
Es terminiert kein TLS — der bestehende `caddy-rdoc` (host network, `:9443`) frontet es.

Änderung hier: neuer `handle_path /vod*`-Block im `suite.raumdock.org:9443`-Site-Block, der auf
`127.0.0.1:9444` reverse-proxyt. `handle_path` strippt `/vod`, daher läuft die App mit
`ROOT_PATH=/vod` (baut ihre Links mit Prefix). Auth/Session liegt in der App selbst
(USERS + Session-Cookie), nicht in Caddy. Block muss VOR dem Catch-all-`handle {}` stehen
(Caddy ordnet `handle_path` path-spezifisch vor dem matcher-losen `handle`, Reihenfolge im
File egal — aber zur Lesbarkeit zwischen /downloads und /metrics einsortiert).

Kein neuer Service im `docker-compose.prod.yml` dieses Repos — TWITCH-Generator bleibt
getrennt. Deploy-Reihenfolge: erst TWITCH-Generator hochfahren (Port 9444 lauscht), dann
Caddy neu laden (`docker compose -f docker-compose.prod.yml up -d caddy-rdoc`).


## Completed - 2026-06-23: Voice-Empfänger persistieren + Pending-Drop-Fix (Operator-Konsole Follow-up)

Status: ✓ Deployed (2026-06-23), Commit `be259bb`, master. Prod-Build `fleetplanner` +
`fleetplanner-web` grün; Migration `20260623120000_op_voice_recipients` applied,
Tabelle `OperationVoiceRecipient` vorhanden, Server listening.

Follow-up zum Operator-Konsole-Redesign (`dbd436c`).

**#1 Per-Recipient Voice (backend + frontend):** SquadLink = EIN geteilter Raum-Token je Op
(HMAC(secret, `op-<id>-command`)) — kein Per-User-Token. „Empfänger" = Grant-Liste von userIds
(wer den Link bekommen darf). Heute holen nur Leiter/Operatoren den Link (`requireCoverManager`).
- Prisma: neues Model `OperationVoiceRecipient` (operationId, userId, @@unique) + Migration
  `20260623120000_op_voice_recipients`.
- Routes `apiV1.ts`: `GET /operations/:id/voice/recipients` (operator-gated) → `{userIds}`;
  `PUT /operations/:id/voice/recipients` (operator-gated, write) Body `{userIds:string[]}` =
  ganze Menge ersetzen. `GET /squadlink`-Gate erweitert: gewährter Empfänger ODER Cover-Manager
  bekommt den Link (vorher nur Manager).
- Frontend `client.ts` + `VoicePanel.tsx`: Local-State → echte API (Laden beim Mount, PUT bei
  Toggle/ALLE ZUWEISEN), csrf-Prop von der Konsole.

**#2 Pending-Drop entfernt (Domänen-Fehler):** Eine anstehende Einheit ist ein SCHIFF/SQUAD,
dessen Captain bei `accept` automatisch auf Sitz 0 der EIGENEN Einheit gesetzt wird
(`services/units.ts`). Drop auf einen fremden Sitz → Captain doppelt besetzt. „Person auf Sitz
ziehen" wird bereits korrekt durch Flex-Personen-Drag bedient. Daher Pending-Drag-to-Seat
zurückgebaut → nur „Annehmen"-Button (+ Ablehnen-✕) bleibt; Flex-Drag unverändert.



## Completed - 2026-06-23: Operator-Konsole Redesign (Variante A „Tabs + Live") — fleetplanner-web

Status: ✓ Deployed (2026-06-23), Commit `dbd436c`, master. Prod-Build `fleetplanner-web` grün.

Backend-offen (README, Follow-up): individueller Voice-Empfänger-Endpunkt + Pending→Sitz-Owner-Mapping
beim Drop — vorerst Local-State bzw. README-literal (accept + assignSeat captain).

Design-Handoff (`START_HERE.md` + `IMPLEMENTATION_PLAN.md` + Prototyp `Operator-Konsole
Redesign.dc.html`, Variante A). Ziel: einheitliches Autosave + Feld-Status + weniger
Vollreload-Flackern in der Operator-Konsole. SPA-only (`apps/fleetplanner-web`), API
unverändert (vorhandene Endpunkte). Kein neuer Backend-Endpunkt (Voice-Empfänger-Token
bleibt Prototyp-/Local-State, README-Backend-Klärung offen).

Betroffen: `components/OperatorConsole.tsx`, `OperatorPanel.tsx`, `EckdatenForm.tsx`,
neu `components/fieldSave.tsx` (Provider + `useFieldSave` + `<SaveDot>` + `GlobalSaveBadge`
+ `debounce`), neu `components/VoicePanel.tsx`, `Icons.tsx` (+`copy`,+`grip`),
`styles.css` (+`@keyframes pulseDot`/`popIn`), `test/app.test.tsx`.

Umsetzung:
- **Feld-Status-Modell** (`idle|saving|saved|error`), Provider in OperatorConsole → ein
  globaler Save-State über alle Tabs; `<SaveDot id>` pro Feld, `GlobalSaveBadge` im Header.
  Text debounced 600 ms, Toggles/Selects/Status sofort.
- **Status-Header** (sticky, immer über den Tabs): Titel + Voice-Schnellschalter +
  GlobalSaveBadge; Zeile 2 inline Segmented-Status-Control (sofort, Bestätigung nur
  `cancelled`) + KPI-Streifen.
- **Tabs** prominenter (Pills 11px/17px, aktiv cyan+Glow) + Zähler-Badges; neue Tab-IA:
  Flotte&Board · Eckdaten · Voice · CQB · Verbände · Fragen · Admin. OperatorPanel bekommt
  `section`-Prop, damit die Fleet-Familie auf eigene Tabs aufgeteilt wird (Blöcke existieren
  bereits als Konstanten).
- **EckdatenForm**: `dirty`/Save-Bar entfernt → Autosave + SaveDot je Feld.
- **OperatorConsole Admin**: „Veröffentlichen" Submit → Autosave; Serie-erstellen/-stoppen
  behalten Bestätigung (destruktiv/erzeugt viele Objekte).
- **OperatorPanel**: lokaler optimistischer `units`-State (kein Parent-`onChanged()`-Vollreload
  je Board-Aktion mehr; Rollback per Server-Resync bei Fehler), Drag-and-Drop für anstehende
  Einheiten auf offene Sitze (accept + Owner→Sitz), Verband-Zuordnung für ALLE Einheitstypen
  (Board-Select + Composition-Tree), SaveDot an Inline-Edits.
- **Voice-Tab**: Master-Toggle (`squadLinkVoiceEnabled`), Raum-Link (read-only + Kopieren),
  Empfänger-Liste (besetzte Sitze + Leiter, dedupe, Rolle) mit Link-Toggle (Local-State bis
  Backend-Endpunkt steht).

Tests: `manage-status-apply`/`tpl-publish`-Submit-Flows auf Autosave/inline umstellen,
`edit-save`→Autosave, `accept-*` ggf. auf Drop. CHANGELOG-Eintrag folgt.

## Queued / Planned Step - 2026-06-23: Kalender-Status-Bug + RDOC-RTC-Bot aus Discord-Diagnose entfernen — Branch master

Status: In Arbeit (2026-06-23).

Zwei Fixes (Fleetplanner):

1. **Kalender ignorierte Op-Status.** `apps/fleetplanner-web/src/pages/CalendarPage.tsx` leitete
   das Status-Label rein aus Zeit/Kapazität ab (`statusOf`) und filterte beim Event-Mapping nur
   `draft` raus. Eine auf `cancelled` (oder `locked`/`completed`) gesetzte Op zeigte im Kalender
   weiterhin „OFFEN". Fix: `op.status` ins `Ev`-Objekt durchreichen; `statusOf` wertet expliziten
   Status (cancelled→„ABGESAGT" rot, completed→„ABGESCHLOSSEN", locked→„GESPERRT") vor der
   Zeit/Kapazitäts-Heuristik aus. Abgesagte Ops in Monatskacheln gedimmt + durchgestrichen +
   roter Akzent; opCard dimmt cancelled wie done.

2. **RDOC-RTC-Bot + Companion-OAuth-App vollständig dekommissioniert** (Voice-Bridge-Bot,
   nicht mehr genutzt — Voice-Stack raus seit 2026-06-12, LiveKit seit 2026-06-18). Umfang:
   - `runDiscordInstallDiagnostics` (`apps/fleetplanner/src/services/discordDiagnostics.ts`):
     RDOC-RTC-Bot-Check (`/cc`, Bridge-Voice, Strategy-Channels) + `RDOC_RTC_PERMS` entfernt;
     unter „Server → Discord-Diagnose" bleibt nur der RDOC-Fleetplanner-Bot.
   - Dead env vars entfernt: `DISCORD_RDOCRTC_CLIENT_ID`, `DISCORD_RDOCRTC_BOT_TOKEN`,
     `DISCORD_RDOCRTC_PUBLIC_KEY`, `DISCORD_COMPANION_BOT_ID`, `DISCORD_COMPANION_BOT_KEY`
     aus `apps/fleetplanner/src/config/env.ts`, `.env.example` (root + fleetplanner). Die
     Companion-OAuth-App zeigte auf die RDOC-RTC-App und hatte keinen Code-Consumer mehr
     (der `/auth/discord/companion/*`-Flow existiert nicht).
   - Stale Kommentare in `providers.ts` + Tests (`providers.test.ts`, `openapi.test.ts`)
     bereinigt.
   - Docs: `CLAUDE.md` Bot-Tabelle/Permissions/Architektur-Pickup; `README.md` Quickstart +
     Env-Gruppen + Doc-Links; tote Voice-Stack-Guides `docs/admin-guide.md` +
     `docs/commander-guide.md` gelöscht (Historie im Mergelog/CHANGELOG).
   - Historische Docs (CHANGELOG-Historie, ältere MERGELOG-Einträge, `docs/security-review.md`,
     `docs/archiv/*`) absichtlich NICHT umgeschrieben — Snapshots.
   - Hinweis: Bot ggf. zusätzlich im Discord-Server kicken / Developer-Portal-App löschen —
     reine Discord-Aktion, nicht im Code.

## Completed - 2026-06-18: Kalender „Aktuell laufende Operationen" + Schiff-Rückzug entlässt Crew in Zuteilungspool — Branch master

Status: Done — deployed 2026-06-18. Commit `86fd062` (Feature) + `5c9207e` (Compose-Fix:
`monitoring.depends_on.livekit` war nach LiveKit-Removal verwaist → „depends on undefined
service", blockierte den Build). Beide Images (`fleetplanner` + `fleetplanner-web`) auf
LXC 103 gebaut, livekit-Orphan-Container entfernt, beide Container Up + healthy.

Zwei Features (Fleetplanner):

1. **Kalender — „Aktuell laufende Operationen" ganz oben.** In `apps/fleetplanner-web/src/pages/CalendarPage.tsx`
   eine prominente Sektion über dem Page-Header rendern, die alle Ops mit Status `starting`
   oder `in_progress` zeigt — monatsübergreifend (nicht an die sichtbare Monatsauswahl gebunden),
   da „läuft jetzt". Datenquelle ist das bereits geladene `ops` (`listOperations(true)`).

2. **Schiff-Rückzug entlässt besetzte Crew in den Zuteilungspool.** Wenn ein Captain sein Schiff
   zurückzieht (`deleteUnit`, OpDetail „Mein Schiff zurückziehen" / Operator „Einheit entfernen")
   gehen die in den Sitzen sitzenden Spieler bisher still verloren (Cascade-Delete der Seats).
   Künftig: vor dem Löschen die besetzte Crew (NICHT der zurückziehende Captain — der zog
   sein Schiff selbst raus; Crew getragener Vehicles inkl.) als `CrewAssignmentRequest` in
   den Op-Pool zurückstellen → erscheinen wieder in `view.crewRequests` zur Neuverteilung.
   Gleiche Re-Pool-Logik beim `reject` (setUnitStatus),
   damit abgelehnte Schiffe ihre Crew nicht still verlieren. Backend: `apps/fleetplanner/src/services/units.ts`.

## Queued / Planned Step - 2026-06-18: LiveKit (WebRTC SFU) entfernen — orphaned seit Voice-Removal — Branch master

Status: Done (ausgeführt 2026-06-18). Restore-Plan archiviert in `docs/LIVEKIT-ARCHIVE-2026-06.md`.

Ausgeführt:
- Service raus aus `docker-compose.prod.yml` (+ `caddy.depends_on`), `docker-compose.yml`
  (dev, war livekit-only) gelöscht, `livekit.yaml` gelöscht.
- `deploy/caddy-rdoc/Caddyfile`: `voice.raumdock.org`-Block raus.
- `.env.prod.template`: `LIVEKIT_*`-Block + recreate-livekit-Kommentar raus.
- `apps/fleetplanner/src/config/env.ts`: `LIVEKIT_URL/API_KEY/API_SECRET` + `RELAY_LIVEKIT_ROOM`
  raus; `package.json`: ungenutzte Dep `livekit-server-sdk` raus; Test-Setups bereinigt
  (`__tests__/setup.ts`, `__tests__/db/setup-env.ts`). `openapi.test.ts` Banned-List unverändert
  (negative Assertion, harmlos).
- **Monitoring** (User-Wunsch „entsprechend anpassen"): `prometheus.yml` `rdoc-suite-livekit`
  Scrape-Job raus; `alerts.yml` `rdoc-suite-relay`-Gruppe raus (Metriken kamen von
  bridge/relay-bots, weg seit 2026-06-12); Grafana-Dashboard `rdoc-suite-overview.json` —
  19 tote Voice-Stack-Panels gefiltert (7 LiveKit, Relay/Relay-Bots, Bridge-Activity/WS),
  App-Services-Row-Titel `/ bridge` entfernt. Dashboard via Node neu serialisiert (2-space),
  JSON validiert.
- `CLAUDE.md`: Ports-Tabelle + Naming-Konvention auf LiveKit-Removal aktualisiert (Verweis aufs Archiv).

Hinweis: README-Architektur-Diagramm + Mermaid nennen LiveKit noch (historischer
Voice-Narrativ-Block, schon vor diesem Schritt teils veraltet) — bewusst nicht angefasst.

Geplant war (Original-Befund):

Befund: `livekit`-Service (Container `rdoc-suite-livekit`, Media 7881/tcp+7882/udp) ist seit
Voice-Stack-Removal 2026-06-12 (bridge/bot/relay-bots weg) verwaist. Kein laufender Suite-Service
konsumiert ihn mehr:
- `apps/fleetplanner`: deklariert `livekit-server-sdk` (package.json:25), aber **0 Imports** in
  `src/`. `LIVEKIT_*`-Env nur in Tests gesetzt. Kein Runtime-Use.
- `mission-cover` / `error-page` / `monitoring`: kein LiveKit.
- `apps/companion`: nutzt `livekit-client`, aber separater `companion-v*`-Track, nicht in
  Prod-Compose; sein LiveKit-Pfad lief über die gelöschte Bridge → ebenfalls tot. Aktuelle
  Voice-Richtung = RDOC SquadLink Lite (P2P-WebRTC, eigener init-server), NICHT LiveKit.

Cleanup-Schritte (wenn ausgeführt):
- `docker-compose.prod.yml`: `livekit`-Service + Ports 7881/7882 + `livekit.yaml`-Mount + evtl.
  `depends_on`-Refs entfernen. `livekit.yaml` im Repo löschen.
- `.env.prod.template`: `LIVEKIT_URL` / `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` /
  `LIVEKIT_NODE_IP` + Recreate-Kommentar entfernen.
- `apps/fleetplanner/package.json`: ungenutzte Dep `livekit-server-sdk` entfernen.
- `apps/fleetplanner/src/config/env.ts`: `LIVEKIT_URL/API_KEY/API_SECRET` + `RELAY_LIVEKIT_ROOM`
  Zod-Felder entfernen; Test-Setups (`__tests__/setup.ts`, `__tests__/db/setup-env.ts`,
  `__tests__/api/openapi.test.ts`) entsprechend bereinigen.
- Infra (User, außerhalb Repo): LXC-101-DNAT-Regel 7881/7882 → 10.10.10.97 zurückbauen.

Offene Entscheidung vor Ausführung: Voice-Redesign soll laut Memory auf SquadLink-Lite-P2P
gehen → LiveKit kommt voraussichtlich nicht zurück. **User bestätigen lassen, dass das
Redesign LiveKit nicht wiederverwendet, bevor gelöscht wird.**

## Queued / Planned Step - 2026-06-18: Suite-wide GitHub Release v1.0.0 — Branch master

Status: Done (commit 162093e, tag v1.0.0, Release https://github.com/cccdemon/RDOC-Suite/releases/tag/v1.0.0).

Ziel (User): erste suite-weite Release-Marke **v1.0.0** auf GitHub (Tag + Release mit Notes,
kein CI-Build — `companion-build.yml` triggert nur auf `companion-v*`). Companion bewusst
**ausgeschlossen** aus den 1.0-Notes (apps/companion + Workflow bleiben unangetastet, nichts
gelöscht).

- `.gitignore`: `addOns/`, `msi/`, `nsis/` ergänzt — lokale Binär-Artefakte (CCO/MissionCover
  Zips, VoiceMesh-Installer), gehören nicht ins Repo. `videos/` war bereits ergänzt.
- `CHANGELOG.md`: oberster `## [Unreleased]`-Block → `## [1.0.0] - 2026-06-18` gestempelt,
  frischer leerer `[Unreleased]` darüber. (Companion-Altblöcke `[1.0.0]`/`[1.0.1]` 2026-06-05
  sind historisch und bleiben — doppelter Anchor kosmetisch, kein Rewrite der Tiefenhistorie.)
- Commit: `.gitignore` + `pnpm-lock.yaml` + `CHANGELOG.md` + dieses Mergelog. addOns/msi/nsis
  bleiben untracked (jetzt ignoriert).
- Tag `v1.0.0` (annotated) auf HEAD, Push via gh-Credential-Helper, GitHub Release v1.0.0.

## Queued / Planned Step - 2026-06-16: Op-Beitritt während laufender Op (started) erlauben — Branch master

Status: Done.

Problem: Op „schon gestartet" (status `in_progress`/`starting`) → niemand kann sich mehr
eintragen, obwohl CQB-Teams/Schiffssitze offene Plätze zeigen (Bug-Report: „Squad hat 4
Plätze, aber niemand kann sich eintragen"). Registrierung war auf `open`/`draft` gegated.

Entscheidung (User 2026-06-16): **Alles** (CQB-Squads + offene Schiffssitze) bleibt während
einer laufenden Op besetzbar. `locked`/`completed`/`cancelled` weiter gesperrt.

- `fleetplanner-web OpDetailPage.tsx`: `canJoin` Status-Set `open|draft|starting|in_progress`
  (statt nur `open`). Gilt für Schiffssitz-Claim, „Freien Platz nehmen"-Card, CQB-Join.
- `fleetplanner apiV1.ts` CQB-Signup-Route: Status-Gate analog erweitert (war `open`/`draft`).
- Seat-Claim-Route Status-Gate analog geprüft/erweitert.

Frontend + API → Deploy `--build fleetplanner fleetplanner-web`.

## Queued / Planned Step - 2026-06-16: Admin-Gildenliste — bot-lose Gilden auto-ausblenden — Branch master

Status: Done.

Problem: In der Admin-Konsole (Discord-Server-Panel) bleiben Gilden ewig in der Liste,
auch wenn ihr Bot entfernt wurde. Einzige Aktion war `Bannen` — zu hart für „Bot ist
einfach weg". `deactivateGuild()` existierte mit 0 Aufrufern; Fleetplanner-Bot ist
REST-only (kein Gateway → kein `guildDelete`-Event).

Entscheidung (User 2026-06-16): **Auto-Sweep beim Laden + Soft-Hide** (kein Ban,
kein Hard-Delete).

- `services/discord.ts`: neuer `checkGuildBotPresence(guildId)` → `"present" | "absent"
  | "unknown"`. NUR 403/404 = `absent`; 429/5xx/Timeout/Netz = `unknown` (NICHT
  deaktivieren). Bewusst nicht `fetchGuildBasic` wiederverwendet (das konflatiert alle
  Fehler zu `null` → würde Gilden bei Rate-Limit fälschlich verstecken).
- `services/guilds.ts`: `sweepGuildPresence()` — in-memory gedrosselt (max 1×/5 min/
  Prozess), iteriert aktive+nicht-gebannte Gilden, `absent` → `deactivateGuild`. Skippt
  die synthetische E2E-Gilde (`100000000000000001`). `listAllGuildsForAdmin` Where-Filter:
  zeigt nur noch `active=true OR bannedAt!=null` (inactive-unbanned = ausgeblendet).
- `routes/apiV1.ts` `GET /api/v1/admin/guilds`: `await sweepGuildPresence()` vor dem
  Listen, damit gerade-entfernte Gilden sofort raus sind.

Reversibel: Bot neu hinzufügen → `installGuild` reaktiviert (active=true) → Gilde
zurück in Liste. Ban-Knopf bleibt unverändert. Backend-only → Deploy `--build fleetplanner`.

## Queued / Planned Step - 2026-06-16: SEO B3 — Landing-Copy + neue "Technobabble"-Doc-Section — Branch master

Status: Done.

- Landing-Body (web.ts GET `/`): Intro-Absätze mit Zielbegriffen angereichert (Org-Tool,
  Flotten-Einsätze, Schiffs-/Sitzplätze, Crew-Anmeldung, Discord-Event, Mining/Combat/Fracht,
  Event mit Anmeldung, Flotten-Management, Partner-Server). H2 „Handbuch" → „Star-Citizen-
  Operationen planen". Kein Keyword-Stuffing, lesbarer Fließtext.
- Neue Handbuch-Section `technobabble` (Doc-Slug `whatis-tech`): jargon-dichte Technik-Version
  von „Was ist das". pages.ts `whatIsTechBody()`, docContent.ts Builder + BUILDERS-Slug,
  SPA HandbuchPage SECTIONS+sectionContent+SECTION_DESC, web.ts Crawler HANDBUCH_SLUG/DESC.
  Mini-Cross-Link in beiden Richtungen (was-ist-das ⇄ technobabble).
- "Was ist das" (einfache Sprache) inhaltlich unverändert, nur Link zur Technik-Version.

WICHTIG — Voice-Stack im Technobabble korrekt: KEIN LiveKit (User-Ansage 2026-06-16
„LiveKit kann raus"). Voice = RDOC SquadLink Lite (serverloses P2P-WebRTC-Mesh,
squadlink://connect HMAC-Deep-Link). Memory reference_rdoc_voice_modes damit veraltet.

Frontend+Backend → Deploy `--build fleetplanner fleetplanner-web`. CHANGELOG.md.

## Queued / Planned Step - 2026-06-16: SEO A2 + C6 — Crawler-SSR-Meta + Event-Rich-Results — Branch master

Status: Done.

Decke über A1 (das war client-seitig, JS-abhängig). A2/C6 liefern Suchmaschinen
server-gerendertes, indexierbares HTML pro öffentlicher URL — JS-unabhängig. Nutzt die
bestehende API-only-Ausnahme der Unfurl-Routen (apps/fleetplanner/src/routes/web.ts).

A2 — neue Crawler-Routen in web.ts (nur Bot-UAs via nginx, Menschen → SPA):
- GET `/` (Landing): H1 + Keyword-Intro + Liste kommender öffentlicher Ops (interne Links
  zur Crawl-Discovery) + WebApplication/Organization-JSON-LD + canonical.
- GET `/handbuch/:section` + `/handbuch`: rendert echten Doc-Text via getDocContent(slug)
  (whatis/how-to/changelog/sc-tools/why-unsigned). Unbekannt/roadmap → noindex.
- GET `/rechtliches/:section` + `/rechtliches`: license/impressum/datenschutz.
- Gemeinsamer Helper `seoDoc()` (canonical + OG + robots + optional JSON-LD, KEIN
  meta-refresh) + `jsonLdScript()` (escaped `<`).

C6 — GET `/ops/:id` Unfurl-Doc aufgewertet: canonical, schema.org/Event-JSON-LD für
ÖFFENTLICHE Ops, meta-refresh entfernt, echter Body-Text. robots: noindex für private ODER
vergangene Ops (scheduledAt < now) → Index bleibt sauber, nur kommende öffentliche Ops
erzeugen Event-Rich-Results. Polls-Doc analog auf seoDoc umgestellt.

Routing:
- apps/fleetplanner-web/nginx.conf: `location = /` + `location ~ ^/(handbuch|rechtliches)(/|$)`
  bekommen Bot-UA-Check (error_page 420 → @ogbot → backend), wie /ops/:id. Alte prefix-
  `location /handbuch|/rechtliches` entfernt (vom regex-location verdeckt).
- public/robots.txt: `Disallow /fleetplanner/ops/` ENTFERNT (sonst crawlt Google die Event-
  Seiten nie); per-Page robots-meta steuert Index (privat/vergangen = noindex, kein Leak).

Folge-Idee (offen): dynamische sitemap.xml mit kommenden öffentlichen Ops.
Frontend+Backend → Deploy `--build fleetplanner-web fleetplanner`. CHANGELOG.md.

## Queued / Planned Step - 2026-06-16: SEO A1 — per-Route <title>/meta im SPA — Branch master

Status: Done.

Problem: alle SPA-Routen teilten sich den einen statischen index.html-`<head>` → gleicher
Title/Description/Canonical für jede URL. Schwächt Indexierung der öffentlichen Seiten.

A1 (Quick Win, rein client-seitig): neuer Hook `apps/fleetplanner-web/src/seo.ts`
`useSeo({ title, description?, canonical?, noindex? })` — setzt beim Routenwechsel
document.title (+ " — RDOC Fleetplanner" Suffix), meta description, link[rel=canonical]
(default window.origin+pathname), og:title/og:url/og:description, twitter:title/description,
robots (noindex für gated). Erstellt/aktualisiert die Tags im Head.

Verdrahtet auf öffentliche/indexierbare Seiten:
- CalendarPage (Landing /), OpDetailPage (Op-Titel + generierte Description), HandbuchPage
  (pro Section-Label), RechtlichesPage (pro Section), ShipsPage ("Star-Citizen-Schiffe"),
  LoginPage (noindex).
Gated-Seiten (admin/konto/guilds) rufen den Hook nicht → behalten App-Default-Title (noindex
ohnehin via robots.txt). Folgt A2+C6 (Crawler-SSR-Meta + Event-JSON-LD) als größeres Feature.

Frontend-only → Deploy `--build fleetplanner-web`. CHANGELOG.md [Unreleased].

## Queued / Planned Step - 2026-06-16: Google Search Console Site-Verification — Branch master

Status: Done.

GSC HTML-File-Verify. Datei muss am Origin-Root erreichbar sein
(https://suite.raumdock.org/google0c3c1ce4d4ba9739.html). Gleiches 2-Layer-Routing wie robots.txt:
- apps/fleetplanner-web/public/google0c3c1ce4d4ba9739.html (Inhalt: `google-site-verification: …`)
- apps/fleetplanner-web/nginx.conf: `location = /google0c3c1ce4d4ba9739.html` (try_files $uri =404)
- deploy/caddy-rdoc/Caddyfile: `handle /google0c3c1ce4d4ba9739.html` → reverse_proxy 127.0.0.1:3210
  (vor Catch-all-Redirect).
Deploy `--build fleetplanner-web` + caddy-rdoc restart.

## Queued / Planned Step - 2026-06-16: Fleetplanner-Frontpage SEO ("Google ready") — Branch master

Status: Done.

Frontpage `/` = OperationenPage (öffentliche Ops-Liste), public URL
https://suite.raumdock.org/fleetplanner/. index.html-`<head>` war bare (nur title + fonts).

Umgesetzt (apps/fleetplanner-web):
- index.html: meta description/keywords/author/robots/theme-color, canonical, Open-Graph
  (og:title/description/url/image/type/site_name/locale), Twitter summary_large_image,
  favicon-Verweise; JSON-LD WebApplication + Organization. og:image =
  /fleetplanner/assets/operation-hero.png (vorhandenes Asset). Root-relative URLs werden
  von Vite mit BASE_PATH (/fleetplanner/) umgeschrieben; meta-URLs absolut hartkodiert.
- public/robots.txt: Allow Crawl, Disallow gated/dynamische Pfade (/konto /admin /guilds/settings
  /login /api-docs /ops/), Sitemap-Verweis.
- public/sitemap.xml: nur stabile öffentliche Routen (/, /handbuch*, /rechtliches*).

Frontend-only → Deploy `--build fleetplanner-web`. CHANGELOG.md [Unreleased].

Origin-Root-Routing (gelöst, 2026-06-16): Google sucht robots.txt am Origin-Root
(suite.raumdock.org/robots.txt), nicht unter /fleetplanner/. Zwei Layer angepasst:
- deploy/caddy-rdoc/Caddyfile (prod-Proxy, host-network): `handle /robots.txt` +
  `handle /sitemap.xml` → reverse_proxy 127.0.0.1:3210 (fleetplanner-web), VOR der
  Catch-all `handle { redir → /fleetplanner }`, die sie sonst 302-redirected hätte.
- apps/fleetplanner-web/nginx.conf: `location = /robots.txt` + `location = /sitemap.xml`
  (try_files $uri =404) — exact-match schlägt den Catch-all `location /` (SSR-Proxy), der
  die statischen dist-Dateien sonst überdeckt. Vite kopiert public/ an den html-Root.
- robots.txt Sitemap-Zeile → https://suite.raumdock.org/sitemap.xml (Origin-Root).
Repo-Root RDOC-Suite/Caddyfile ist NICHT prod (compose mountet deploy/caddy-rdoc/Caddyfile)
— stale, nicht angefasst.

Follow-up offen: per-Route dynamische <title>/meta (SPA) für nicht-Landing-Seiten.

## Queued / Planned Step - 2026-06-16: Op-Hero-Cover skalieren (contain statt cover) — Branch master

Status: Done.

Problem: Op-Detailseite Hero-Cover-Box (16:9) croppt `operation-hero.png` per `objectFit: cover` →
Radar/Tactical-Mode-Grafik + Text am Rand abgeschnitten. User: "muss immer in den Rahmen passen".

Fix: apps/fleetplanner-web/src/pages/OpDetailPage.tsx:722 `objectFit: "cover"` → `"contain"`.
Bild skaliert komplett in die Box; Button hat bereits `background: #0a1622` für Letterbox-Ränder.
Lightbox (Z.1028) nutzt schon `contain` — jetzt konsistent.

Frontend-only → Deploy `--build fleetplanner-web`. CHANGELOG.md [Unreleased].

## Queued / Planned Step - 2026-06-15: SquadLink Lite Deep-Link für Operationscommandanten — Branch master

Status: Done.

Umgesetzt (Dateien):
- packages/fleetplanner-contracts/src/index.ts: `EditOperationRequest.squadLinkVoiceEnabled` (opt),
  `OperationDetail.squadLinkVoiceEnabled` (required). → Contracts-Package muss neu gebaut werden
  (Docker macht das; lokal `pnpm --filter @rdoc-suite/fleetplanner-contracts build` falls dev).
- apps/fleetplanner: config/env.ts (3 SQUADLINK_* vars), prisma schema + migration
  20260615160000_op_squadlink_voice, services/squadLink.ts (HMAC-Mint + Link-Builder),
  services/operations.ts (updateOperation-Feld), routes/apiV1.ts (GET …/squadlink + PATCH-Feld),
  api/presenters.ts (Feld in OperationDetail), .env.example, __tests__/api/contracts.test.ts (Fixture).
- apps/fleetplanner-web: api/client.ts (getSquadLink + editOperation-Feld), components/EckdatenForm.tsx
  (VOICE-Toggle), components/SquadLinkPanel.tsx (neu), pages/OpDetailPage.tsx (Panel-Mount).
- CHANGELOG.md [Unreleased].

Kern: Room-Join-Token = HMAC-SHA256(ROOM_AUTH_SECRET, room) hex; WS-Connect prüft nur diesen HMAC
(`main.rs:494 auth.check`), KEIN Session-Store-Lookup → Direktlink läuft nicht ab, kein Sofort-Join-Zwang.
Weg A (Fleetplanner mintet Token selbst). Scope: EINE CommandNet-Session pro Op (`op-<opId>-command`),
Commander = op.leaders; Link erst ab Status `starting`/`in_progress`.

Prod (LXC 103, 2026-06-15): SQUADLINK_* in /opt/RDOC-Suite/.env ergänzt — Secret server-seitig aus
/opt/RDOC-SACompanion/.env kopiert (hash-verifiziert), WS=wss://squadlink.raumdock.org/ws,
STORE_URL=https://apps.microsoft.com/detail/9N9NR49QFBF4. Backup .env.bak.20260615.
Kein nginx-Change (Endpoint unter /api/v1/). Frontend → `--build fleetplanner-web`.

(Verlauf: Queued → in progress → Done.)

---

## Queued / Planned Step - 2026-06-15: Admin „System & Logs"-Panel (Observability) — Branch master

User will einen Admin-Log: was das System macht, wo es klemmt, Dienst-Status, Live-Log der Syncs,
welche Fehler passiert sind — **Historie bis 10 Tage zurück**. Entscheidungen (User): Live = Auto-
Refresh-Polling (~5s, kein SSE); Dienst-Status-Scope = **DB + Scheduler + Syncs** (keine Bridge-/
LiveKit-/Discord-Pings).
- **Schema:** neue Tabelle `SystemEvent` (level `info|warn|error`, category, message, detail-JSON,
  createdAt) + Migration `20260615180000_system_events`. Retention 10 Tage, Pruning bei jedem
  Scheduler-Tick.
- **Service:** [systemEvents.ts](apps/fleetplanner/src/services/systemEvents.ts) (`recordEvent`
  fire-and-forget, `listSystemEvents`, `pruneSystemEvents`) +
  [systemHealth.ts](apps/fleetplanner/src/services/systemHealth.ts) (`getSystemHealth` → DB-Ping,
  Scheduler-Zustand, Sync-Status inkl. stale-Erkennung).
- **Eingehängt:** Ship-/Location-Sync (Start/Erfolg/Fehler-Events), globaler Fastify-Error-Handler
  (5xx → `http.error`-Event), Scheduler-Ticks (Prune). 
- **Routen (superadmin):** `GET /api/v1/admin/system/health`, `GET /api/v1/admin/system/events`.
  Contracts + OpenAPI erweitert.
- **SPA:** neue Seite `SystemPage` unter `/admin/system` (Nav „System", superadmin-gated): Dienst-
  Ampeln, Sync-Status + „Sync jetzt", Live-Event-Log mit Level-/Kategorie-Filter + Auto-Refresh.
- Build: fleetplanner (Backend+Contracts) + fleetplanner-web. **Migration** (läuft via entrypoint
  `prisma migrate deploy`).

## Queued / Planned Step - 2026-06-15: Catalog-Sync hängt auf „Läuft" — Stale-Claim-Recovery — Branch master

User: Der Standortkatalog „synced dauernd". Diagnose auf Prod: `LocationSyncState.running=true`
seit einem am 2026-06-08 gestarteten, nie abgeschlossenen Lauf (Container-Restart/Deploy mitten im
Sync). Der atomare Claim (`updateMany where running:false`) hatte **keine Stale-Recovery** → ein
gecrashter Lauf blockiert jeden weiteren Sync für immer; die UI zeigt dauerhaft „Läuft". Derselbe
Bug steckte im Ship-Sync.
- Sofort-Fix auf Prod: `UPDATE "LocationSyncState" SET running=false` (Flag entklemmt; letzter
  *abgeschlossener* Lauf war erfolgreich, 1955/1955). Ship-Sync war gesund.
- Code: `runLocationSync` ([locations.ts](apps/fleetplanner/src/services/locations.ts)) +
  `runSync` ([shipSync.ts](apps/fleetplanner/src/services/shipSync.ts)) claimen jetzt auch einen
  **stale** Claim (`running:true AND updatedAt < now-30min`). `updatedAt` (`@updatedAt`) wird beim
  Claim auf now gesetzt, ein laufender Sync < 30 min blockiert Overlaps weiterhin korrekt.
- Build: nur fleetplanner (Backend). Kein Schema/Migration.

## Queued / Planned Step - 2026-06-15: Schiffsdatenbank — Bilder + klickbare Schiffe — Branch master

User: In der Schiffsdatenbank (`/ships`, [ShipsPage.tsx](apps/fleetplanner-web/src/pages/ShipsPage.tsx))
haben Schiffe keine Bilder und sind nicht klickbar.
- **Bild im Datenmodell vorhanden, aber nicht exponiert:** `Ship.imageUrl` (star-citizen.wiki
  `media[0].source_url`, [scwiki.ts:53](apps/fleetplanner/src/services/scwiki.ts#L53)) wurde von
  `presentShip` nicht zurückgegeben.
- Contract: `ShipSummarySchema` um `imageUrl: string|null|optional` erweitert
  ([packages/fleetplanner-contracts/src/index.ts](packages/fleetplanner-contracts/src/index.ts)).
- Presenter: `presentShip` nimmt `imageUrl` aus dem Ship-Row und gibt es durch
  ([presenters.ts](apps/fleetplanner/src/api/presenters.ts)). `searchLocalShips` liefert bereits
  das volle Ship-Objekt inkl. `imageUrl`; `/api/v1/hangar`-Select erweitert (nutzt `include: ship`,
  hat `imageUrl` schon).
- SPA: ShipsPage zeigt jetzt eine Thumbnail-Spalte; Klick auf eine Zeile öffnet eine Lightbox mit
  dem großen Bild (Pattern aus [OrgFleetPage.tsx](apps/fleetplanner-web/src/pages/OrgFleetPage.tsx)
  wiederverwendet). Zeilen ohne Bild bleiben unverändert (kein 404-Spam, `onError`-Hide).
- **Follow-up (Bilder kamen nicht): Sync las falsches Feld.** Prod-DB hatte 288 Schiffe, 0 mit
  `imageUrl`. Ursache: die SC-Wiki-API liefert Artwork heute unter `images[].thumbnail_url` /
  `original_url`, nicht mehr unter `media[].source_url`. `normalise()` in
  [scwiki.ts](apps/fleetplanner/src/services/scwiki.ts) liest jetzt `images` (mit `media`-Fallback).
  **Nach Deploy einmal Catalog-Sync (force) auslösen**, damit alle 288 Schiffe `imageUrl` bekommen.
- Build: fleetplanner (Backend+Contracts) + fleetplanner-web. Kein Schema/Migration. Re-Sync nötig.

## Queued / Planned Step - 2026-06-15: Polls-Fixes — Deep-Link-404, Bearbeiten (nur vor 1. Stimme), maxChoices-Input — Branch master

User-Feedback nach Erstdeploy:
1. **Deep-Link 404** auf `/fleetplanner/polls/:id`: der `fleetplanner-web`-nginx hat eine explizite
   SPA-Route-Allowlist; `/polls` fehlte → `location /polls { try_files $uri @spa; }` ergänzt
   ([nginx.conf](apps/fleetplanner-web/nginx.conf)). Nur fleetplanner-web neu bauen.
2. **maxChoices „2 aus Beton"**: das Number-Feld klemmte bei jedem Keystroke auf `min 2`
   (`Math.max(2, …)` im onChange) → nicht editierbar. PollCreatePage nutzt jetzt String-State,
   freie Eingabe, Clamp erst onBlur/Submit. Gleiche Lösung im Edit-Form.
3. **Nachträglich bearbeiten** (war nur schließen/löschen): neuer `PATCH /api/v1/polls/:id` mit
   `UpdatePollRequest` (title/description/options/closesAt/allowAddOptions/resultsVisibility/maxChoices/status).
   Service `updatePoll` ersetzt `closePoll`. **Constraint (User): Bearbeiten nur vor der ersten
   Stimme** — jede inhaltliche Änderung wird bei `votes>0` mit 409 abgelehnt; Schließen (`status`)
   und Löschen bleiben jederzeit möglich. SPA: `PollEditForm` in der Verwaltungs-Sektion der
   PollDetailPage, „Bearbeiten"-Button nur wenn `totalVotes===0`, sonst Hinweis.
- Contracts: `UpdatePollRequest`/`UpdatePollOption` + openapi (SCHEMAS + PATCH-Body). Client:
  `updatePoll`, `closePoll` sendet jetzt `{status:"closed"}`.
4. **OG / Link-Vorschau** fehlte bei Poll-Links (Discord etc.): neue Crawler-Meta-Route
   `GET /polls/:id` in [web.ts](apps/fleetplanner/src/routes/web.ts) (analog `/ops/:id`; public →
   echtes Card mit Titel/Optionen/Schließzeit, private/partners → generisch, kein Leak) + nginx-
   Regex-Location `~ ^/polls/[^/]+$` mit Bot-UA-Erkennung → `@ogbot` ([nginx.conf](apps/fleetplanner-web/nginx.conf)).
- Build: fleetplanner (Backend+Contracts) + fleetplanner-web. Kein Schema/Migration.

## Queued / Planned Step - 2026-06-15: Mission Cover als eigener Operator-Tab — Branch master

User: Mission Cover soll ein eigener Reiter im Operator-Menü sein (Reihenfolge: Eckdaten · Flotte &
Warteliste · Mission Cover · Commanders · Admin). Bisher hing `CoverPanel` im Admin-Tab.
- [OperatorConsole.tsx](apps/fleetplanner-web/src/components/OperatorConsole.tsx): neuer TAB
  `{ key: "cover", label: "Mission Cover", icon: "image" }` zwischen `fleet` und `commanders`;
  `CoverPanel` aus dem Admin-Tab herausgelöst und unter `tab === "cover"` gerendert. Legacy-
  Deep-Link `?tab=cover` zeigt jetzt auf den echten Tab (resolveTab-Sonderfall `cover→admin` entfernt).
- Keine Test-/Schema-Änderung (Admin-Tab-Tests nutzen Status/Template/Serie; `manage-status` liegt
  über den Tabs). Nur fleetplanner-web neu bauen.

## Queued / Planned Step - 2026-06-15: FR-P3 Polls/Umfragen-Modul implementieren — Branch master

User: "sieht gut aus, bitte implementieren" (nach Design-Mockup-Freigabe, Karte `preview/feature-polls.html`
im claude.ai/design-System). Setzt [FR-P3-polls.md](FR-P3-polls.md) als MVP um. Voll Full-Stack,
wiederverwendet das Operations-Sichtbarkeitsmodell.
- **Schema** (`apps/fleetplanner/prisma/schema.prisma`): `Poll` / `PollOption` / `PollVote` + Back-Relations
  an `Guild.polls`, `User.createdPolls`/`pollVotes`. Migration `20260615160000_polls_init` (Postgres).
- **Contracts** (`@rdoc-suite/fleetplanner-contracts`): `PollSummary`, `PollDetail`, `PollOptionResult`,
  `PollListResponse`, `CreatePollRequest`, `VotePollRequest`, `AddPollOptionRequest`, `ClosePollRequest`,
  `CreatePollResponse` (+ in openapi SCHEMAS + Pfade).
- **Backend**: `services/polls.ts` — Audience-Gate (private=Guild, partners=Guild+aktive Partner, public=alle
  eingeloggt; superadmin überall), Vote-Validierung (single→1 Stimme, multiple→maxChoices), Ergebnis-Sichtbarkeit
  (always/after_vote/after_close), draft/open/closed. Routen `/api/v1/polls*` in `routes/apiV1.ts`
  (Reads optionalAuth, Mutationen requireSessionJson/CSRF). Erstellen von `partners`/`public` nur Fleetoperator.
- **SPA** (`apps/fleetplanner-web`): `client.ts`-Methoden, `types.ts`-Exports, Nav „Umfragen", Routen
  `/polls`, `/polls/new`, `/polls/:id`; Seiten `PollsPage`, `PollCreatePage`, `PollDetailPage` (Vote single/multi,
  Ergebnis-Balken, Zurückziehen, Schließen/Löschen für Ersteller/Operator). Optik = Operations-Designtokens.
  i18n: vorerst DE-Strings (wie OrgFleetPage), Sweep später.
- **Tests**: `__tests__/web/polls.inject.test.ts` (openapi-Pfade, 401 ohne Auth, 400 bad id, 403 ohne CSRF).
- Code-first/compile-last: tsc/Build laufen server-seitig in Docker (Regel 5). CHANGELOG unter [Unreleased] gepflegt.

## Queued / Planned Step - 2026-06-15: Composition-Rebuild → archiv + neue FR Umfragen/Polls-Modul — Branch master

User: (1) `docs/composition-rebuild-plan.md` nach `docs/archiv/` verschieben. (2) Neuer Plan —
ein **Umfragen-/Polls-Modul** (kein Discord-Poll), das wie Operationen guild-/partner-/öffentlich-
scoped ist, mit Standard-Features (Single-/Mehrfachauswahl etc.).
- **Move:** `git mv docs/composition-rebuild-plan.md docs/archiv/`. Status-Hinweis: Doc war
  „teilweise umgesetzt" (Schritte 1+2 im Code, 3–5 offen) — auf User-Wunsch trotzdem archiviert
  (Rebuild zurückgestellt). Links nachgezogen: root CLAUDE.md (Doc-Tabelle), archiv/README.md
  (Zeile in archivierte Tabelle, raus aus „Still open").
- **Neue FR:** `docs/FR-P3-polls.md` (Priority 3, Plan). Wiederverwendet das Operations-Sichtbarkeits-
  modell (`private | partners | public`) + `GuildPartnership`-Föderation. Datenmodell `Poll` /
  `PollOption` / `PollVote` (single+multi, optional anonym, Open-/Close-Zeitpunkt, Ergebnis-Sichtbarkeit,
  optional „eigene Option hinzufügen"). API unter `/api/v1/polls*`, SPA-Seite analog Operationen.
  In ROADMAP-Planungstabelle + Recommended-Order eingetragen.
- Nur Docs in diesem Step, kein Code/Schema. Implementierung erst nach Freigabe.

## Queued / Planned Step - 2026-06-15: Info-Seiten "Was ist das?" + "Anleitung" auf aktuellen Stand (Voice entfernt) — Branch master

Auftrag User: alle docs lesen, Code voll analysieren, Funktionsumfang für Nicht-ITler beschreiben,
darauf basierend die Seiten "Was ist das?" (`whatis`) und "Anleitung" (`how-to`) ändern.

Ist-Stand (Code = Ground Truth): Voice-Stack (bridge/relay-bots/companion-Backend) am 2026-06-12
entfernt (→ [VOICE-ARCHIVE-2026-06.md](VOICE-ARCHIVE-2026-06.md), Redesign offen). KEINE Voice-Refs
mehr in apps/fleetplanner oder fleetplanner-web. Beide Info-Seiten bewerben aber noch Squad
Link / Command Net / Global Radio Net → veraltet.

Änderung 1 — Info-Seiten ([apps/fleetplanner/src/web/pages.ts](apps/fleetplanner/src/web/pages.ts), reiner Content-Builder, kein Route/Schema):
- `whatIsBody` (DE+EN): Voice-Extra raus; aktuelle Extras rein (Mission Cover, wiederkehrende Events,
  Schiffe/CCU-Import, Org-Flotte, Partner-Server + Event-Verteilung, Discord-Erinnerungen).
- `howToBody`: Sprache bleibt Englisch (war es schon; großer DE-Rewrite verworfen → stattdessen
  chirurgische Edits, weniger Risiko). Entfernt: ganze "Mission voice"-Sektion (Command/Global Net +
  Rollen-Tabellen), Squad-Link-Add-on-Zeile, "voice bridge"/event-voice-channel/Voice-Schritt/
  Voice-Permission-Contact. Ergänzt: Hinweis "Voice wird neu gebaut, derzeit nicht verfügbar",
  Org-Fleet-Add-on-Zeile, Event-Verteilung-Notiz bei Partnerschaften.
- SPA rendert beide via /api/v1/content/:slug unverändert.

Änderung 2 — API-Docs (OpenAPI) [apps/fleetplanner/src/api/openapi.ts](apps/fleetplanner/src/api/openapi.ts):
Spec war voice-frei, aber neuere Routes fehlten. Ergänzt (alle real existierend, contract-/handler-belegt):
- `PATCH /api/v1/profile` (locale + shareHangarWithOrg opt-in)
- `GET /api/v1/guilds/{id}/fleet` → `OrgFleetResponse` (Contract neu in SCHEMAS importiert) — FR-P3 Org-Flotte
- `GET /api/v1/guilds/{id}/channels` (Wizard-Share-Picker, {id,name})
- `GET /api/v1/locations/search` (Rendezvous-Autocomplete)
- Restliche Drift NACHGEZOGEN (alle haben zod-Contract → importiert: AssignCqbRequest, FormationRequest,
  AssignFormationRequest, AssignCarrierRequest, AnnounceRequest): cqb/{signupId}/assign,
  cqb-teams/{groupId}(+/carrier), formations(+/{fid}), units/{}/formation, units/{}/carrier,
  operations/{id}/announce, operations/{id}/questions(POST), operations/{id}/seats/{seatId}(PATCH),
  content/{slug}.
- Verifiziert: `comm` der registrierten /api/v1-Routes vs. dokumentierte = 0 Lücken. Tests
  (apiV1.inject.test.ts) prüfen Doku-Pfade additiv (keine Snapshot-Bruchgefahr).

## Queued / Planned Step - 2026-06-15: Security-Quick-Wins apps/fleetplanner (Findings 1,2,7,8) — Branch master

User-Review (static + pnpm audit). Umgesetzt nur die risikoarmen High-Value-Fixes (User-Wahl):
- **#1 Error-Leak** ([app.ts](apps/fleetplanner/src/app.ts) setErrorHandler): in Prod generische
  Body (`statusCode` + generische error/message), keine `err.code/name/message` mehr; voller Fehler
  weiter geloggt. /api/v1 nutzt ohnehin eigene sanitized Envelope (sendError).
- **#2 Security-Header** (app.ts onSend-Hook, KEIN helmet-Dep): X-Content-Type-Options nosniff,
  X-Frame-Options SAMEORIGIN, Referrer-Policy, CSP (style/script 'unsafe-inline' wegen SSR-Inline +
  SPA liegt eh in eigenem nginx-Service). Strikte CSP/Nonces bewusst NICHT (würde Inline-UI brechen).
- **#7 Env-URL-Validierung** ([env.ts](apps/fleetplanner/src/config/env.ts)): `httpUrl` = z.url()+http(s)-
  Refine für WEB_PUBLIC_URL, MISSIONCOVER_PUBLIC_URL/SERVICE_URL, VOICE_CLIENT_DOWNLOAD/CONFIG_URL
  (lehnt javascript:/data: ab; fail-fast beim Boot).
- **#8 Cover-Callback** ([cover.ts](apps/fleetplanner/src/routes/cover.ts)): signierte payload.url
  zusätzlich validiert — https (prod) + Host-Allowlist (MissionCover/WEB public host) + dims≤5000 + Format-Whitelist.
- **NICHT umgesetzt** (Konflikt/Decision, dokumentiert): #5 `--frozen-lockfile` (bewusste Regel) +
  non-root USER (deferred), #9 E2E-Hard-Deny (bricht Prod-E2E-Workflow), #6 Session-ID-Rotation
  (loggt alle aus), #3/#4 metrics-token/trustProxy (Port ist 127.0.0.1+Caddy). Rebuild: nur fleetplanner.

## Queued / Planned Step - 2026-06-15: Org-Flotte — Opt-in-Consent + Schiff-Links + lokaler Bild-Cache — Branch master

User: (1) Spieler-Schiffe nur in Flotte wenn Erlaubnis gegeben (Opt-in), (2) Schiffe verlinkt zur
Quelle, (3) Fleetyards-Bilder lokal auf Platte cachen → klickbares Vorschaubild + Overlay.
- **Consent:** `User.shareHangarWithOrg Boolean @default(false)` + Migration. Toggle im Konto
  (PreferencesPanel), PATCH `/api/v1/profile`, in Session exponiert. Org-Flotte-Roster = Orgamember
  (fleetoperator) UND `shareHangarWithOrg=true` ("auch"-Lesart: zusätzliches Gate).
- **Link:** OrgFleetEntry.sourceUrl = `https://fleetyards.net/ships/<slug>` (slug aus FleetyardsShip via nameKey).
- **Bild lokal:** OrgFleetEntry.imageUrl = `/assets/ship-images/<shipId>`; Route in web.ts lädt
  FleetyardsShip.storeImageUrl **lazy** auf Disk (`/app/data/ship-images`, neues Volume) + serviert.
  SPA: Thumbnail je Schiff, Klick → Lightbox-Overlay (Pattern wie OpDetail-Cover).
- Rebuild BEIDE Images. Compose: Volume `fleetplanner_shipimg`.

## Queued / Planned Step - 2026-06-15: Org-Flotte auf Admiral-Rolle einschränken — Branch master

User-Override zu FR-P3-org-fleet Decision 1: „Guildmember ist nur wer die ADMIRAL-ROLLE hat."
Roster UND Zugriff auf **fleetoperator** (= admiralRoleId-Mapping) beschränken, nicht alle Mitglieder.
- `services/orgFleet.ts`: GuildMembership-Filter `role: "fleetoperator"` (nur Admirale + deren Schiffe).
- `routes/apiV1.ts` `GET /guilds/:id/fleet`: Gate 403 wenn nicht fleetoperator (superadmin ok), wie /settings.
- SPA `OrgFleetPage`: Server-Pick aus Memberships mit role==="fleetoperator" (wie GuildSettings `manageable`);
  ohne Admiral-Rolle → Hinweis statt Fetch. Copy „Nur für Admirals".
- FR-Doc-Decision 1 als überschrieben markiert. Rebuild BEIDE Images (fleetplanner + fleetplanner-web).

## Queued / Planned Step - 2026-06-15: FR-P3 Org-Flotte (guild ship roster) umsetzen — Branch master

User: "so umsetzen bitte" (nach Design-Preview). Implementiert [archiv/FR-P3-org-fleet.md](archiv/FR-P3-org-fleet.md) (nach Umsetzung dorthin verschoben)
MVP (Build-Order 1+2, Tier-1 Discord-Kontakt). Bot-DM-Relay (Phase 3) bewusst ausgelassen.
- **Schema:** `UserShip.quantity Int @default(1)` + Migration `usership_quantity` (Postgres). FR-P2
  Import (`services/fleetImport.ts`) zählt jetzt Hulls pro Modell statt collapse-to-1; Re-Import
  aktualisiert die Anzahl.
- **Contract:** `OrgFleetResponse` (entries[] + totals) in `@rdoc-suite/fleetplanner-contracts`.
- **Backend:** `services/orgFleet.ts` aggregiert `GuildMembership → User → UserShip → Ship` (+ Discord
  `UserIdentity` für Handle/Deep-Link). `GET /api/v1/guilds/:id/fleet` — auth + **Mitglieds-Gate**
  (404 ohne Mitgliedschaft, kein Leak; superadmin erlaubt). `presentOrgFleet` Presenter.
- **SPA:** Nav-Item „Org-Flotte" (Server/Discord-Gruppe), Route `/guilds/fleet`, `pages/OrgFleetPage.tsx`
  (Pivots Nach-Schiff/Nach-Mitglied, Suche, Anzahl-Spalte, Discord-„Anschreiben"-Link). Guild-Pick
  wie GuildSettings (`?guild=` sonst erste Mitgliedschaft) — aber **alle** Rollen, nicht nur operator.
- Privacy: guild-scoped, sichtbar für Mitglieder (Decision: kein Opt-out). Discord-IDs als String, Zod an Boundary.

## Queued / Planned Step - 2026-06-15: docs/-Ordner konsolidieren — implementierte FRs nach archiv/ — Branch master

User: "Analize Consolidate the docs folder (recursive). move all implemented to archiv".
- Status je Doc aus ROADMAP.md + diesem Mergelog (Ground Truth), NICHT aus veralteten Doc-Headern
  (gui-ux-Header sagt "Plan", ROADMAP sagt ✓ Done 2026-06-06 → ROADMAP gewinnt).
- Verschiebe vollständig **implementierte** FR-/Plan-Docs aus `docs/` nach `docs/archiv/` via `git mv`.
  NICHT verschoben: laufende/teilweise (composition-rebuild, FR-SPA-PARITY, Security-Review impl pending),
  reine Pläne (org-fleet, inactivity, item-database, orgmodule, squadlink-lite), Guides/Overviews/
  Living-Docs (ROADMAP, MERGELOG, BACKLOG, UEBERBLICK, guides, privacy, Testing-Checklist, api/*),
  Reports (security-review, websecurity-review-2, claude-code-testbericht), Voice-Archiv.
- Danach Links in ROADMAP.md + root CLAUDE.md + archiv/README.md auf die neuen `archiv/`-Pfade ziehen.

## Queued / Planned Step - 2026-06-15: Discord-Join-Link auf Operation-Panels — Branch master

User: "Add Discord Join Link to Operation Panels." Entscheidung (Rückfrage): Link = **Guild
Discord-Invite** (`Guild.discordInviteUrl`), sichtbar auf **Op-Detail (ANMELDUNGEN-Box)** + **Liste/
Kalender-Cards**.
**Parity-Restore:** Das war bereits auf der SSR-`opJoinPage` als „Discord"-Fact umgesetzt
(Completed 2026-06-07, Z.1830; Feld+Settings 2026-06-03, Z.2966). Die SPA-Migration
(`fleetplanner-web`) hat es verloren — dieser Schritt holt es in die SPA zurück (gleiche Klasse wie
FR-SPA-PARITY-RESTORE). KEIN Scheduled-Event-Deep-Link (`Operation.discordEventId`).
- Contract: `guild`-Objekt in `OperationSummarySchema` + `OperationDetailSchema` um
  `discordInviteUrl: string|null` erweitert (`packages/fleetplanner-contracts`). SPA-Typen erben
  via Re-Export automatisch.
- Backend: `discordInviteUrl: true` in den Guild-Selects der List-Loader (`services/operations.ts`)
  + im Detail-Guild-Fetch (`routes/apiV1.ts`). Presenter (`api/presenters.ts`) reicht das Feld in
  Summary + Detail durch (Row-Typen erweitert).
- SPA: Discord-CTA in der ANMELDUNGEN-Box (`OpDetailPage.tsx`) + kleiner Discord-Link auf den
  Listen-Cards (`CalendarPage.tsx`, Button mit `stopPropagation` wegen umschließendem `<Link>`),
  nur wenn `guild.discordInviteUrl` gesetzt.
- Tests: Fixtures (`test/fixtures.ts`) um `discordInviteUrl` (Platzhalter `discord.gg/example`) ergänzt.
- Kein lokaler Build (Repo-Regel); tsc/vitest laufen im Docker-/CI-Build.

## Completed - 2026-06-12: Security- und Implementation-Review

User-Auftrag: RDOC-Suite Repo auf CVEs, Sicherheitsluecken im Code, toten Code, allgemeine
Schwachstellen/Designfehler, alte Bibliotheken und deprecated Funktionen pruefen. Ergebnis als
`docs/FR-P1-SecurityAndImplenetationReview.md` mit Implementierungshinweisen/Verbesserungen.

- Statische Repo-Sichtung, Dependency-Inventar, OSV-/Registry-Abgleich fuer NPM-Abhaengigkeiten.
- P1-Befunde dokumentiert: Fastify/Vite/Playwright Advisories, `trustProxy`, Swagger-CDN,
  globaler Error Handler, E2E-Testlogin/Superadmin, fehlende Security-Header/CSP.
- P2/P3-Befunde dokumentiert: reproduzierbare Builds, `latest` Images, Session-Cookie-Scope,
  Legacy Voice-/Relay-Konfig, Doku-Drift, Workspace-Grenzen.
- Review-Doku, Roadmap und Changelog aktualisiert. Keine Codefixes, keine lokalen pnpm/npm/cargo-Laeufe.

## Queued / Planned Step - 2026-06-12: E2E-Playwright-Suite + Test-Login-Seam — Branch master

User: vollständige E2E gegen die API + Admin-Workflow (Klicks/Submits/Needs/Spieler-Assign/
Testspieler-Login), **gegen Prod, keine destruktiven Aktionen außer Testdaten**.
- BE Seam `routes/e2eAuth.ts` (env-gated `E2E_TEST_LOGIN_SECRET` ≥32; nur `e2e-*`-User; synthetische
  E2E-Guild `100000000000000001`; constant-time secret; `/e2e/login` + `/e2e/cleanup`). Ohne Secret
  → Routes 404 (in app.ts immer registriert, self-disable). inject-Test (Seam aus → 404).
- `e2e/` Playwright-Package (standalone, npm; nicht im pnpm-workspace). 3 Specs / 24 Tests:
  01 op-workflow (create→edit→status→needs→template→recurrence→squad-offer→flex-signup→accept→
  layout→claim→unassign→picker-besteffort), 02 admin (render, search, e2e-User-Rolle, E2E-Guild
  ban/unban; KEIN maint-toggle/feedback-change/sync/real-ban), 03 surfaces (CRT, calendar, ships,
  roadmap, profile hangar+fleet-import, feedback fillable-nicht-submit, guild-settings guard).
- **24/24 grün gegen https://suite.raumdock.org.** squad-size=`<select>`; pending Units nur Operator-
  Ansicht; op-place/op-pick brauchen CrewAssignmentRequest (SPA erzeugt keinen) → Assign via Spieler-
  Self-Claim + Operator-unassign, place-mode/drag best-effort.
- **Seam-Sicherheit:** Secret nach Lauf von Prod entfernt → Seam 404/aus. Re-run: Secret neu setzen.
- **UMGESETZT + verifiziert 2026-06-12.**

## Queued / Planned Step - 2026-06-12: Security- und Implementation-Review

User-Auftrag: RDOC-Suite Repo auf CVEs, Sicherheitsluecken im Code, toten Code, allgemeine
Schwachstellen/Designfehler, alte Bibliotheken und deprecated Funktionen pruefen. Ergebnis als
`docs/FR-P1-SecurityAndImplenetationReview.md` mit Implementierungshinweisen/Verbesserungen.
Review/Doku only; keine Codefixes, keine lokalen pnpm/npm/cargo-Laeufe wegen Repo-Regel.

## Queued / Planned Step - 2026-06-12: Admin-Konsole Redesign (Claude-Design-Handoff) — Branch master

Design-Bundle `Admin-Konsole.dc.html` (chat3: Adminbereich verschwendet Desktop-Breite + zu viel
Scrollen) → dichtes Full-Width-Dashboard. README+chat3+dc.html 1:1 gelesen (feedback_read_instructions_first).
- FE AdminPage komplett neu: KPI-Leiste (6 Kacheln Nutzer/Server/Schiffe/Standorte/Operationen/
  Wartung), 3-Spalten-Steuerraster (Schiff/Location-Sync-Cards + Feedback), Nutzer+Server-Tabellen
  nebeneinander (2.3:1), Wartungs-Toggle im Header. Responsive 6/3/2 + 3/2/1 + Tabellen gestapelt;
  Nutzertabelle→Cards mobil (<760). Tokens/Markup aus dc.html. Icons server/wrench/refresh/shield/
  ban/link/save zu Icons.tsx ergänzt.
- BE: `GET /admin/settings` +shipCatalog/locationCatalog (count/lastRun/intervalDays/running) +
  operationCount. `GET /admin/users` +discordId/discordName/guilds/lastSeen. Neu `PUT /admin/
  {ships,locations}/config` (intervalDays). Contracts (CatalogState/CatalogConfigRequest +
  AdminUser erweitert), OpenAPI, inject-Tests. FE client setCatalogConfig.
- MSW-Fixtures aktualisiert (neue settings/users-Shape). 
- **UMGESETZT 2026-06-12 (pending Deploy/E2E).** Lokal NICHT gebaut (Docker-Regel).
- Operationsdetail/Kalender im Bundle schon früher implementiert — nicht erneut angefasst.

## Queued / Planned Step - 2026-06-12: Voice/CC-Altsystem entfernen (Redesign) — Branch master

User-Auftrag: Voice wird komplett neu designed → bestehendes Voice/CC-System raus, vorher Konzept
archivieren.
- **Archiv zuerst:** `docs/VOICE-ARCHIVE-2026-06.md` (Konzept Command-Net/Global-Radio + Implementations-
  Inventar apps/bridge + apps/relay-bots + Env + Datenfluss + Infra). Bestehende Konzept-Docs
  (companion-voice-architecture.md, FR-P3-federation-voice.md) bleiben.
- **Gelöscht:** apps/bridge, apps/relay-bots, apps/bot (Bot teilte sich die SQLite-DB der bridge,
  bridge besaß die Migrationen → User-Entscheidung „Bot auch entfernen"). Fleetplanner-Bridge-UI
  (routes/bridgeAdmin.ts, services/bridge.ts + bridgeVoiceOrder.ts, ~10 bridge*Page, badm.* i18n,
  BRIDGE_INTERNAL_URL/FLEET_SECRET env, app.ts-Registration, bridgeVoiceOrder.test.ts).
- **Infra:** docker-compose.prod.yml bridge/bot/relay-bots-Services + bridge_data-Volume + depends_on
  raus; prometheus.yml bridge/relay-Scrape-Jobs raus; Caddyfile-Catch-all → /fleetplanner.
- **Unberührt:** livekit-Service, apps/companion, mission-cover, monitoring, packages/db-Schema,
  GuildVoiceBot-Tabelle + VOICEBOT_ENCRYPTION_KEY (Redesign kann darauf aufsetzen).
- Dockerfiles nutzen `--no-frozen-lockfile` → pnpm-lock-Drift unkritisch (kein Regen).
- **UMGESETZT 2026-06-12.** Offen/optional: .env.example BRIDGE_*/RELAY_*-Blöcke trimmen (kosmetisch).
- Gate: Prod-Build (fleetplanner kompiliert ohne bridge-Refs), dann Deploy mit `--remove-orphans`.

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Superadmin Instanz-Settings — Branch master

- BE `GET /api/v1/admin/settings` (cookie-only superadmin), `POST …/maintenance` {enabled},
  `PUT …/settings/feedback` {channelId, snowflake|leer}, `POST …/{ships,locations}/sync` (Trigger).
  requireSuperadmin+CSRF. SSR-twin web.ts /admin/maintenance + feedback/config + {ships,locations}/sync.
- Contract AdminSettingsResponse/MaintenanceRequest/FeedbackChannelRequest; OpenAPI; inject-Tests
  (anon 401, non-bool 400, doc). FE client getAdminSettings/setMaintenanceMode/setFeedbackChannel/
  syncCatalog, AdminPage Settings-Card (Wartung-Toggle, Feedback-Channel, Sync-Buttons), MSW-Tests.
  E2E-readonly +1. Katalog-Intervall-Config + Bridge-Admin bleiben SSR.
- **UMGESETZT 2026-06-12 (pending Deploy/E2E).** Lokal NICHT gebaut (Docker-Regel).

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Superadmin User-Verwaltung — Branch master

- BE `GET /api/v1/admin/users` (cookie-only superadmin) + `PUT …/:id/role` + `POST …/:id/active`
  (toggle), requireSuperadmin+CSRF. Guards gespiegelt: kein Selbst-Demote/Disable, letzter aktiver
  superadmin geschützt (409). SSR-twin web.ts /admin/users/:id/{role,active}.
- Contract AdminUser/AdminUsersResponse/SetUserRoleRequest; OpenAPI; inject-Tests (anon 401, bad
  role 400, doc). FE client getAdminUsers/setUserRole/toggleUserActive, AdminPage Nutzer-Sektion
  (Rollen-Select + aktiv-Toggle), MSW-Tests. E2E-readonly +1.
- **UMGESETZT 2026-06-12 (pending Deploy/E2E).** Lokal NICHT gebaut (Docker-Regel).

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Superadmin Guild-Verwaltung — Branch master

Bounded Admin-Slice (Rest des /admin-Panels — Schiff/Location-Katalog, User-Rollen, Maintenance,
Bridge — bleibt SSR).
- BE `GET /api/v1/admin/guilds` (cookie-only superadmin) + `POST …/:id/{ban,unban}` (requireSuper-
  admin+CSRF). Services listAllGuildsForAdmin/banGuild/unbanGuild. SSR-twin web.ts /admin.
- Contract AdminGuild/AdminGuildsResponse; OpenAPI; inject-Tests (anon 401, bad id 400, doc). FE
  client getAdminGuilds/banGuild/unbanGuild, AdminPage `/admin` (Server-Liste Status+ban/unban),
  Link aus ProfilePage (nur superadmin), App-Route. MSW-Tests. E2E-readonly +1.
- **UMGESETZT 2026-06-12 (pending Deploy/E2E).** Lokal NICHT gebaut (Docker-Regel).

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Op wiederkehrend machen — Branch master

Recurrence-Erstellung an bestehender Op (Stop existierte schon). SSR macht Recurrence nur bei
Op-Erstellung; hier als eigene Aktion an bestehender Op.
- BE `POST /api/v1/operations/:id/recurrence` {freq, seriesCount?, seriesEnd?} → createSeriesForOp
  (Muster aus Op-Datum+Guild-TZ abgeleitet). requireFleetOperator. 409 wenn schon recurrenceId.
- Contract SetRecurrenceRequest; OpenAPI; inject-Tests (anon 401, bad freq 400, doc). FE client
  createRecurrence, „Serie erstellen"-Form (freq+count+until) in EditOpPage neben Stop, MSW-Test.
  E2E-readonly +1. CHANGELOG.
- **UMGESETZT 2026-06-12 (pending Deploy/E2E).** Lokal NICHT gebaut (Docker-Regel).

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Flotten-Import (Profil) — Branch master

Letzte wertvolle Profil-Subfläche ins SPA (opstyle/locale sind SSR-Präferenzen ohne SPA-Nutzen).
- BE `POST /api/v1/hangar/import` {fleetJson} → importUserFleet → {total,added,already,unmatched[]}.
  requireSessionJson+CSRF; Fehler→400. SSR-twin web.ts /profile/fleet-import.
- Contract FleetImportRequest/FleetImportResponse; OpenAPI; inject-Tests (anon 401, leer 400).
- FE ProfilePage: „Flotte importieren"-Sektion (Textarea CCU-Game-JSON + Button), Ergebnis
  (added/already/unmatched), Hangar-Reload. MSW-Test. E2E-readonly +1.
- **UMGESETZT 2026-06-12 (pending Deploy/E2E):** Contract FleetImportRequest/FleetImportResponse.
  apiV1 `POST /hangar/import` (importUserFleet, slice 200k, try/catch→400). OpenAPI; inject-Test
  (anon 401, leer 400, doc). FE client importFleet, ProfilePage „FLOTTE IMPORTIEREN" (Textarea+
  Button+Ergebnis added/already/unmatched), MSW-Test. E2E-readonly +1. CHANGELOG. opstyle/locale
  bewusst SSR (reine SSR-Render-Präferenzen). Lokal NICHT gebaut (Docker-Regel).

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Guild-Partnerschaften — Branch master

Admiral-Fläche `/guilds/partnerships` ins SPA (steuert Op-Sichtbarkeit „partners" + Event-Sharing).
- BE guild-scoped (requireGuildOperator / GET cookie-only): `GET …/partnerships` (Liste+autoShare +
  incoming-Inbox), `POST …/invite` (mintPartnerToken, Token einmalig), `POST …/accept`
  (acceptPartnerToken, reason→409), `PUT …/:partnerGuildId/auto-share`, `POST …/:partnershipId/
  revoke`, `POST …/events/:eventId/{approve,decline}` (Service prüft Rolle gegen target-guild der
  Distribution). SSR-twin routes/partnerships.ts.
- Contracts Partnership/IncomingDistribution/PartnershipsResponse + Mint/Accept/AutoShare; OpenAPI;
  inject-Tests (anon 401, bad id/label/partner-id 400, doc). FE client 6 Fn + types,
  PartnershipsPage (Inbox approve/decline, Partner-Liste autoShare+revoke, Token erstellen/einlösen),
  Link aus GuildSettingsPage, App-Route. MSW-Tests. E2E-readonly +1.
- **UMGESETZT 2026-06-12 (pending Deploy/E2E).** Lokal NICHT gebaut (Docker-Regel).

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Op-Editor (Slice 1: Lifecycle) — Branch master

Größter SSR-Rest: Op-Management-Editor. Zu groß für einen Wurf → in Slices.
**Slice 1 (dieser Schritt): Op-Lifecycle** — der Operator kann eine Op im SPA voll
verwalten ohne SSR-`/ops/:id/manage`:
- BE `PATCH /api/v1/operations/:id` — Meta-Edit (title, description, opType, scheduledAt,
  meetingSystem, meetingLocation, visibility). fleetoperator-gated. Spiegelt SSR
  `/ops/:id/edit` + `/ops/:id/visibility` inkl. Event-Sideeffects (updateScheduledEvent,
  distributeOperation, updateDistributedEvents — best-effort, nur bei status=open).
- BE `POST /api/v1/operations/:id/status` — Status setzen (draft/open/locked/starting/
  in_progress/completed/cancelled). Spiegelt SSR `/api/ops/:id/status`: bei open Discord-Event
  + Distribution, bei cancelled Teardown. Audit.
- BE `DELETE /api/v1/operations/:id` — Op löschen (destruktiv). Partner-Event-Teardown vor
  delete, Discord-Event-Löschung danach. Spiegelt SSR `/ops/:id/delete`.
- Contracts EditOperationRequest, SetStatusRequest; OpenAPI; inject-Tests (anon 401, bad id
  400, bad status/visibility 400, doc).
- FE `/ops/:id/edit` Seite (operator-only): Edit-Form (vorausgefüllt aus OperationDetail),
  Status-Steuerung, Löschen mit Bestätigung. Link aus OpDetailPage Operator-Ansicht.
- Side-effect-Logik wird in v1-Handlern repliziert (paralleler Call-Site, SSR unberührt);
  Kommentar „SSR twin" gegen Drift.
- Gate: BE+FE grün, Deploy, E2E.

- **UMGESETZT 2026-06-12 (pending Deploy/E2E):** Contracts EditOperationRequest/SetStatusRequest
  (+OP_STATUSES). apiV1: `PATCH /operations/:id` (updateOperation + setOperationVisibility +
  Event-Sync), `POST /operations/:id/status` (setStatus + open→createScheduledEvent/distribute,
  cancelled→teardown, Audit), `DELETE /operations/:id` (deleteDistributedEvents→deleteOperation→
  deleteScheduledEvent), alle requireFleetOperator. OpenAPI 3 Pfade. inject-Tests (anon 401, bad
  id 400, bad status/visibility 400, doc). FE client editOperation/setOperationStatus/
  deleteOperation (+PATCH in mutate), EditOpPage `/ops/:id/edit` (Form prefill, Status-Select,
  Delete+Confirm), „Bearbeiten"-Link in OpDetail Operator-Ansicht, App-Route. MSW-Tests (edit
  PATCH, status POST, delete DELETE+nav, non-operator forbidden). E2E-readonly +2 anon-Gates.
  CHANGELOG. Lokale Builds/Tests NICHT gelaufen (Docker-Regel).

**Slice 2 (geplant): Bedarfe/Needs-Editor** — `needs/{ships,fighters,cqb}` + rename/delete +
requirements/delete. Definiert was die Op braucht (Requirement-Slots).

- **UMGESETZT 2026-06-12 (pending Deploy/E2E):** needs.ts `getOperationNeeds` (read model).
  Contracts NeedsResponse/ShipNeed/ShipTypeOption/AddShipNeedsRequest/RenameNeedRequest/
  SetFighterSquadsRequest/SetCqbTeamsRequest/NeedParam. apiV1: `GET …/needs` (operator cookie-
  only), `POST …/needs/ships`, `PATCH …/needs/:reqId` (rename), `DELETE …/needs/:reqId`,
  `PUT …/needs/fighters`, `PUT …/needs/cqb` — Writes requireFleetOperator+CSRF, Audit. OpenAPI
  6 Pfade. inject-Tests (anon 401, empty/negativ 400, doc). FE client 6 Fn + types, NeedsEditor-
  Komponente (Schiffstyp-Multipick+Name, Jäger-Anzahl, CQB-Anzahl+Größe) in EditOpPage, MSW-
  Tests (add-ship POST, fighters PUT) + Default-needs-Handler. E2E-readonly +1. CHANGELOG.
  Rename-Endpoint ohne UI (nur API). Lokal NICHT gebaut (Docker-Regel).
**Slice 3 (geplant/defer): Fortgeschritten** — formations/groups, cqb-bundling
(squads/carrier/join/rename/size, bundle/unbundle/place/assign), primary-unit, unit
edit/seats/carrier, recurrence/stop, publish-template. Selten genutzt; ggf. SSR lassen.

- **UMGESETZT 2026-06-12 (Slice 3a, pending Deploy/E2E):** Die kleinen High-Value-Reste aus
  Slice 3 vorgezogen: `POST /api/v1/operations/:id/publish-template` (publishTemplate, name/
  summary/visibility) + `POST …/recurrence/stop` (idempotent, stopped-Flag), beide
  requireFleetOperator+CSRF+Audit. Contract PublishTemplateRequest; OpenAPI 2 Pfade; inject-
  Tests (anon 401, bad id/visibility 400, doc). FE client publishTemplate/stopRecurrence,
  „ADMIN"-Sektion in EditOpPage (Template-Form + Serie-stoppen-Button), MSW-Tests. E2E +1.
  CHANGELOG. REST von Slice 3 (formations/cqb-bundling/unit-edit/primary-unit) bleibt SSR/defer.
  Lokal NICHT gebaut (Docker-Regel).

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Guild-/Server-Einstellungen (Nischen-Surface) — Branch master

Nächste SSR-Nischen-Surface ins SPA: `/guilds/settings` (Admiral-Konsole) als JSON-API + React-Seite.
Voice-Felder durch Voice-Removal entfernt → reine nicht-Voice-Settings, nichts exklusives.
- BE `GET /api/v1/guilds/:id/settings` (fleetoperator dieser Guild / superadmin): liefert
  Guild-Settings (orgName, admiralRoleId, discordInviteUrl, timezone, name, ownerUserId,
  canRemove) + Mitgliederliste (userId, username, role, isOwner).
- BE `PATCH /api/v1/guilds/:id/settings`: orgName(≤80), admiralRoleId(Snowflake|null),
  discordInviteUrl(discord-invite-regex|null), timezone(isValidTimezone→DEFAULT). Gleiche
  Validierung wie SSR `POST /guilds/settings`. CSRF-Header + mutation-rate-limit.
- BE `PUT /api/v1/guilds/:id/members/:userId/role`: role ∈ {fleetoperator, crew}. Owner darf
  nicht unter fleetoperator. Spiegelt SSR `POST /guilds/members/:userId/role`.
- Contracts: GuildSettings, GuildSettingsMember, GuildSettingsResponse, UpdateGuildSettingsRequest,
  SetMemberRoleRequest im Package; OpenAPI; inject-Tests (read+gate, patch validation, role 400).
- FE GuildSettingsPage `/guilds/settings`: Org-Name/Zeitzone/Invite/Admiral-Rolle-Form +
  Mitgliederliste mit Rollen-Toggle. Nav „Server" → SPA-Route (SSR-Link ersetzt).
- Remove-Guild (owner/superadmin, destruktiv) bleibt vorerst SSR (Link raus).
- Gate: BE+FE grün, Deploy, E2E (read 200 als operator, 403 als crew, 401 anon).

- **UMGESETZT 2026-06-12 (pending Deploy/E2E):** Contracts (GuildSettings/GuildSettingsMember/
  GuildSettingsResponse/UpdateGuildSettingsRequest/SetMemberRoleRequest + GuildId/GuildMember
  Param). Service `getGuildSettingsData`/`updateGuildSettings`/`setMembershipRole` (Owner-Schutz).
  Routes: `GET /api/v1/guilds/:id/settings` (cookie-only Read, kein CSRF — wie /operator),
  `PATCH …/settings` + `PUT …/members/:userId/role` (CSRF + rate-limit). OpenAPI 3 Pfade +
  inject-Tests (anon 401, bad id 400, bad body/role 400, doc). Presenter
  `presentGuildSettings`/`presentGuildSettingsMember`. FE: client `getGuildSettings`/
  `updateGuildSettings`/`setMemberRole` (mutate +PATCH), types re-export, GuildSettingsPage
  `/guilds/settings` (Server-Picker, Settings-Form, Member-Rollen-Toggle), Nav „Server" → SPA,
  App-Route. MSW-Test (PATCH save, PUT promote, crew→no-rights). E2E-readonly: 2 neue Checks.
  CHANGELOG. Lokale Builds/Tests bewusst NICHT gelaufen (Docker-Projekt-Regel) — grün auf Server.

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Roadmap (read-only) — Branch master

Kleiner Win. FE + 1 public read-Endpoint:
- BE `GET /api/v1/roadmap` (public) liefert die statische ROADMAP-Konstante (lib/roadmap.ts)
  als RoadmapItem-Liste. Contract RoadmapResponse; OpenAPI; Test.
- FE RoadmapPage `/roadmap`: nach Status gruppiert (Geplant/Blockiert/Abgelehnt/Erledigt),
  Karten mit Titel/Status-Tag/Desc/Note/Reason. Nav „Roadmap" → SPA-Route.
- Gate: BE+FE grün, Deploy, E2E.
- **DONE 2026-06-12:** BE `GET /api/v1/roadmap` (public, ROADMAP-Konstante). RoadmapItem/
  RoadmapResponse im Package; OpenAPI; inject-Test. FE RoadmapPage `/roadmap` (Status-Gruppen
  Geplant/Blockiert/Abgelehnt/Erledigt, Karten mit Note/Reason), Nav „Roadmap" → SPA-Route.
  BE 64 + tsc 0, FE 35/35 + Build.

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Templates-Marktplatz (browse + apply) — Branch master

Ergänzt Op-Erstellung. FE + 2 Endpoints:
- **BE:** `GET /api/v1/templates?guildId=&q=&opType=` (listTemplatesForGuild, Membership in
  guildId nötig) → TemplateSummary-Liste. `POST /api/v1/templates/:id/apply`
  {guildId,scheduledAt,title?} → applyTemplate (fleetoperator-gated in guildId; canUseTemplate-
  Recheck im Service), neue Draft-Op, {ok,id}. Contracts/OpenAPI/Tests.
- **FE:** TemplatesPage `/templates`: Guild-Picker (Operator-Guilds), Suche, Karten (Name/Typ/
  Owner/Nutzungen) mit „Anwenden" → datetime-local-Prompt → navigate /ops/:id. Nav „Vorlagen".
  Publish/Delete bleiben SSR (Operator-Aktion). Gate: BE+FE grün, Deploy, E2E.
- **DONE 2026-06-12:** BE `GET /api/v1/templates?guildId=&q=&opType=` (Membership-gated,
  TemplateSummary aus listTemplatesForGuild) + `POST /api/v1/templates/:id/apply`
  {guildId,scheduledAt,title?} (fleetoperator-gated, applyTemplate → Draft, {ok,id}).
  TemplateSummary/List/ApplyRequest im Package; OpenAPI; inject-Test. FE TemplatesPage
  `/templates` (Guild-Picker, Suche, Karten mit Anwenden→datetime-local→/ops/:id), Nav
  „Vorlagen" + Create-Link. BE 63 + tsc 0, FE 34/34 + Build. Publish/Delete bleiben SSR.

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Schiffsdatenbank + Feedback — Branch master

Kleine Wins. FE + 1 kleiner Endpoint:
- **Schiffsdatenbank (read-only):** FE `/ships`-Seite gegen bestehendes `GET /api/v1/ships/search`
  (debounced), Tabelle/Liste mit Manufacturer/Size/Role/Crew. Kein Backend.
- **Feedback:** `POST /api/v1/feedback` {subject≤120,message≤1800} → sendDiscordChannelMessage an
  feedback.discordChannelId (Parität SSR, ohne Image-Upload). Auth crew, Rate-Limit greift.
  Contract FeedbackRequest; OpenAPI; Test. FE `/feedback`-Formular.
- Nav-Links Schiffe + Feedback. Gate: BE+FE grün, Deploy, E2E.
- **DONE 2026-06-12:** BE `POST /api/v1/feedback` (FeedbackRequest im Package, sendDiscordChannelMessage
  an feedback.discordChannelId, 409 bei Send-Fehler). FE ShipsPage `/ships` (debounced
  Suchtabelle gegen /ships/search) + FeedbackPage `/feedback` (Betreff+Nachricht-Form, anon→
  Prompt). Nav: Schiffe + Feedback jetzt SPA-Routen (statt SSR-Links). OpenAPI + 1 inject-Test.
  BE 62 + tsc 0, FE 33/33 + Build.

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Profil/Hangar-Verwaltung — Branch master

Nächste Surface. Ergänzt „Schiff anbieten" (Hangar füllen). FE+kleine API:
- **BE:** `POST /api/v1/hangar` {shipId} (userShip.upsert) + `DELETE /api/v1/hangar/:shipId`
  (deleteMany userId+shipId). Auth (eigener Hangar, kein Operator-Gate); Schiff muss im
  Katalog existieren (404 sonst). Contract HangarShipRequest + Param; OpenAPI; Tests.
- **FE:** ProfilePage `/profile`: eigene Schiffe (GET /hangar) als Liste mit ✕, Katalog-Suche
  (/ships/search) zum Hinzufügen. Nav-Link „Profil" (eingeloggt). Reload nach Mutation.
- Gate: BE+FE grün, Deploy, E2E.
- **DONE 2026-06-12:** BE `POST /api/v1/hangar` {shipId} (Katalog-Check 404, userShip.upsert) +
  `DELETE /api/v1/hangar/:shipId` (deleteMany userId+shipId). HangarShipRequest/Param im
  Package; OpenAPI (POST/DELETE am hangar-Pfad); inject-Tests (401/400/coverage, XFF-Buckets).
  FE ProfilePage `/profile` (Hangar-Liste mit ✕, debounced Katalog-Suche + Hinzufügen, „IM
  HANGAR"-Badge), User-Chip in Nav → /profile, Anon → profile-anon. BE 61 + tsc 0, FE 30/30.

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Op-Erstellung (POST /api/v1/operations + Create-Seite) — Branch master

User-Wahl: größter Self-Service-Gap. Strangler-Schritt:
- **BE:** `POST /api/v1/operations` {guildId,title,opType?,description?,meetingSystem?,
  meetingLocation?,scheduledAt(iso),minParticipants?,visibility?} → createOperation (Status
  draft). Gating: getMembership(user,guildId).role === fleetoperator ODER user.role ===
  superadmin (Parität SSR /ops/new); 403 sonst. Audit. Returns {ok,id}. Contract/OpenAPI/Test.
- **FE:** Route `/ops/new` (CreatePage): Guild-Picker aus session.memberships (nur
  fleetoperator-Guilds), Titel, Typ-Dropdown (7 Design-Typen), Beschreibung, System,
  Treffpunkt, Datum/Zeit (datetime-local), Mindestteilnehmer, Sichtbarkeit. Submit →
  navigate /ops/:id. Nav-/Overview-Button „Neue Operation" nur wenn fleetoperator-Membership.
- Gate: BE+FE grün, Deploy, E2E.
- **DONE 2026-06-12:** BE `POST /api/v1/operations` (CreateOperationRequest im shared Package;
  getMembership-fleetoperator/superadmin-Gate; createOperation Status draft; Audit; {ok,id}).
  Contract/OpenAPI (POST am /operations-Pfad) + 3 inject-Tests (XFF-Buckets). FE CreatePage
  `/ops/new` (Guild-Picker fleetoperator-only, Typ/Sichtbarkeit-Dropdowns, datetime-local→ISO,
  useEffect-Guild-Default da session async), Route, Overview-„+ NEUE OPERATION"-Link
  (operator-gated), Nicht-Operator → create-denied. OpVisibility-Typ-Cast (DB kennt „guild").
  BE 60 API-Tests + tsc 0, FE 28/28 + Build (259 kB).

## Queued / Planned Step - 2026-06-12: FR-P2 Phase 6 (Schritt 1) — shared Contracts-Package — Branch master

Phase 6 ehrlich: voller SSR-Abriss verboten (SPA deckt ~40% der SSR-Surfaces, Plan verlangt
Vollparität). Risikoarmer Architektur-Kern stattdessen: gemeinsames Contract-Paket
(Plan-Ziel „shared contract package", eliminiert die FE-Typ-Spiegelung).
- Neues Workspace-Package `packages/fleetplanner-contracts` (zod 4, analog packages/shared):
  Zod-Schemas + abgeleitete Typen + `toOpenApiJsonSchema`-Helper (alle zod-Nutzung bleibt im
  Paket → kein zweiter zod-Pin im Backend; fleetplanner behält zod 3.24 für env/i18n).
- BE: `api/contracts/index.ts` → re-export des Pakets (Server-Imports unverändert); `openapi.ts`
  nutzt Paket-Helper statt eigenem `zod/v4`.
- FE: `api/types.ts` → type-only re-export aus dem Paket (zod NICHT gebundelt — Bundle 253 kB
  unverändert), löst die manuelle Spiegelung ab.
- Dockerfiles (fleetplanner + fleetplanner-web): bridge-Muster — `--filter X...` zieht das
  Paket, baut es vor der App, runtime kopiert dessen dist.
- Risiko gemildert: failed Docker-Build = kein Deploy (alte Container laufen weiter).
- Kein SSR-Abriss/Container-Rename (kommt erst nach FE-Vollparität). Gate: lokal BE 57 + FE 26
  + tsc 0 beide; Prod-Docker-Build ist finaler Test.

## Queued / Planned Step - 2026-06-12: FR-P2 — Operator-Spezialflows: Leaders-Verwaltung im SPA — Branch master

Restpunkt 2. Ehrliche Abgrenzung: Slot-Editor + Needs-Editor sind volle CRUD-Masken, die die
bestehende SSR-Manage-Shell (voll funktional) duplizieren würden — bleiben SSR-Links (im
Operator-Panel bereits „Slots verwalten"/„Bedarfe verwalten"/„Admin"). Echter neuer Flow:
Leadership-Verwaltung.
- **BE:** `POST /api/v1/operations/:id/leaders` {userId} (addLeader) + `DELETE .../leaders/:userId`
  (removeLeader). Strenger gegated als die übrigen Operator-Mutationen: nur effectiveOpRole
  === fleetoperator (Leader dürfen sich nicht selbst ernennen) — Parität zur SSR-requireOpRole.
  Audit. Contract/OpenAPI/inject-Test.
- **FE:** LEITUNG-Rail bekommt ✕ je Leader + „+ Leiter"-Picker aus den Op-Teilnehmern
  (claimedBy aus units, noch nicht Leader). Nur sichtbar wenn viewerRole === fleetoperator.
- Gate: BE+FE grün, Deploy, E2E.
- **DONE 2026-06-12:** BE `POST /api/v1/operations/:id/leaders` + `DELETE .../leaders/:userId`
  (fleetoperator-gated via requireFleetOperator; LeaderParamSchema; Audit). Contract/OpenAPI/
  inject-Tests (+2; XFF-IPs für eigene Rate-Buckets). FE: LEITUNG-Rail mit ✕ je Leader +
  „+ Leiter"-Picker aus Op-Teilnehmern (claimedBy, nicht schon Leader), nur bei
  viewerRole===fleetoperator. FE +2 Tests (Ernennen + versteckt für Nicht-FO). Slot-/Needs-
  Editor bewusst SSR-Link (Manage-Shell, Duplikat vermieden). BE 57 API-Tests + tsc 0, FE 26/26.

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Operator-Konsole Triage-Layout B + Drag&Drop — Branch master

Restpunkt 1. FE-only Erweiterung OperatorPanel:
- **Layout-Toggle** Befehlsstand (A) / Triage (B) als Segment-Control im KPI-Strip (DC v2).
- **Layout B (Triage):** board-first Main-Spalte + rechte Action-Queue-Rail (FLEXIBEL,
  OFFENE BEDARFE, FRAGEN, OPERATOR-AKTIONEN gestapelt). Board/Seat-Rows/Hero-Panels aus
  Layout A faktorisiert, in beiden Layouts wiederverwendet.
- **Drag & Drop:** Flex-Person-Rows draggable, offene Board-Seats droppable; beim Drag grüner
  Ring auf offenen Seats, Drop → PUT assignment (gleicher Endpoint wie Klick-Einteilen).
  Place-Mode (Klick) + Picker bleiben parallel.
- Tests: Layout-Toggle, DnD-Assign (dragstart/drop) gegen MSW.
- **DONE 2026-06-12:** OperatorPanel refaktoriert (Panels/Board/Tools/Pending als Variablen),
  Layout-Toggle Befehlsstand/Triage im KPI-Strip. Triage = board-first Main (KPI%+Bars-Leiste)
  + rechte Rail (Flex/Bedarfe/Fragen/Aktionen). DnD: Flex-Rows draggable, offene Seats droppable
  (grüner Ring bei Drag/Place), Drop → PUT assignment; onDrop nutzt dataTransfer.getData-Fallback
  (State-Lag wie DC). FE 24/24 + Build (250 kB).

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA Operations-Kalender (Design-Bundle 3) — Branch master

User-Auftrag: neues Design Operations-Kalender.dc.html im SPA umsetzen (vorher Bundle laden,
README+chat3 gelesen — harte Regel). Danach Restpunkte (Triage-Layout B+DnD, Operator-
Spezialflows, Phase 6) — separat.
- **BE:** OperationSummary + `filledSeats`/`totalSeats` (aus accepted units→seats, für die
  Kalender-Belegungsbalken + Status VOLL/FAST VOLL/OFFEN). Drei List-Loader laden statt
  `units{id,status}` jetzt `units{status,seats{userId}}`; Presenter berechnet. Contract+
  OpenAPI+Presenter-Test.
- **FE:** neue Route `/calendar` (CalendarPage) gegen `GET /api/v1/operations?past=true`,
  clientseitige Monatsgruppierung. Monat-Raster (158px-Zellen, Event-Chips, +N mehr) +
  Agenda (mobile auto), Prev/Heute/Next, Typ-Filter-Chips (opType→7 Design-Typen-Map,
  defensiv), Tagesdetail unten + Monats-Stats + Legende, Status aus scheduledAt+Belegung,
  GRÜN-CRT-Toggle. Op-Karten verlinken auf /ops/:id. Overview bekommt Liste|Kalender-Umschalter.
- Gate: BE+FE Suiten grün, Deploy, E2E.
- **DONE 2026-06-12:** BE OperationSummary + filledSeats/totalSeats (4 List-Loader units→seats,
  Presenter, contract+OpenAPI auto, Test). FE CalendarPage (Route /calendar, Nav-Link Kalender +
  Overview-Umschalter, globaler GRÜN-CRT-Toggle in App-Nav mit root-Filter+Overlay). Monat-Raster
  1:1 (158px-Zellen, Event-Chips line-clamp 2, +N mehr, HEUTE/N OP), Agenda mobil-auto, Prev/
  Heute/Next, 7 Typ-Filter-Chips (opType→TYPES defensiv + de-Aliasse), Tagesdetail-Grid + Stats +
  Legende, Status aus scheduledAt+Belegung, i-lead/i-back/i-cal Icons ergänzt. Op-Karten → /ops/:id.
  Gate: BE 56 API-Tests + tsc 0, FE 23/23 + Build (248 kB). Hinweis: API liefert nur sichtbare Ops
  (public/eigene Guild) → Kalender zeigt entsprechend; Monatsnavigation clientseitig über past=true.

## Queued / Planned Step - 2026-06-12: FR-P2 — SPA-Operator-Konsole 1:1 (Befehlsstand) nach DC v2 — Branch master

Letzter Design-Baustein: OperatorPanel war funktionaler Eigenbau; DC v2 (Zeilen 303–490 +
computed styles 1460–1500, frisch gelesen) als Vorlage. FE-only:
- **Layout A „Befehlsstand":** linke sticky Rail (286px) mit Fill-Ring (88px conic-gradient
  #00ff88), „x / y Plätze" + „n offen · m flexibel", Kategorie-Bars; OPERATOR-AKTIONEN
  (opActBtn-Style, Links auf SSR-Manage: bearbeiten/Slots/Status, löschen rot); LEITUNG
  (op.leaders mit Avatar-Quadraten). Main: drei Hero-Panels FLEXIBEL (gold-Border) /
  OFFENE BEDARFE / FRAGEN + FLOTTEN-BOARD (Grid 4→2→1) + Tools-Collapsible
  (AKTIVITÄT, HANGAR-FREIGABEN).
- **Einteilen-Modus (Place-Mode):** „Einteilen"-Button je Flex-Person (gold; aktiv → rot
  „Abbrechen", Row gold umrandet), sticky Banner „EINTEILEN-MODUS", offene Board-Seats
  zeigen grün „HIER →" und assignen per Klick (PUT assignment); ohne Place-Mode öffnet
  Seat-Klick den Picker „WER SOLL HIER REIN?" mit Flex-Leuten.
- Pending-Units accept/reject + Fragen-Antwort bleiben (DC-Optik). Triage-Layout B + DnD =
  Folgerunde. Tests: an Place-Mode-Flow angepasst (op-place/op-target testids).
- **DONE 2026-06-12:** OperatorPanel komplett neu nach DC v2 Layout A: sticky Rail 286px
  (Fill-Ring 88px conic, Status-Pill, Kategorie-Bars), opActBtn-Aktionen → SSR-Manage-Tabs,
  LEITUNG mit Avataren; Hero-Panels FLEXIBEL/BEDARFE/FRAGEN; FLOTTEN-BOARD (fpw-board-Grid,
  „· Platz anklicken zum Besetzen") mit Operator-Seat-Rows: offen = „+ Einteilen"-Hint,
  Place-Mode → grüner HIER→-Ring + Klick-Assign, Direktklick → Picker „WER SOLL HIER REIN?";
  belegt = Avatar+Name+✕; Pending-Units-Block; Tools-Collapsible (AKTIVITÄT, HANGAR-FREIGABEN
  mit Schiff-Chips). KPI-Strip rechtsbündig. Tests umgestellt (Place-Mode-Flow + Picker-Flow,
  Tools-Drawer-Klick, textarea-Setter). FE 21/21 + Build (229 kB). Triage-Layout B + DnD offen.

## Queued / Planned Step - 2026-06-11: FR-P2 — SPA-Redesign nach Operationsdetail.dc.html (Design-Bundle v2) — Branch master

User-Auftrag: neues Design (claude.ai/design-Bundle, weiterentwickelt: 4-Lane-Board, responsive
4→2→1, DnD, Voice-Setup raus) für fleetplanner-web umsetzen. FE-only, testids bleiben stabil:
- `index.html`: Google Fonts (Share Tech Mono, Rajdhani) — nginx-CSP erlaubt beide bereits.
- `styles.css`: Design-Klassen (Hero mit Tag-Zeile, Mono-Labels, Progress-Bar, Unit-Cards mit
  Accent-Border + Icon-Chip, Seat-Rows mit Rollen-Icon + Kind-Tag, Mitmachen-Einstiegskarten,
  Tag-Legende, 4/2/1-Spalten-Board via CSS-Grid-Breakpoints statt JS).
- `components/Icons.tsx`: Inline-SVG-Sprite (identisch zum SSR-Sprite) + `<Ic name/>`.
- `OpDetailPage`: Neustrukturierung im Design-Look — Hero (Status/Vis/Datum-Tags, Titel,
  Meta-Icons), Missionsziel+Anmeldungen-Karte (Progress, Meta-Rows, Discord-Link),
  Mitmachen-Karten, Legende, kategorisiertes Board (ship/squad/vehicle-Lanes), Seat-Rows.
- `OverviewPage`: Karten im gleichen Look (Status-Dot, Mono-Tags).
- `OperatorPanel`: KPI-Strip (BESETZT/OFFEN/FLEX/FRAGEN) im Konsolen-Look.
- Gate: FE-Tests (testids unverändert) + Build, Deploy fleetplanner-web, E2E.
- **DONE 2026-06-11:** Umgesetzt — Fonts in index.html (CSP deckte beides schon),
  styles.css komplett auf Design-Tokens/Klassen (Hero, Lanes 4→2→1 via CSS-Grid-Media-Queries
  statt JS-Breakpoints des Prototyps, Unit-/Seat-/Tag-/KPI-Klassen), Icons.tsx Sprite+Ic,
  OpDetailPage neu strukturiert (Hero+Tags+Meta-Icons, Missionsziel+Anmeldungen mit Progress,
  Mitmachen mit Icons, Legende, Lanes ship/squad/vehicle mit Accent-Borders + Icon-Chips +
  Rollen-Icons + FEST/OFFEN-Tags), Overview-Karten (Dot, Einheiten-Zeile), OperatorPanel
  KPI-Strip. Ein Test präzisiert (OFFEN jetzt in Legende+Seat ⇒ getAllByText). FE 20/20 +
  Build (199 kB). Voice-Setup existierte im SPA nie ⇒ kein Entfernen nötig.
- **NACHBESSERUNG 2026-06-11 (User: „sieht noch nicht aus wie designed" + harte Regel
  „immer erst Anweisungen lesen"):** DC v2 jetzt Zeile für Zeile als Vorlage (statt aus
  Erinnerung). Nachgezogen: sticky Nav-Bar (RDOC // FLEETPLANNER, Tabs, RAUMDOCK.ORG,
  User-Chip mit Rollen-Badge + Avatar-Quadrat), Beta-Banner, Scanline-Overlay, Hero
  zweispaltig MIT operation-hero.png (Asset → public/assets, favicon.svg), View-Switch als
  Segment-Tabs Spieler/Operator + „Du bist Teilnehmer."-Häkchen, Mitmachen als DREI
  Einstiegskarten (cyan/grün/gold, Karte 2 öffnet OfferShip controlled, Karte 3 = CQB-Toggle),
  Legende mit echten FEST/TYP/ROLLE OFFEN/FREI-Tags (tagInfo 1:1), Unit-Cards mit 2px-Accent-
  Top-Border + 42px-Icon + BESETZT-Label + VOLL-Pill + Chevron-Collapse + kursivem bolt-Hint,
  Seat-Rows mit 22px-Avatar-Quadraten (Farb-Hash) + „Platz nehmen →", main full-width.
  OfferShip auf controlled umgestellt (Karte als Trigger, testid offer-ship-open wandert).
  Memory-Regel feedback_read_instructions_first angelegt. FE 20/20 + Build (210 kB).

## Queued / Planned Step - 2026-06-11: FR-P2 — Mutating Prod-E2E (geguarded) — Branch master

Letzter offener Pflichtpunkt aus FR-P2 §Mutating Production Tests / Definition of Done.
Neues Script `scripts/prod-e2e-mutating.sh`:
- **Guards:** läuft NUR mit `E2E_ALLOW_PROD_MUTATIONS=1` + `E2E_TEST_OPERATION_ID`
  (Wegwerf-Test-Op) + `E2E_SESSION_COOKIE` (fp_sid eines Test-Users); sonst sauberer Abbruch
  mit Anleitung. csrfToken zur Laufzeit via GET /session.
- **Tests mit Cleanup (afterEach-Äquivalent, Reihenfolge fix):**
  1. CQB-Signup (note `E2E-mutating-test`) → Withdraw; Verify via viewerCqbSignedUp.
  2. Hangar-Share: vorherigen Wert lesen → toggeln → zurücksetzen.
  3. Seat claim→unclaim: ersten offenen aktiven Seat aus dem Read-Model; keiner ⇒ SKIP.
  4. Resource-Link `E2E-Briefing` add→delete; 403 (kein Operator) ⇒ SKIP.
- **Guardrails laut Plan:** Testdaten-Prefix `E2E-`, erzeugte IDs gemerkt, Cleanup auch im
  Fehlerfall (trap), bei Cleanup-Fehler exakter curl-Befehl für manuelles Aufräumen.
- Verify ohne Mutation möglich: ohne Env → Guard-Abbruch; mit ungültigem Cookie → Abbruch
  „Session invalid" (read-only /session-Check). Doku in fleetplanner-v1.md §E2E.
- **DONE 2026-06-11:** Script gebaut + Guards verifiziert (ohne Env → REFUSED rc=2; mit
  ungültigem Cookie → read-only /session-Check, Abbruch VOR jeder Mutation). Cleanup-Registry
  mit trap EXIT, fehlgeschlagenes Cleanup druckt manuellen curl. Echter Mutations-Lauf braucht
  Test-Op + Test-User-Cookie vom User (bewusst nicht automatisierbar). Doku in
  fleetplanner-v1.md aktualisiert.

## Queued / Planned Step - 2026-06-11: FR-P2 — SPA-Operator-Panel — Branch master

Folgeschritt zu e3d9394 (Operator-API v1). FE-only: Operator-Ansicht im SPA-Op-Detail
(`canManage`, Umschalter), Komponente `OperatorPanel.tsx` gegen `GET /operator` + Mutationen:
- **Anstehende Einheiten**: pending Units (aus OperationDetail) mit Annehmen/Ablehnen.
- **Flexible Anmeldungen**: crewRequests mit Seat-Select (offene aktive Seats aus accepted
  Units, Label „Unit · Seat") + Einteilen → PUT assignment.
- **Fragen**: offene mit Textarea+Senden (POST answer), beantwortete read-only.
- **Hangar-Freigaben**: Liste User + Schiffe (operator-only Daten).
- **Seats freigeben**: ✕ an besetzten Seats in der Flotte (DELETE assignment) nur in
  Operator-Ansicht.
- Reload nach jeder Mutation; Fehler → Notice. MSW-Tests: Panel-Render, Assign-Payload,
  Answer-Payload, Accept-Payload. Gate: FE-Suite+Build, Deploy fleetplanner-web, E2E.
- **DONE 2026-06-11:** `components/OperatorPanel.tsx` + Gold-Umschalter „Operator-Ansicht" im
  Op-Detail-Header (nur canManage). Panel: pending Units annehmen/ablehnen, crewRequests mit
  Seat-Select (offene Seats accepted Units, „Unit · Seat") → PUT assignment, offene Fragen
  inline beantworten, Hangar-Freigaben-Liste. Zusätzlich in Operator-Ansicht: rotes ✕ an
  fremdbesetzten Seats (außer Captain order 0) → DELETE assignment. 4 neue MSW-Tests.
  FE 20/20 + Build; BE unverändert.

## Queued / Planned Step - 2026-06-11: SACompanion-Befund in Discord-autark-Studie

RDOC-SACompanion untersucht: echtes SquadLink Lite, standalone P2P-WebRTC-Mesh mit InitConnection,
Room-Auth, PIN/Share-Link, `squadlink://connect` Direktlink/Fleetplanner-Modus, PTT/Chat/TURN-Option,
Warn@12/Hard@16. Feasibility-Doc korrigieren: SquadNet kann SACompanion nutzen, Command/GlobalNet
brauchen neues Multi-Room/Orchestrator-Konzept; nicht LiveKit-only denken. Reine Doku.

## Queued / Planned Step - 2026-06-11: Machbarkeitsstudie Discord-autarker SquadLink Lite

User-Wunsch: pruefen, ob RDOC-Suite/Fleetplanner/LiveKit/SquadLink Lite ohne Discord-Voice und
perspektivisch ohne Discord-Abhaengigkeit fuer Mission Voice arbeiten kann. Neue Feasibility-Doc
`docs/FR-P2-discord-autarkic-squadlink-lite-feasibility.md` mit Zielbild, Raum-/Rechte-Modell,
Risiken, Phasenplan, Tests und Empfehlung. Reine Doku, kein Code.

## Queued / Planned Step - 2026-06-11: FR-P2 — Operator-API v1 (Read-Model + Kern-Mutationen) — Branch master

Folgeschritt zu 09c08b4 (SPA-Player-Parität komplett). Operator-Flows als JSON, SPA-Operator-UI
= Folgerunde. Alle Routen canManage-gated (effectiveOpRole fleetoperator ODER Op-Leader):
- **Read:** `GET /api/v1/operations/:id/operator` — crewRequests (flexible Anmeldungen),
  questions (inkl. unbeantwortete), hangarShares (operator-only!), auditLogs (letzte 50).
  403/404 ohne Leak für Nicht-Operatoren.
- **Mutationen** (Session+CSRF wie gehabt, Audit, 409-Mapping):
  - `POST /api/v1/operations/:id/units/:unitId/accept` + `/reject` (setUnitStatus, body {note?})
  - `PUT /api/v1/operations/:id/seats/:seatId/assignment` {userId} (assignSeat + crewRequest-
    Cleanup + Seat-DM wie SSR) + `DELETE` (Seat freigeben, Captain-Seat geschützt)
  - `POST /api/v1/operations/:id/questions/:qid/answer` {answer ≤1000}
- Contracts+OpenAPI+Doku (fleetplanner-v1.md), inject-Tests (401/403-Gate/400/OpenAPI-Coverage).
- **DONE 2026-06-11:** Alle Routen in apiV1.ts. `canApproveUnits` aus api.ts exportiert
  (Operator-Gate = fleetoperator ODER Op-Leader, identisch SSR). Accept-into-slot-Parität
  (voller Slot → accept unslotted), Reject befreit Seats via setUnitStatus-Service,
  Assignment löscht crewRequest + Seat-DM best-effort. OperatorView aus OpFull +
  listSharedHangars. Tests: +8 inject (401 je Route, 400, OpenAPI-Coverage). Suite 314/314,
  tsc 0. Hinweis: anonyme Mutations-401-Tests teilen den ip:m-Rate-Bucket (Budget 20,
  aktuell 16 Hits) — bei weiteren Tests Cookie-Buckets nutzen.

## Queued / Planned Step - 2026-06-11: FR-P2 — SPA Squad-/Fahrzeug-Anbieten (OfferUnit-Modi) — Branch master

Folgeschritt zu d02de5f. `POST /api/v1/operations/:id/units` beherrscht squad/vehicle bereits
(Slice 2) — nur die SPA-UI fehlt. Erweiterung `components/OfferShip.tsx` → Modus-Segmente:
- **Schiff** (bestehend): Hangar/Katalog.
- **Squad**: Name (unique, serverseitig geprüft → 409-Notice) + Größe 2–8 + Notiz →
  `{unitType:"squad", squadName, squadSize}`.
- **Fahrzeug**: Katalog-Suche client-seitig auf size==Vehicle gefiltert + Pflicht-Carrier-
  Dropdown (accepted Ship-Units aus dem bereits geladenen OperationDetail) →
  `{unitType:"vehicle", shipId, carrierUnitId}`.
- MSW-Tests: Squad-Submit (Payload), Vehicle-Submit (carrierUnitId), Carrier-Pflicht-Hinweis.
- BE unverändert. Gate: FE-Suite + Build grün, Deploy fleetplanner-web, E2E.
- **DONE 2026-06-11:** OfferShip mit Modus-Segmenten Schiff/Squad/Fahrzeug. Squad: Name+Größe-
  Select (2–8, default 4). Fahrzeug: Katalog-Suche client-gefiltert auf size==Vehicle +
  Pflicht-Carrier-Dropdown (accepted Ship-Units via Prop aus OperationDetail); Client-
  Validierung vor Submit (Fahrzeug ohne Träger → Notice). client.ts: registerShipUnit →
  generisches registerUnit. 2 neue MSW-Tests (Squad-/Vehicle-Payload inkl. Filter-Assertion).
  FE 16/16 + Build. BE unverändert.

## Queued / Planned Step - 2026-06-11: FR-P2 — SPA „Eigenes Schiff anbieten" + GET /api/v1/hangar — Branch master

Folgeschritt zu 0e5de9d (Mitmachen-Karte). Letzter großer Player-Flow ohne SPA-Parität:
- **BE:** `GET /api/v1/hangar` — eigene Schiffe des Users (UserShip→Ship, ShipSummary-Liste,
  auth required, 401-Envelope). Contract+OpenAPI+inject-Tests.
- **FE:** „Eigenes Schiff anbieten"-Bereich in der Mitmachen-Karte: aufklappbares Formular —
  Hangar-Liste (Radio) ODER Katalog-Suche über bestehendes `/ships/search`, Checkbox „in
  meinen Hangar übernehmen" (storeOwnedShip) bei Katalogwahl, Notiz an den Operator,
  Submit → `POST /operations/:id/units` (unitType ship). Erfolg → Reload (Unit erscheint
  pending); Fehler → Notice. Nur ship-Flow (squad/vehicle = Folgerunde).
- MSW-Tests: Hangar-Radio-Submit, Katalogsuche-Submit, 409-Fehlerpfad.
- **DONE 2026-06-11:** `GET /api/v1/hangar` (UserShip→Ship, ShipSummary, 401-Envelope; OpenAPI
  + inject-Test). FE `components/OfferShip.tsx`: aufklappbar in der Mitmachen-Karte, Hangar-
  Radio ODER debounced Katalog-Suche (250ms, min 2 Zeichen, max 8 Treffer) mit
  storeOwnedShip-Checkbox, Captain-Notiz, Submit → POST /units (unitType ship), Erfolg
  schließt Form + Reload (Unit erscheint pending), Fehler → Notice. 2 neue MSW-Tests
  (Hangar-Submit mit Payload-Assertion, 409 hält Form offen). Gates: BE 48 API-Tests + tsc 0,
  FE 14/14 + Build. Squad/Vehicle-Anbieten bleibt SSR (Folgerunde).

## Queued / Planned Step - 2026-06-11: FR-P2 — FE-Parität CQB-Signup + Hangar-Share im SPA — Branch master

Phase-5-APIs existieren (Slice 1, d0c6859 inkl. Rate-Limits); SPA kann bisher nur claim/release.
- **BE (Read-Model-Erweiterung):** `OperationDetail` + `viewerCqbSignedUp: boolean` +
  `viewerHangarShared: boolean` (aus bereits geladenen op.cqbSignups/hangarShares, myId-Match;
  anonym false). Contract+OpenAPI+Presenter+Tests.
- **FE:** „Mitmachen"-Karte im Op-Detail (eingeloggt + open): „Teilt mich ein"-Button
  (POST/DELETE cqb/signup, Zustand toggelt), Hangar-Share-Toggle (PUT hangar-share).
  Reload nach Erfolg, 409/Fehler als Notice. MSW-Tests: signup-Toggle, hangar-Toggle.
- Gate: beide Suiten grün, Deploy + E2E.
- **DONE 2026-06-11:** OperationDetail + viewerCqbSignedUp/viewerHangarShared (in-memory aus
  OpFull-Relationen; hangarShares ist im Loader bereits auf allow=true gefiltert ⇒ Flag korrekt).
  SPA-Mitmachen-Karte (eingeloggt + op open): CQB-Toggle anmelden/zurückziehen, Hangar-Checkbox
  via PUT. 3 neue MSW-Tests (Signup-Toggle, Hangar-PUT-Roundtrip, Gast sieht keine Karte) +
  BE-Fixture-Update. Gates: BE 305/305 + tsc 0, FE 12/12 + Build.

## Queued / Planned Step - 2026-06-11: FR-P2 — Rate-Limits für /api/v1 Mutationen + Suche — Branch master

Plan-Gap §API-Sicherheit/Abuse-Schutz: Mutationen und Suchendpunkte sind live ohne Limit.
- Kleiner In-Memory-Sliding-Window-Limiter (`src/api/rateLimit.ts`, KEINE neue Dependency,
  ein Container ⇒ kein verteilter Store nötig): Key = Session-User-Id sonst IP
  (`trustProxy` ist gesetzt, Caddy davor). Antwort bei Überschreitung: 429-Envelope
  `rate_limited` + `retry-after`-Header.
- Budgets: Mutationen 20/min pro Key; `/ships/search` 60/min; Reads sonst unlimitiert.
- preHandler-Hook nur in apiV1 (SSR unberührt). Tests: Limiter-Unit (Fenster, Reset,
  Key-Trennung) + inject (429 nach Budget auf einer Mutation, Envelope-Format).
- **DONE 2026-06-11:** `src/api/rateLimit.ts` (RateLimiter-Klasse + mutation/search-Instanzen),
  preHandler in apiV1Routes (Key = fp_sid-Cookie-String ohne DB-Validierung, sonst IP;
  Suffix :m/:s trennt Buckets). Tests: 4 Limiter-Unit + 2 inject (429-Test nutzt invalide
  Op-ID → 400-Pfad ohne DB, Limiter zählt trotzdem; Lesson: Cookie+DB-down = Prisma-Timeout
  pro Request). Suite 305/305, tsc 0.

## Queued / Planned Step - 2026-06-11: FR-P2 Bugfix — OpenAPI $defs-Refs brechen Swagger UI — Branch master

User-Report: Swagger UI Resolver-Fehler `Could not resolve reference "/$defs/SessionUser"` etc.
Ursache: `z.toJSONSchema` emittiert Sub-Schemas mit `.meta({id})` (SessionUser, Membership, Seat …)
als `$defs` + `$ref:"#/$defs/X"` INNERHALB des jeweiligen Component-Schemas; Swagger UI löst
$refs gegen den Dokument-Root → key not found. Fix in `src/api/openapi.ts`: beim Generieren
alle `$defs` in `components/schemas` heben und sämtliche `#/$defs/X`-Refs auf
`#/components/schemas/X` umschreiben. Test ergänzt: Dokument enthält kein `#/$defs/` und kein
`$defs`-Objekt mehr; alle Refs lösbar (bestehender Test griff nur components-Refs).
- **DONE 2026-06-11:** Fix + verschärfter Test (jeder $ref muss auf components/schemas zeigen).
  41 API-Tests grün, tsc 0. Deployed + auf Prod verifiziert (openapi.json ohne $defs).

## Queued / Planned Step - 2026-06-11: FR-P2 — öffentliche API-Doku (`/api/v1/docs`) für externe Entwickler — Branch master

User-Wunsch: "add OpenApi doc also! So other developers can connect". Eigener Step:
- `GET /api/v1/docs` — interaktive Swagger-UI-Seite (swagger-ui-dist via CDN, lädt das
  bereits live generierte `/api/v1/openapi.json`). Public lesbar; enthält keine Secrets
  (OpenAPI-Hygiene-Tests bestehen bereits).
- `docs/api/fleetplanner-v1.md` auf Stand bringen: Mutations-Endpoints aus Phase-5 Slice 1+2
  (claim/cqb/hangar-share/units/resource-links) inkl. CSRF-Header-Flow für externe Clients.
- Inject-Test `/api/v1/docs` → 200 text/html, referenziert openapi.json; E2E-Script-Check ergänzt.
- **DONE 2026-06-11:** `/api/v1/docs` in apiV1.ts (Swagger UI 5 via unpkg, lädt relatives
  `openapi.json` → funktioniert hinter dem /fleetplanner-Prefix), Pfad im OpenAPI-Doc gelistet.
  `docs/api/fleetplanner-v1.md` komplett aktualisiert: Quickstart für externe Clients
  (Cookie-Session aus Discord-OAuth, csrfToken aus /session als x-csrf-token-Header), alle
  Phase-5-Mutationen dokumentiert, "Noch nicht in v1"-Liste korrigiert. Tests: +1 inject
  (40 API-Tests grün, tsc 0); E2E-Script prüft /docs.

## Queued / Planned Step - 2026-06-11: FR-P2 Phase 5 (Slice 2) — JSON-Mutationen units + resource-links — Branch master

Folgeschritt zu Slice 1 (106663f, deployed). Restliche Phase-5-Endpoints aus dem Plan:
- `POST /api/v1/operations/:id/units` — eigenes Schiff/Einheit anbieten (registerUnit-Service,
  inkl. requirementId/ownedShipId/captainNote wie SSR-Form).
- `PATCH /api/v1/operations/:id/units/:unitId` — Einheit bearbeiten (Captain oder Operator).
- `DELETE /api/v1/operations/:id/units/:unitId` — Einheit zurückziehen/löschen.
- `POST /api/v1/operations/:id/resource-links` + `DELETE .../:linkId` — Operator-Links
  (addResourceLink/removeResourceLink, operator-gated).
- Gleiche Gates wie Slice 1: Session+CSRF-Header, object-level AuthZ, 409-Mapping, Audit.
- Contracts+OpenAPI erweitert; SSR-Form-POSTs unangetastet.
- Tests: inject 401/400/OpenAPI-Abdeckung; FE bleibt unverändert (Unit-Anbieten-UI = spätere
  FE-Parität, API-first laut Plan).
- **DONE 2026-06-11:** Routen in apiV1.ts (units POST volle SSR-Validierungskette inkl.
  requirement-fit + userShip-Persist; PATCH bewusst Teilmenge captainNote/squadName — Ship-Swap/
  Seat-Rebuild bleibt SSR bis FE-Parität, im OpenAPI dokumentiert; DELETE via deleteUnit;
  resource-links operator-gated, addResourceLink null → 409). `assertUniqueSquadName`/
  `assertRequirementFitsUnit` aus api.ts exportiert statt dupliziert. Contracts+OpenAPI erweitert.
  Gates: tsc 0, BE 297/297 (+7 inject). FE unverändert (9/9).

## Queued / Planned Step - 2026-06-11: FR-P2 Phase 5 (Slice 1) — JSON-Mutationen claim/cqb/hangar-share — Branch master

Folgeschritt zu Phase 4 (5ec212d, Shadow-Mode live). Erste Mutations-Slice, kein Big-Bang:
- **Endpoints** (`/api/v1`, JSON in/out, CSRF-Header `x-csrf-token` gegen Session-Token,
  401/403/404/409-Envelope, Audit über bestehende Services):
  - `POST /api/v1/operations/:id/seats/:seatId/claim` (claimSeat) + `DELETE` (unclaimSeat)
  - `POST /api/v1/operations/:id/cqb/signup` (createSignup) + `DELETE` (withdrawSignup)
  - `PUT /api/v1/operations/:id/hangar-share` (setHangarShare, body {allow, note?})
- Object-level AuthZ: Seat→Operation-Zugehörigkeit prüfen; effectiveOpRole-Gate wie SSR.
  Konflikte (Seat belegt etc.) → 409 statt Redirect-Flash.
- **FE**: OpDetail bekommt „Platz nehmen"/„Freigeben"-Buttons (eingeloggt, offene/eigene Seats),
  csrfToken aus `GET /session`, optimistisches Reload nach Erfolg; 409 zeigt Hinweis.
- Contracts+OpenAPI erweitert; SSR-Form-POST-Routen bleiben UNANGETASTET (Parität erst später).
- Tests: inject 401-ohne-Session/403-CSRF/400-Validation (DB-lose Fehlerpfade); FE MSW-Tests
  claim-Erfolg + 409. Erfolgs-Mutationen gegen echte DB = Prod-E2E mutating (geguarded, später).
- **DONE 2026-06-11:** Routen in apiV1.ts (requireSessionJson: 401-Envelope + x-csrf-token-Check;
  mutationError-Mapping not found→404/forbidden→403/sonst 409; Captain-vacated-DM-Parität).
  Error-Handler v1 behält Framework-4xx als bad_request (vorher pauschal 500). Contracts+OpenAPI
  um Mutations-Schemas/Pfade erweitert. FE: claim/release-Buttons (nur eingeloggt + op open),
  CSRF aus /session, Reload nach Erfolg, 409-Notice; Testing-Library-cleanup-Fix (globals:false
  registriert kein auto-cleanup → DOM akkumulierte über Tests). Gates: BE tsc 0 + 290/290,
  FE 9/9 + Build. Stolpersteine dokumentiert: leerer POST-Body mit content-type json → Fastify-
  Parse-Error (Tests senden content-type nur mit Body). Offen: units/resource-links-Mutationen
  (Slice 2), mutating Prod-E2E (geguarded), SSR-Ablösung Phase 6.

## Queued / Planned Step - 2026-06-11: FR-P2 Phase 4 — Shadow-Mode `/fleetplanner-next` — Branch master

User-Freigabe ("shadowpfad ist okay"). Folgeschritt zu Phase 3 (9e393f1; fleetplanner-web läuft
auf Prod 127.0.0.1:3210, nicht geroutet):
- Caddy (`deploy/caddy-rdoc/Caddyfile`): `handle_path /fleetplanner-next*` → 127.0.0.1:3210.
  Caddy ordnet handle-Blöcke nach Pfad-Spezifität — `-next*` gewinnt über `/fleetplanner*`
  (gleiches dokumentiertes Muster wie `/cover/v1*` vs `/cover*`). SSR bleibt unverändert
  Public Entry; kein alter Flow entfernt.
- SPA braucht keine Änderung: BASE_PATH `/fleetplanner-next/` ist im Image gebacken, Router-
  basename aus BASE_URL, API-Calls absolut auf `/fleetplanner/api/v1` (same-origin).
- Read-only Prod-E2E-Script `scripts/prod-e2e-readonly.sh` (curl): API health/openapi/session
  JSON + Content-Type nie HTML, 401-Envelope, OpenAPI-Secret-Scan, SPA index 200 + Asset-Pfad,
  JS-Bundle 200, /metrics weiterhin 404. Mutationen: keine (read-only by default laut Plan).
- Deploy: caddy-rdoc restart (Caddyfile ist ro-Volume-Mount). Gate: Script grün gegen Prod.
- **DONE 2026-06-11:** Commit 9724b61, deployed (git pull + caddy-rdoc restart). E2E-Script
  gegen Prod: **23/23 ok** — API JSON/Envelope/400-Validation/Secret-Scan, SPA index+Bundle+
  Deep-Link-Fallback unter https://suite.raumdock.org/fleetplanner-next/, Bundle zielt auf
  /fleetplanner/api/v1, /metrics-Guards intakt, SSR unverändert Entry. Offen (optional):
  Browser-DOM/Screenshot-Check (Playwright) statt curl-only; Phase 5 Mutationen; Phase 6
  SSR-Ablösung + shared Contracts-Package.

## Queued / Planned Step - 2026-06-11: FR-P2 Phase 3 — Frontend-Workspace `apps/fleetplanner-web` — Branch master

Folgeschritt zu Phase 0–2 (Commit 42151b3, deployed; /api/v1 read slice live). Phase 3 laut Plan:
- Neues Workspace-Package `apps/fleetplanner-web`: Vite + React + TypeScript.
- API-Client minimal typisiert aus den Contract-Typen (`credentials: same-origin`, Fehler-Envelope
  typisiert); KEINE Imports aus fleetplanner-Server-Code (services/db/auth/web) — nur Typen aus
  `src/api/contracts` (type-only, erlaubt laut Plan "gemeinsames Contract-Paket oder API-Modul").
- FE-Routen: `/` (Ops Overview), `/ops/:id` (Detail read-only), `/login`, Fehlerzustände 401/403/404/503.
  Cookie-Auth same-origin, kein Token im LocalStorage.
- Tests: Vitest + Testing Library + MSW (Fixtures sessionGuest/sessionCrew/opDetail laut Plan §Mockups).
- Dockerfile (nginx, statische Assets) + Compose-Service `fleetplanner-web` — Prod-Proxy zeigt
  weiter auf SSR; Shadow-Pfad-Wiring (`/fleetplanner-next`) = Phase 4, NICHT hier.
- Gate: `pnpm --filter @rdoc-suite/fleetplanner-web build` + `test` grün; fleetplanner-Suite bleibt grün.
- **DONE 2026-06-11:** Package steht (package.json/tsconfig/vite.config/index.html, src/api
  client+types, App+Router, Pages Overview/OpDetail/Login, ErrorState 401/403/404/503,
  styles im RDOC-Theme). Tests 7/7 (MSW: Gast/Auth-Overview, DABEI-Badge, 503-Wartung,
  Op-Detail read-only, 404/401-States, OAuth-Link). Build grün (tsc+vite, 172 kB JS).
  Dockerfile (node22→nginx:1.27, BASE_PATH-Arg `/fleetplanner-next/`, Security-Header/CSP)
  + Compose-Service `fleetplanner-web` 127.0.0.1:3210 (kein Public-Routing — Phase 4).
  Contract-Typen im FE gespiegelt (kein Server-Import; gemeinsames Package = Phase-6-Kandidat).
  pnpm-lock um fleetplanner-web erweitert. Phase 4 (Shadow-Pfad via Caddy auf LXC 101 + E2E)
  + Phase 5 (Mutationen) offen.

## Queued / Planned Step - 2026-06-11: FR-P2 Umsetzung Phase 0–2 — API-Contracts + API-only Backend-Slice — Branch master

User-Freigabe für FR-P2 (`docs/FR-P2-microservice-api-split-opus-plan.md`). Inkrementell, kein Big-Bang.
Dieser Schritt = Phase 0–2 des Plans:
- **Phase 0:** Baseline grün (build+test), Route-Inventar SSR/API mit Zielstatus (`keep temporarily` /
  `api replacement` / `delete after FE`), als `docs/api/fleetplanner-route-inventory.md`.
- **Phase 1:** Contract-Modul `apps/fleetplanner/src/api/contracts/` (Zod): ApiError, Session,
  OperationSummary, OperationDetail, FleetUnit, Seat, ResourceLink, Guild. OpenAPI 3.1-Generierung
  (zod-to-openapi) + `GET /api/v1/openapi.json` + `docs/api/fleetplanner-v1.md`. Einheitliches
  Fehlerformat `{error:{code,message,requestId}}`.
- **Phase 2:** Read-only JSON-Routen `/api/v1/health`, `/api/v1/session`, `/api/v1/operations`,
  `/api/v1/operations/:id`, `/api/v1/guilds`, `/api/v1/ships/search` — Services wiederverwendet,
  KEINE Imports aus `web/*`; Presenter-Funktionen statt HTML-Datenformen. AuthZ object-level
  (public/guild/partner-Sichtbarkeit), 401/403 JSON ohne Leaks.
- Tests: app.inject für alle neuen Routen (anon/auth/forbidden/Fehlerformat/kein HTML), OpenAPI-
  Validierung, Presenter-Unit-Tests. SSR bleibt vollständig unangetastet (Parallelbetrieb).
- Security-Gate aus FR-P2 §API-Sicherheit gilt pro Endpoint. Voice/Bridge unberührt.
- Phase 3+ (FE-Workspace, Shadow-Mode, Mutationen, SSR-Ablösung) = separate Folgeschritte.
- **DONE 2026-06-11:** Phase 0: `docs/api/fleetplanner-route-inventory.md` + Baseline-Fix
  (verwaiste livekit/missionCommanders-Tests gelöscht, primaryUnits-Test an entferntes
  voiceChannel angepasst). Phase 1: `src/api/contracts/index.ts` (Zod v4 via `zod/v4`-Subpath,
  KEINE neue Dependency), `src/api/openapi.ts` (OpenAPI 3.1 aus `z.toJSONSchema`),
  `docs/api/fleetplanner-v1.md`. Phase 2: `src/routes/apiV1.ts` (health/openapi.json/session/
  operations/operations:id/guilds/ships-search; JSON-only, 401 statt Login-Redirect,
  object-level AuthZ wie SSR-Gates, plugin-scoped Error-Handler fail-closed ohne
  Prisma-/Stack-Leak), `src/api/presenters.ts` (keine web/*-Imports, keine Secrets),
  Registrierung in app.ts. Hinweis: `getOperation()` lädt guild nicht — Route holt
  Public-Guild-Felder separat. Tests: 24 neu (contracts/presenters/openapi-Hygiene mit
  Secret-Scan/inject inkl. fail-closed-500). Suite 282/282 grün, tsc 0 Fehler. NICHT committet.

## Queued / Planned Step - 2026-06-11: Operator-Backend-Konsole auf Op-Detail (Mission-Board) — Branch `feat/mission-board`

Umsetzung des Claude-Design-Handoffs `Operationsdetail.dc.html` (chat2 = Operator-Backend).
Player-Hälfte (board2 4-Spalten, Claim-Modal, Hangar-Share) ist bereits live; net-new = die
**in-page Operator-Konsole**. Nur fleetplanner-UI; Voice/LiveKit/Relay UNANGETASTET. `/ops/:id/manage`
bleibt unverändert.
- **Scope (User bestätigt):** in-page Operator-Ansicht in `web/missionBoard.ts`; **beide** Layouts
  (Befehlsstand + Triage) hinter Toggle; **voll-interaktiv** (Einteilen-Modus, inline Seat-Picker,
  Drag&Drop).
- **Frontend:** Spieler⇄Operator-Switch (ersetzt den `/manage`-Link, `?view=operator`), `operatorConsole()`
  Builder (KPI-Strip, Layout-Toggle `?lay=a|b`, Fill-Ring, Kategorie-Bars, Flex/Bedarfe/Fragen-Panels,
  4-Spalten FLOTTEN-BOARD geteilt zwischen Layouts, Operator-Seat-Row mit Picker/✕, AKTIVITÄT aus
  auditLogs, HANGAR-FREIGABEN operator-only). Client-JS (vanilla, CSRF) für place-mode/picker/dnd/answer.
  i18n `mb.*` de+en.
- **Backend (einzige neue Server-Routen):** `POST /api/ops/:id/questions/:qid/answer` (OpQuestion.answer/
  answeredBy/answeredAt + auditLog) und `POST /api/seats/:seatId/unassign` (Seat freigeben + auditLog),
  beide operator-gated via `effectiveOpRole`. Kein Schema-Change/keine Migration (Modelle existieren).
  Bestehende Endpoints `/api/seats/:id/assign` + `/api/ops/:id/seats/assign` für Besetzen wiederverwendet.
- **Daten:** `OpFull`-Loader liefert bereits questions/auditLogs/crewRequests/hangarShares — keine Loader-Änderung.
- Gate: `tsc --noEmit` + vitest (neue Tests answer/unassign + Auth-Gate). User committet/deployed selbst.
- **DONE 2026-06-11:** Umgesetzt in `web/missionBoard.ts` (operatorConsole + view/lay-Toggles + opScript),
  `routes/api.ts` (nur `POST /api/seats/:seatId/unassign` neu; Frage-Antwort nutzt bestehende
  `web.ts /ops/:id/questions/:qid/answer`), `routes/web.ts` (`?view`/`?lay` durchgereicht), `opReturnUrl`
  trägt jetzt `view`/`lay` mit. i18n `mb.op*` + `mb.multiSeat` (de/en). Test: `app.inject.test.ts` prüft
  unassign-Route registriert + auth-gated (8/8 grün). `tsc --noEmit`: **0 Fehler in geänderten Dateien**;
  übrige tsc-Fehler (discordDiagnostics/primaryUnits/relayBots) sind PRE-EXISTING aus dem laufenden
  Voice-Removal (Schema geändert, Services gelöscht) → vor Build `prisma generate` nötig, nicht Teil dieser
  Änderung. Restpunkt: Frage-Antwort redirectet (bestehende Route) auf `/manage?tab=admin`
  statt zurück in die In-Page-Operator-Ansicht — funktional, kleiner UX-Sprung.
- **COMMIT + DEPLOY 2026-06-11:** Commit `9135ee1` (Operator-Konsole + Voice-Removal gebündelt, da
  api.ts/web.ts geteilt) → master gepusht (gh-https). Prod-Build schlug zuerst fehl: die mitgelieferte
  Voice-Removal war UNVOLLSTÄNDIG — `relayBots.ts`/`discordDiagnostics.ts`/`primaryUnits.ts`
  referenzierten gedroppte Felder (globalVoiceRoom/fleetVoiceChannel/guildVoiceBot/voiceChannel),
  `tsc` brach ab → altes Image blieb laufen, Migration NICHT angewandt (Prod unbeschädigt). Diese
  tsc-Fehler waren also REAL (nicht stale client). Fix-Commit `04f6f9f`: relayBots.ts gelöscht (kein
  Code-Import), VoiceBot-Diagnostics + FleetUnit.voiceChannel-Select entfernt. tsc 0 Fehler, inject 8/8.
  Rebuild grün → Container recreated, Entrypoint `prisma migrate deploy` hat `20260611020000_remove_fleet_voice`
  (DROP voice tables/columns CASCADE) angewandt, Server listening :3200, `https://suite.raumdock.org/fleetplanner` → 200.
  **Prod jetzt auf `04f6f9f`.** Deploy-Pfad: ve.raumdock.org → pct exec 103 → /opt/RDOC-Suite, docker-compose.prod.yml.

## Queued / Planned Step - 2026-06-11: API-Security-Ergaenzung Microservice-Split

Ergaenzung zu `docs/FR-P2-microservice-api-split-opus-plan.md`: explizites API-Security-Kapitel
fuer AuthN/AuthZ, CSRF/CORS, Rate-Limits, Input-Validation, sichere Fehler, OpenAPI ohne Secrets,
Audit-Logging, Security-Headers, Prod-E2E-Sicherheitschecks. Reine Doku, kein Code.

## Queued / Planned Step - 2026-06-11: Opus-Plan Microservice API/Frontend-Split

User-Wunsch: RDOC-Suite/Fleetplanner als Microservice-Architektur planen. GUI vom Backend trennen:
Backend nur API, Frontend konsumiert nur API, API sauber dokumentiert. Neue Planungs-Doc
`docs/FR-P2-microservice-api-split-opus-plan.md` mit Claude-Code-Opus-Implementierungsplan,
Testcases, Mocking-Strategie und Production-E2E-Runbook. Reine Doku, kein Code.

## Queued / Planned Step - 2026-06-11: Dead-Code-Cleanup Fleetplanner (Batch 1) — Branch master

Defensiver Dead-Code-Pass (ts-prune + grep-Verifikation). Batch 1, hohe Sicherheit, kein Voice:
- **auth/discord.ts gelöscht** — toter Legacy-OAuth-Duplikat (echter Flow lebt in `auth/providers.ts`;
  Modul nirgends importiert, nur URL-Pfade `/auth/discord/...` matchen).
- Ungenutzte Exports entfernt: `units.getUnitWithDetails`, `i18n.resolveLocale`,
  `hangarShare.getHangarShare` (je 0 Non-Test-Refs, keine Tests).
Gate: tsc + 260 Tests. Weitere Kandidaten (cqb.assignToSquad, slotKind-Helpers, scwiki/resourceLinks/
coverService/operationTemplates/eventInterest/seats-Exports, pages.opPublicPreviewPage) als Folge-Batch
gelistet — manuell bestätigen.

## Queued / Planned Step - 2026-06-11: board2 (4-Spalten) als Default + merge→master — Branch `feat/mission-board`

User: 4-Spalten = Default. `User.opDetailStyle` Schema-Default classic→board2; Migration
`20260611010000_op_detail_default_board2` (ALTER DEFAULT + UPDATE classic→board2 für Bestands-Defaults);
Route-Fallback (auch Gäste) → board2. Klassik/board1 weiter wählbar (Profil/Inline-Switcher).
Danach feat/mission-board → master + Deploy (Migration beim Start).

## Queued / Planned Step - 2026-06-11: Umsetzung FR-P3 Mission Resource Links + FR-P4 Template Marketplace — Branch `feat/mission-board`

Implementierung der beiden Konzept-Docs ([FR-P3-mission-resource-links.md](FR-P3-mission-resource-links.md),
[FR-P4-template-marketplace.md](FR-P4-template-marketplace.md)). Nur fleetplanner; Voice/LiveKit/Relay UNANGETASTET.
- **FR-P3:** neues `OperationResourceLink` (op-scoped, n Links, sortOrder, kind aus URL abgeleitet) +
  additive Postgres-Migration. `services/resourceLinks.ts` (add/remove/reorder/list, Zod url() http/https,
  kind-Ableitung youtube/rsi_hub/gdoc/image/link). `getOperation` include `resourceLinks`. API-Routen
  add/remove/reorder (operator-gated). Manage-UI-Sektion + Op-Detail-Karte „Briefing/Tutorials". i18n de+en.
- **FR-P4:** `services/opBlueprint.ts` — `serializeOp` (scrubt IDs/Teilnehmer/Zeit/Discord/Voice, behält
  Settings+Komposition+ResourceLinks) + `instantiateBlueprint` (neue Draft-Op im Ziel-Guild). Neues
  `OperationTemplate` (ownerGuildId, visibility guild|partners|public, blueprintJson, usageCount,
  published) + Migration. `services/operationTemplates.ts` (publish/list-scoped/apply, partner-Sichtbarkeit
  via getActivePartnerGuildIds). Routen: publish, marketplace-Browser-Seite, apply-in-create-flow. i18n de+en.
  ⚠️ Namenskollision „template": Recurrence-`templateJson` (flach) bleibt; Blueprint ist das reichere Format.
- Build/Deploy: fleetplanner (tsc + Prisma-Migration beim Start). Tests: resourceLinks + opBlueprint (8 grün).
  Architektur-Vorbehalt Frontend-Split notiert — Umsetzung hier SSR-konform (render.ts/pages.ts).
- **DONE 2026-06-11:** `prisma generate` + `tsc --noEmit` exit 0, `vitest` 8/8 grün. Migration
  `20260611000000_resource_links_template_marketplace`. Routen in api.ts (resource-links + publish-template)
  und web.ts (/templates browse/apply/delete). UI: Admin-Tab (Links + Publish), Player-Karten (join + beide
  Mission-Board-Stile), Marktplatz-Seite + Nav-Link „Marktplatz" + Wizard-„Templates durchsuchen". NICHT committet
  (User committet/deployed selbst).

## Queued / Planned Step - 2026-06-11: FR-Doc Frontend/Backend-Split — Branch `feat/mission-board`

User-Wunsch: Konzept festhalten, was Trennung Frontend/Backend (API-first + dedizierter FE-Container)
kosten würde. Neue Planungs-Doc `docs/FR-P3-frontend-split.md` (FR-Marker, Prio 3, Dependency-Block,
Kostentabelle, 3 Migrationsstrategien, Empfehlung Strangler ab Op-Detail). Reine Doku, kein Code.

## Queued / Planned Step - 2026-06-11: Konzept-Docs — Mission Resource Links + Template Marketplace (docs only)

Reine Design-Docs, KEIN Code. Zwei neue FR aus Operator-Wunsch (Tutorial-Links an komplexen Missionen
+ Template-Marktplatz):
- `docs/FR-P3-mission-resource-links.md` — Operator hängt kuratierte Links (YouTube/RSI-Hub/GDoc) an eine
  Op; neues `OperationResourceLink`-Modell; leicht; Datenfundament fürs Marktplatz-Feature.
- `docs/FR-P4-template-marketplace.md` — Event als teilbares Template anbieten + Marktplatz-Suche beim
  Anlegen; neues `OperationTemplate`-Modell; wiederverwendet `OperationRecurrence.templateJson`-Serializer
  (Namenskollision „template" notiert); guild→partners→public Sichtbarkeit; groß/phasig.
- ROADMAP.md: beide Zeilen eingetragen (P3 / P4).
Implementierung erst auf explizite Anweisung, dann eigener mergelog-first Eintrag.

## Queued / Planned Step - 2026-06-10: Mission-Board echtes Design-Port (claude.ai/design Bundle) — Branch `feat/mission-board`

User lieferte Design-Bundle (claude.ai/design, `Operationsdetail.dc.html`). Erster additiver Versuch
sah „nicht mal ähnlich" aus → jetzt echter Port des Designs.
- Neues `web/missionBoard.ts` (`opMissionBoardPage`): rendert das Design 1:1 (SVG-Icon-Sprite,
  Hero-Karte, Mission-Objective + Anmeldungen-Karte mit Progress, Spieler/Operator-Segment-Toggle,
  „Mitmachen"-3-Karten, Tag-Legende, Kategorie-Sektionen Schiffe&Crew/Jäger-Staffel/Bodentruppen mit
  einklappbaren Unit-Karten + Slot-Reihen FEST/TYP/ROLLE OFFEN/FREI + Mehrsitzer-Subblock,
  „Platz übernehmen"-Modal mit Hangar-Pick/Katalog/Notiz/Hangar-Freigabe-Toggle). Inline-Styles wie im
  Design. Datengetrieben aus echtem Op (accepted ships + offene ship-Requirements + fighter_squad +
  cqb squads), verdrahtet an claim/units/cqb-join/crew-requests/hangar-share.
- Route GET /ops/:id zeigt opMissionBoardPage (alte opJoinPage bleibt bis verifiziert).
- Optik-Umschalter (User-Wunsch): neues `User.opDetailStyle` (classic|board1|board2, default classic)
  + Migration; Profil-Selector (wie Sprachauswahl) + POST /profile/opstyle; GET /ops/:id wählt
  Renderer (classic=opJoinPage, board1/board2=opMissionBoardPage). board2 fällt auf board1 zurück bis
  Design-2-Bundle vorliegt (Link war 404/abgelaufen).
Nur fleetplanner, Voice unangetastet. Build: tsc + Preview-Harness-Verify.

## Queued / Planned Step - 2026-06-10: Op-Detail „Mission Board" Redesign + Hangar-Freigabe — Branch `feat/mission-board`

UI/UX-Overhaul der Op-Detailseite (Spieler-Ansicht) zum taktischen Mission Board + neues Feature
Hangar-Freigabe an Operatoren. Ein PR (inkl. Schema+Migration). Plan:
`~/.claude/plans/fluffy-napping-fairy.md` (vom User genehmigt). Nur fleetplanner. Voice/LiveKit/Relay
UNANGETASTET.
- Schema: neues `OperationHangarShare` (operationId,userId,allowOperatorHangarView,note,ts; @@unique
  [operationId,userId]) + additive Migration.
- `services/slotKind.ts`: reine Slot-Typ-Logik FEST/TYP/ROLLE OFFEN/FREI + needType→Kategorie-Bucket
  (ships/fighter/ground) — treibt Rendering + Tests.
- `services/hangarShare.ts`: set/get/listSharedHangars/canViewHangars (UserShip-basiert, nur
  Operator/Leader). `getOperation` um `hangarShares` erweitert.
- `opJoinPage`: Pill-Toggle (Spieler/Operator → 2 bestehende Routen), „Mitmachen"-3-Karten,
  Kategorie-Trenner, Unit-/Slot-Karten mit Tags, „Platz übernehmen"-`<dialog>`-Modal (nutzt vorhandene
  claim/units/crew-requests/cqb-join + Hangar aus `ownedShips`; Toggle „Operator darf Hangar sehen").
- `opDetailPageV2` Teilnehmer-Tab: Sektion „Hangar-Freigaben" (nur berechtigte Operatoren).
- Route `POST /api/ops/:id/hangar-share`. i18n de+en, CSS in render.ts. Tests: slotKind + hangarShare
  (+ route injection). Build/Deploy: fleetplanner (tsc, Migration beim Start). Restpunkt: operator-
  definierbare Kategorien als Folge-FR (hier needType-Buckets).

## Queued / Planned Step - 2026-06-10: Schiffsbedarf direkt im Übersicht-Board umbenennen — Branch `feat/rename-need-board`

User will Schiffsbedarfe direkt auf dem Flottenbedarf-Board (Manage → Übersicht-Tab, `reqGroupTable`)
umbenennen — nicht nur im Fleet-Tab-Editor. Nutzt die bereits vorhandene `renameShipNeed` + Route
`POST /needs/:reqId/rename`.
- `web/pages.ts`: `CompRow` + `compRows` bekommen `id`. In `reqGroupTable` pro Schiffs-Zeile
  (`needType==="ship"`, nur `canManage`) ein inline ✎-`<details>` mit Rename-Form (Name-Input + Save),
  `returnFields("overview")` → bleibt im Übersicht-Tab (AJAX-Swap re-aktiviert currentTab).
- `render.ts`: kleine globale CSS für `.need-rename-d`/`-form` (Summary ohne Marker).
Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner (tsc).

## Queued / Planned Step - 2026-06-10: Bugfix — Operator kann Spieler keinen Fighter-Wings zuweisen — Branch `fix/assign-fighters`

Bug (User): im Manage-Backend lassen sich Fightern keine Spieler zuweisen. Ursache: Operator-Pfade
nur für `kind="squad"` (CQB), Fighter-Wings (`kind="fighter_squad"`) ausgeschlossen — obwohl Spieler
sich auf der Join-Seite selbst eintragen können (`joinSquad` erlaubt beide).
- `services/cqb.ts`: `placeInSquad` + `reassignSignup` akzeptieren jetzt `kind in [squad,
  fighter_squad]` (Operator-Place + Member-Reassign in Fighter-Wings). CQB-only bleiben rename/
  size/carrier/unbundle (Fighter werden über den Fighter-Need-Count verwaltet).
- `web/pages.ts` Manage: neue `personnelTeams = squad + fighter_squad`. CQB-Personal-Panel rendert
  jetzt auch Fighter-Wing-Karten (Mitglieder + „Assign"-Picker + Reassign + Sekundärsitz); CQB-only
  Controls (Rename/Size/Carrier/Dissolve) pro Karte auf `!isFighter` gegated. Reassign-Dropdown +
  „Need Assignment → Place in team" (`placeSquads`) listen beide. Panel-Titel → „CQB & Fighter
  Personnel" (de „CQB- & Jäger-Personal"). Kind-Tag pro Karte (Fighter/CQB).
Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner (tsc).

## Queued / Planned Step - 2026-06-10: Schiffs-Fleetneeds benennbar machen — Branch `feat/name-fleetneed`

User: im Flottenbedarf-Board kann man Schiffsbedarfe nicht benennen (zeigt nur Typ-Label „Capital"/
„Any ship"). CQB-/Fighter-Teams sind benennbar, Schiffe nicht. Fix: Operator kann jedem Schiffsbedarf
einen eigenen Namen geben (gespeichert in `CompositionRequirement.label`; Boards rendern bereits
`r.label`).
- `services/needs.ts`: `addShipNeeds(…, name?)` setzt `label = name || shipTypeLabel(slug)`;
  neue `renameShipNeed(op, reqId, name)` (leer = Reset auf Typ-Label).
- `routes/api.ts`: `/needs/ships` liest `name`; neue Route `POST /needs/:reqId/rename`.
- `web/pages.ts` Fleet-Tab Need-Editor: „Name (optional)"-Feld im Add-Form; Schiffsbedarf-Liste aus
  dem Add-Form herausgelöst → pro Bedarf eine kleine Rename-Form (Typ-Sub-Tag + Name-Input + ✎ +
  ×-Delete). Board (Join + Manage) zeigt den Namen automatisch über `r.label`.
- i18n `need.namePlaceholder/rename/renameTitle` (de+en).
Nur fleetplanner, kein Schema (label existiert). Build/Deploy: fleetplanner (tsc).

## Queued / Planned Step - 2026-06-10: Roster-Layout-Toggle (Horizontal ↔ Spalten) auf Join-Seite — Branch `feat/op-ics`

User (mit ASCII-Vorschau bestätigt): Toggle im Spieler-Anmeldung-Screen. Ansicht 1 = aktuell
(horizontal, `.roster-seats` Grid auto-fill). Ansicht 2 = **vertikale Spalten** (Sitze füllen
oben→unten in mehreren Spalten). **Nur diese Seite** (kein localStorage, Standard = horizontal).
- `opJoinPage`: Toggle-Bar oben in `.join-main` (zwei Buttons), kleines Inline-JS toggelt
  `document.body.classList` `roster-cols`. CSS: `.roster-cols .roster-seats { columns: 220px }` +
  `break-inside: avoid` → CSS-Multicolumn füllt vertikal. Wirkt auf alle `.roster-seats` (Schiffe +
  Fighter/CQB-Teams) konsistent. i18n `join.viewLabel/viewHorizontal/viewColumns` (de+en).
Nur fleetplanner, kein Backend/Schema. Build/Deploy: fleetplanner (tsc).

## Queued / Planned Step - 2026-06-10: Kalendertermin-Download (.ics) nach Anmeldung — Branch `feat/op-ics`

User: nach der Anmeldung soll man den Kalendertermin herunterladen können. Nur fleetplanner.
- `lib/calendar.ts`: `buildOpIcs(op, url)` baut ein VCALENDAR/VEVENT (UID `op-<id>@…`, DTSTART aus
  `scheduledAt` UTC, DTEND +2h Default da Op kein Endfeld hat, SUMMARY/LOCATION/DESCRIPTION/URL),
  CRLF + Text-Escaping (`\ , ; \n`).
- Route `GET /ops/:id/calendar.ics`: gleiches Visibility-Gate wie die Join-Seite (public offen,
  sonst ctx + `effectiveOpRole`); liefert `text/calendar` als Attachment `op-<id>.ics`.
- `opJoinPage`: „📅 In Kalender eintragen"-Download-Button im `signupSummaryBanner` (sichtbar wenn
  angemeldet) — i18n `join.addToCalendar` (de+en).
Nur fleetplanner. Build/Deploy: fleetplanner (tsc).

## Queued / Planned Step - 2026-06-10: Wartungsmodus + Caveman-Screen (Fleetplanner) — Branch `i18n`

User: Maintenance-Switch + Screen für Updates/Änderungen, Caveman-Flavor ("Ugg Maintenance. Caveman
paint walls. You must wait, go hunt, bring food!"). Entscheidung: **Fleetplanner-Web** + **Superadmin-
Toggle im Admin-Panel** (+ Env-Override). Auf `i18n`-Branch, weil der Screen die neue `t()`-i18n nutzt
(zweisprachig de/en).
- **Persistenz**: `AppSetting`-KV (`getSetting`/`setSetting`, Key `maintenance.enabled`). In-Memory-
  Cache (`services/maintenance.ts`), bei Boot geladen, beim Toggle sofort aktualisiert → kein DB-Hit
  pro Request. Env-Override `MAINTENANCE_MODE=1` erzwingt an (für harte Fälle/Deploys).
- **Gate**: globaler `onRequest`-Hook in `app.ts` (nach dem Locale-Hook). Wenn an → Allowlist
  (`/health`, `/metrics`, `/auth/*`, `/discord/interactions`) und **Superadmin-Bypass** (loadSession)
  dürfen durch; alle anderen bekommen 503 + Caveman-Maintenance-HTML in ihrer Locale.
- **Screen**: `maintenancePage()` in `render.ts` (eigenständiges Dokup, Caveman-Copy via `maint.*`-Keys,
  de+en).
- **Toggle**: Sektion im `adminPage` (Status + An/Aus-Form) → POST `/admin/maintenance` (superadmin,
  CSRF). `GET /admin` reicht `maintenanceOn` durch.
Nur fleetplanner. Build/Deploy: fleetplanner (prisma generate nicht nötig — AppSetting existiert; tsc).

## In Progress - 2026-06-10: i18n — Fleetplanner web KOMPLETT (de+en), Companion+MissionCover offen — Branch `i18n`

Fortschritt zum „i18n VOLLSTÄNDIG"-Step unten. **Fleetplanner-Web ist durch**: `web/pages.ts`
(~9900 Zeilen) + `web/coverPage.ts` komplett auf `t()` extrahiert, `en` (Basis) + `de` voll gefüllt
(~700 Keys über die Namespaces nav/common/op/board/need/admin/mg/tab/wiz/join/ships/feedback/badm/
login/account/err/loginReq/sct/misc/wu/guilds/gs/diag/ptn/cover). `fr`/`es`/`en-US` bleiben Stub
(fallen auf `en`). Eigennames/SC-Terms (Schiffsnamen, „Command Net", „Global Radio Net", admiral/
vice_admiral) NICHT übersetzt.
- **Bewusst in Ausgangssprache gelassen** (Referenz/Recht): `howToPage` (langer EN-Guide),
  `impressumPage`/`datenschutzPage` (DE-Recht). `whatIsPage` ist bereits über eigenen `lang`-Toggle
  zweisprachig.
- **Locale-Plumbing-Falle dokumentiert**: in `pages.ts` schatten viele `.map((t) => …)`-Loops die
  importierte `t()`-Funktion → in solchen Maps NICHT `t()` aufrufen (Loop-Var umbenennen). Mehrere
  Maps wurden auf `tm`/`ot`/`tok`/`sq` umbenannt.
- **OFFEN**: Companion (React/Tauri, ~3600 Zeilen — braucht Locale-Fetch via `/suite/capabilities`
  o.ä. + leichten `t()`-Hook + Komponenten-Strings) und MissionCover-Engine (en/de, Locale aus
  Render-Payload). Danach Branch fertig.
- **Verify vor Deploy**: lokaler tsc nicht möglich (Docker/Server baut) → User sollte einen
  fleetplanner-Build server-seitig laufen lassen, um die Massen-Extraktion zu typchecken.
Build/Deploy: fleetplanner (prisma generate + migrate deploy + tsc).

## Queued / Planned Step - 2026-06-09: i18n Phase 1 + Phase-2-Infra (FR-P3-language-switch) — Branch `i18n`

Start der Sprachumschaltung gemäß [FR-P3-language-switch.md](FR-P3-language-switch.md), Build-Order
Schritt 1 + Schritt-2-Infrastruktur. **Nur Fleetplanner.** Companion (Schritt 3) + MissionCover
(Schritt 4) + Long-Tail-String-Extraktion + optionales `packages/i18n` (Schritt 5) = spätere Sessions.

- **Schema**: `User.locale String @default("de")` (Postgres). Migration `20260609210000_user_locale`
  (additiv, `ALTER TABLE … ADD COLUMN … DEFAULT 'de'`). Prod: `migrate deploy` beim Start.
- **i18n-Modul** `src/i18n/`: `Locale` (`de|en|en-US|fr|es`), `localeSchema` (Zod-Enum),
  `resolveLocale(user, acceptLanguage)` (user.locale → Accept-Language → `de`), `t(key, vars?)`
  mit `{var}`-Interpolation. `en` ist Key-Basis; `en-US` ist dünner Override über `en`; `de` voll
  übersetzt; `fr`/`es` starten als Stubs (fallen pro Key auf `en` zurück). **Dicts als TS-Module**
  (`dicts/<locale>.ts`), NICHT JSON wie im Doc skizziert — vermeidet NodeNext-Import-Attribute-
  Risiko; Schritt 5 kann für Cross-App-Sharing auf JSON wechseln.
- **Locale ohne Signatur-Churn**: `AsyncLocalStorage` request-scoped. Globaler `onRequest`-Hook in
  `app.ts` setzt Baseline aus `Accept-Language` via `enterWith`; `loadSession` hebt den Store auf
  `user.locale` an sobald der User geladen ist. `t()` liest die aktive Locale aus dem ALS-Store →
  kein Durchreichen durch die 39 `layout()`-Call-Sites + tausende verschachtelte Render-Helper.
- **Proof-Surface**: `render.ts layout()` (Nav, Footer, Beta-Banner, `<html lang>`) + Profil-
  Sprach-`<select>` übersetzt. POST `/profile/locale` (Zod-validiert) schreibt `User.locale`.
Nur fleetplanner. Build/Deploy: fleetplanner (prisma generate + migrate deploy + tsc).

## Queued / Planned Step - 2026-06-10: i18n VOLLSTÄNDIG — alle 3 Apps, de+en komplett (Branch `i18n`)

User-Entscheidung 2026-06-10: i18n-Branch fertigstellen, KEINE „spätere Phasen". Scope = **alle 3
Apps**. Sprachtiefe: **de + en voll**, `fr`/`es`/`en-US` bleiben Stubs (fallen auf `en` zurück) bis
Native-Speaker-Review.
- **Fleetplanner Web**: komplette String-Extraktion aus `web/pages.ts` (~9899 Zeilen) + `web/coverPage.ts`
  → `t(key, vars?)`-Keys, en (Basis) + de (voll) gefüllt. Eigennames/SC-Terms (Schiffsnamen,
  „Command Net", „Global Radio Net", „Impressum", „RDOC") NICHT übersetzt (Glossar §2 des FR-Docs).
- **Companion** (Tauri/React): leichtes i18n (kleiner `t()`-Hook oder react-i18next) + en/de-Dict;
  Locale aus `/api/companion/*`/`/suite/capabilities` beim Login, im Settings-Store gecacht, Re-Fetch
  bei Reconnect. Kein eigener Sprachschalter (eine Quelle = Profil).
- **MissionCover** (Engine, React): i18n auf en/de; Service injiziert Op-Creator-Locale in die
  Render-Payload (FR-Doc Entscheidung 1).
Build/Deploy: fleetplanner (tsc) + companion (lokaler Windows-Tauri-Build) + mission-cover (Docker
engine-stage). Kein Schema-Change zusätzlich (User.locale existiert bereits).

## Queued / Planned Step - 2026-06-09: Slot-Filter nach Kategorie + Fleet-Needs-Zeilen-Tints

- Diagnose „Ironclad nicht zu Transport to Zone": Need ist 1/1 voll (andere Ironclad slottet) → kein
  offener Slot. Bug nebenbei: `slotAcceptForm` bot CQB-„Fireteams" für ein Schiff an. Fix: openSlots
  zusätzlich nach `matchesCategory(unit)` filtern → Schiff sieht nur Schiff/any-Slots.
- Zeilen-Tints im Fleet-Needs-Board: `rowTone(filled,open)` (voll=green, teils=gold, leer=red) →
  Klasse `comp-row-{green|gold|red}` an reqGroupTable- + teamAxisTable-Rows; CSS leichter bg + linker
  Akzent-Border. Nur fleetplanner.

## Queued / Planned Step - 2026-06-09: Operator-Hilfe — „?"-Tooltips pro Control (Dummies)

`helpIcon(text)`-Helper (CSS-only Popover, `.help`/`.help-pop` in render.ts) + an die Operator-Manage-
Controls gesetzt: Fleet-Needs-Editor (Ships/Fighter/CQB + Panel), CQB Personnel, Formations, Fleet Units,
Need Assignment (beide), Participants, Team-Controls-Cluster (Rename/Size/Assign/Carrier/Dissolve/
Reassign/Secondary). Erklärt in einfacher Sprache was/warum. Nur fleetplanner.

## Queued / Planned Step - 2026-06-09: Fleet-Needs-Board — voll erfüllt = „✓ Requirement fulfilled"

`reqGroupTable`: bei `r.open===0 && fulfilled>0 && mismatches===0` statt der grünen Chip-Quadrate ein
grünes Tag „✓ Requirement fulfilled". Sonst weiter die Chips. Nur fleetplanner.

## Queued / Planned Step - 2026-06-09: Wizard letzter Step „Mission in Discord-Channel teilen"

- `discord.ts`: `fetchGuildTextChannels(guildId)` (type 0/5). 
- `web.ts`: Wizard-Render lädt Text-Channels + reicht `guildTextChannels`; Create-Handler postet nach
  Op-Anlage bei gesetztem `shareChannelId` eine Ankündigung (Titel + Discord-Timestamp `<t:..:F>` +
  Location + Link) via `sendDiscordChannelMessage` (best-effort, catch).
- `pages.ts opWizardPage`: neuer Step „Share" (data-step 5, Channel-Select, optional „— don't share —");
  steps-Array + `renderReview()` jetzt in jedem `show()` (Review-Step ist nicht mehr last).
Nur fleetplanner, kein Schema. Bot muss im Guild + Send-Rechte im Channel haben.

## Queued / Planned Step - 2026-06-09: Add-Vehicle auch bei angebotenen (pending) eigenen Schiffen

Join-Seite: „Your offered ships"-Sektion (pending eigene Schiffe) hatte kein `addVehicleForm` — nur
accepted hatten es. Jetzt `${u.unitType==="ship" ? addVehicleForm(u.id) : ""}` auch bei pending →
Spieler kann beim Anbieten direkt ein Ground-Vehicle ins eigene Schiff packen (vehicle erbt pending).
Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Fleet-Units-Liste höhenbegrenzt (scroll)

Bei vielen Units schob die lange Fleet-Units-Liste die rechten/folgenden Boxen weit nach unten.
`opv2-stack` der Unit-Liste: `max-height:70vh; overflow-y:auto` → lange Liste scrollt in sich, Boxen
bleiben oben. Nur fleetplanner CSS.

## Queued / Planned Step - 2026-06-09: CQB-Team Assign als collapsed Button (wie Sitz)

Team-Assign vom offenen Select auf `<details><summary class="btn">Assign</summary>…select+Add</details>`
umgestellt — identisch zum Sitz-Assign, kein dauer-offenes Dropdown mehr. Nur fleetplanner.

## Queued / Planned Step - 2026-06-09: CQB-Team „Assign"-Picker (wie Sitz-Assign)

CQB-Teams kriegen denselben Operator-„Assign" wie Schiffssitze: Select aus `opts.assignableUsers`
(alle zuweisbaren User), onchange → `POST /cqb/place` (placeInSquad, Operator-Override, async). Damit
kann der Operator beliebige Spieler direkt einem (auch leeren) Team hinzufügen. Nur fleetplanner.

## Queued / Planned Step - 2026-06-09: Participants-Liste — pro Member eine Zeile (Tags gruppiert)

`opDetailPageV2` Participants: war eine Zeile pro Zuweisung (Doppel-Namen bei Multi-Position). Jetzt
nach `userId` gruppiert → eine Zeile pro Member, alle grünen/golden Positions-Tags nebeneinander
(`participantMap` → `participants`). Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: „Let operator place me"-Crew zuweisbar machen

Crew-Requests (place me) konnten nicht in Teams/Sitze platziert werden (nur Remove). Jetzt:
- `cqb.placeInSquad(op,user,group)`: upsert CqbSignup(accepted) + löscht crewRequest (Operator-Override,
  keine Kapazitätssperre). Route `POST /cqb/place`.
- `/seats/assign`: nach assignSeat löscht es den crewRequest des Users (platziert).
- `pages.ts` Need-Assignment-Panel: pro Request zwei async-Selects „Place in team…" (CQB-Teams) +
  „Place in seat…" (offene Sitze) neben Remove.
Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Join-Roster — gruppierte gelabelte Verschachtelung + größere Labels

`opJoinPage` Accepted-Units-Roster: carried Units nicht mehr flach, sondern gruppiert mit Sub-Headern
„Attached Vehicles" / „Attached Fighters" / „Attached Ships" (Gruppierung via shipClass:
vehicle/fighter/ship). Embarked-CQB-Sektion umbenannt zu „Fireteams" + größeres, fettes goldenes Label
(`.roster-embarked-h` .68→.85rem). Fahrzeuge zeigen ihre eigenen „Fireteams" (embeddedTeamsFor(v.id))
verschachtelt. Neue `.roster-nest`/`.roster-nest-h` (cyan). Macht klar sichtbar, dass MDC + Fireteams der
Ironclad zugeordnet sind. Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Vehicle-Klasse erzwingt vehicle-Unit + Join-Nesting + MDC-Daten-Fix

- `units.ts registerUnit`: Ship früh laden; wenn Katalog-`size="vehicle"` → Unit IMMER `unitType=vehicle`
  (egal welches Formular). Vehicle-Carrier jetzt OPTIONAL (orphan erlaubt). MDC (size=vehicle) wird so
  nie mehr ein Ship-Unit.
- `pages.ts opJoinPage`: Nesting wie Manage — Top-Level versteckt carried Units (`!carrierUnitId`),
  Nested zeigt jede Unit mit `carrierUnitId===ship` (Tag nach Typ). → Player sieht MDC unter Perseus.
- Daten-Fix (prod, einmalig): `UPDATE FleetUnit SET unitType='vehicle' WHERE unitType='ship' AND shipId
  ∈ Ships(size='vehicle')` — korrigiert den bereits falsch als Ship angelegten MDC.
- Fighter (= ships) sind via „Attach existing unit" ohnehin schon zuordbar (non-squad).
Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Carrier verallgemeinert — jedes Nicht-Squad-Unit in ein Schiff

Problem: MDC war als `unitType="ship"` registriert → fehlte in der „Attach existing vehicle"-Liste
(nur Fahrzeuge). Lösung: Carrier (carrierUnitId) gilt jetzt für **ship + vehicle** (nicht squad).
- Route `/units/:unitId/carrier`: `unitType in (vehicle, ship)`; Selbst-Carry geblockt.
- `pages.ts`: Top-Level-unitRows versteckt jede Unit mit `carrierUnitId` (carried → genested);
  Nested-Render zeigt jede Unit mit `carrierUnitId===ship` (Tag nach Typ Ship/Vehicle); Attach-Select
  listet alle Nicht-Squad-Units außer sich selbst/schon-hier (Label „… (ship/vehicle[, move here])").
  Damit kann die Perseus den MDC (ship-typed) aufnehmen.
Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Action-Buttons-Align + „Attach existing vehicle" am Schiff

- Layout: `mt-1` von Edit-Unit-/Seat-Setup-`<details>` entfernt → keine vertikale Versatz in der
  Action-Flex-Row (sah „seltsam" aus).
- Schiff-Card: neuer „Attach existing vehicle…"-Select (alle Op-Fahrzeuge, die nicht schon auf diesem
  Schiff sind; „(move here)" wenn woanders zugewiesen). onchange setzt action auf
  `/units/<vehicleId>/carrier` + hidden carrierUnitId=Schiff, async. Damit kann Perseus ein bereits in
  der Mission vorhandenes Fahrzeug bekommen (vorher nur „Add" = neu aus Katalog).
Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Async-Submits + Vehicle-Carrier-Zuordnung + UI-Politur

- **Async (kein Full-Reload)**: generisches `form[data-async]`-Script (fetch urlencoded, preventDefault,
  ✓/✕-Flash, DOMContentLoaded). Angewandt auf Squad-Rename, Size, Team-Reassign, Secondary-Seat,
  CQB-Carrier, Vehicle-Carrier. Selects: `onchange="this.form.requestSubmit()"` (feuert submit-Event).
  Hinweis: verschiebende Aktionen aktualisieren die Liste erst beim nächsten Reload (bewusst, „Reload
  begrenzen").
- **Vehicle-Carrier**: Route `POST /units/:unitId/carrier` (operator, leer=detach). Nested-Vehicle
  bekommt Carrier-Select (move/detach); neue „Unassigned vehicles"-Sektion in Fleet Units zum Zuordnen
  (fixt „MDC keinem Schiff zuordbar").
- **Politur**: CQB-Member-Name display-clip 30 Zeichen + ellipsis + title; Secondary-Label „+ Secondary
  seat…"; per-Team Size = Dropdown 2–8; Gast-Sitz „open" → „Sign in" (konsistent mit Teams);
  Unit-Card-Action-Buttons (Add vehicle/Edit/Seat Setup) nebeneinander (flex).
Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Lesbarkeit — `--dim` solide statt Alpha

Graue Schrift auf (blauem/getöntem) Grund schlecht lesbar. `render.ts` `--dim`
`rgba(200,220,232,0.45)` → solid `#9fb1c2` (Alpha blendet über getönten Flächen schlechter; solide
Farbe = konstanter Kontrast, ~AA). Wirkt global über `.text-dim` + alle `var(--dim)`. `.opv2-cta.closed`
`var(--text-dim,#7a8a96)` → `var(--dim)`. Nur fleetplanner CSS, kein Schema.

## Queued / Planned Step - 2026-06-09: CQB secondary-seat + Team-Rename + Gold-CTA Assistent

- **Secondary position**: pro CQB-Member zweites Dropdown „Reassign secondary position…" (offene
  Schiffssitze). Route `POST /api/ops/:id/seats/assign` (operator, body seatId+userId → `assignSeat`).
  Member behält Team + bekommt zusätzlich einen Sitz (Modell stützt beides).
- **Team umbenennen**: `cqb.renameSquad`, Route `/cqb/squads/:groupId/rename`, Rename-Input in den
  Team-Controls. „CQB Team N" nur Default.
- **Gold-CTA**: collapsed Assistent-Summary (signedUp) jetzt goldener Banner-Button
  (`.ja-more-cta`), Text „➕ Want to contribute something else, or claim another seat?".
Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Operator „Participants"-Tab (volle Teilnehmerliste) + Reassign-to-Header

- Crew-Tab → „Participants": `participantRows` (Name + Position) aus Sitzen (Schiff — Sitz), CQB/Fighter-
  Team-Mitgliedern (Team-Name), CQB-Pool, crew-requests (Requested placement), pending Ship-Captains.
  Multi-Seat = mehrere Zeilen, alphabetisch. Tabelle oben, bestehende Need-Assignment/Crew-Action drunter.
  Tab-Label „Crew" → „Participants".
- CQB-Reassign-Dropdown: Placeholder „Reassign to…" (disabled/hidden) statt vorausgewähltem aktuellen
  Team → schlüssiger.
- OFFEN/Frage: „Reassign secondary position" — Bedeutung unklar (CqbSignup hat nur eine assignedGroup),
  vor Bau geklärt.
Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Schiff-Bilder in Accepted Units + Fahrzeug-Limit weg + CQB-Reassign

Drei User-Wünsche:
- **Schiff-Silhouetten in „Accepted Units"**: `acceptedRoster` bekommt `sil` (shipSilhouettes[normShipName]),
  Thumbnail (`.roster-ship-sil`) im roster-unit-head.
- **Fahrzeug-Beschränkung aufgehoben**: `units.ts` vehicle-Zweig — `shipCanCarryVehicle`- + `vehicleFitsInShip`-
  Throws raus (jedes Fahrzeug in jedes Schiff; muss nur an ein Schiff). UI-Gates (`canCarry`, Add-Vehicle-Form)
  auf „jedes Schiff". Ungenutzte scwiki-Imports entfernt.
- **CQB-Member-Reassign (Operator)**: `cqb.ts reassignSignup(op,signupId,groupId|null)` (null=Pool);
  `/cqb/assign`-Route nutzt es (leeres groupId=Pool); CQB-Panel zeigt pro Member ein „move to"-Select
  (alle Teams + Pool, auto-submit) → nachträglich umverteilen.
Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Bestätigt-Count + FPS-Metriken aufs CQB-Team-Modell

Zwei Zähl-Bugs (beide: alte FleetUnit-squad-Logik, im CQB-Team-Modell leer/falsch):
- `pages.ts opJoinPage` „Gemeldet/Bestätigt": Bestätigt zählte nur Schiffssitz-Inhaber. Jetzt auch
  CQB/Fighter-Team-Mitglieder (`CqbSignup.assignedGroupId` gesetzt = Slot geclaimed = bestätigt).
  Pool-CQB (kein Team) bleibt nur „Gemeldet" bis Operator zuteilt.
- `pages.ts opDetailPageV2` Metriken: „FPS Teams" zählte non-ship FleetUnits (=0), „FPS Seats" deren Sitze
  (0/0). Ersetzt durch „CQB Teams" = CompositionGroup(kind=squad).length und „CQB Slots" =
  members/Σ targetSize. `fpsUnits` raus.
Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Neue Seite „Star Citizen Tools" (OG-Karten)

`services/scTools.ts`: 8 Community-Tool-Links (SC Deutsch INI, SCMDB, Erkul, SPViewer, UEX, Cornerstone
Finder, SC Cargo, SC Deutsch Launcher); fetcht je og:title/description/image (5s-Timeout, 24h In-Memory-
Cache, Fallback auf kuratierte Namen/Domain). `pages.ts scToolsPage`: Karten-Grid (OG-Bild oder Domain-
Platzhalter, Name, Desc, Domain↗, Link extern). Route GET `/sc-tools` (web.ts), Nav-Link „SC Tools" nach
Roadmap. Nur fleetplanner, kein Schema. Erstaufruf macht externe Fetches (danach cached).

## Queued / Planned Step - 2026-06-09: Top-Nav umsortiert + Bridge raus + Profile zum Username

`render.ts` Nav: Reihenfolge Operations · Servers · Feedback · Admin(superadmin) · Changelog · Was ist das? ·
How to · Unsigned Binary · Roadmap. „Bridge"-Link entfernt (Routes bleiben per Direkt-URL). „Profile" aus
Hauptnav raus → Username ist jetzt Link auf /profile (neben Rolle, vor Logout). Ungenutzten
`bridgeConfigured`-Import entfernt. Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Signup-Banner — Multi-Seat-Detail (Schiff + Position + CQB-Team)

`pages.ts signupSummaryBanner`: generisches „seat claimed" → pro gehaltenem Sitz „seat: <Position> on
<Schiff/Fahrzeug>" (Multi-Seat: alle gelistet), CQB → „CQB soldier in <Team>". Aus `acceptedUnits`-Sitzen
(userId==myId) + cqbSignup-assignedGroup. Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Join-Seite — eingebettete CQB-Teams unter Trägerschiff (Player-View)

User-Entscheidung: A (genested) + nur unter Schiff. Eingebettete CQB-Teams (`carrierUnitId` gesetzt)
erscheinen jetzt als „Embarked CQB"-Block UNTER ihrem Schiff im „Accepted Units"-Roster, joinbar dort;
NICHT mehr in „Join a CQB squad" (das zeigt nur freie Teams). `pages.ts`: `teamSlotUnit`-Helper aus
squadJoinCard extrahiert (wiederverwendet); `joinableSquads` + `carrierUnitId`; `cqbJoinSquads` filtert
`!carrierUnitId`; `embeddedTeamsFor(unitId)`; Roster-Ship-Render injiziert embedded Teams nach Vehicles
(neue `.roster-embarked`-CSS, gold-Border wie Vehicle-Nesting). Nur fleetplanner, kein Schema.

## Queued / Planned Step - 2026-06-09: Join-Seite — CQB/Fighter-Teams im Schiff-Roster-Look

User: Team-Join soll aussehen wie die Schiff-Sitze (Ironclad Assault) — Slot-Strip statt vertikaler Liste.
`pages.ts squadJoinCard` neu: pro Team `.roster-unit` + `.roster-seats`-Grid mit `targetSize` Slots
(`Soldier N`/`Pilot N`), je Slot belegt (You+Leave / Name / Taken) oder offen ([Claim] eingeloggt /
[Sign in] Gast). `joinableSquads` liefert jetzt `members[{isMe,name}]` statt memberNames. Gleiche
roster-CSS wie Schiffe → konsistent. Join unverändert (joinSquad), Leave = cqb-signups/withdraw.
Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner.

## Queued / Planned Step - 2026-06-09: Join-Seite — 3 Bugfixes (Über-Materialisierung, Doppel-Claim, Sprache)

- `needs.ts reconcileTeams`: zählt jetzt ALLE `kind`-Gruppen (nicht nur Präfix-Namen) → keine
  Auto-Teams mehr ON TOP manueller (z.B. „chaos team 1"). Surplus-Removal nur leere, Präfix zuerst,
  nie besetzte. Bestehende Über-Materialisierung self-heilt beim nächsten View (6→5).
- `pages.ts`: „Claim a seat directly"-Card entfernt (dupliziert „Accepted Units"-Sitze).
- `pages.ts`: „leer"/„belegt" → „empty"/„N filled" (UI ist Englisch).
Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner.

## Queued / Planned Step - 2026-06-09: Join-Seite — Gast-Namen-Leak fix + Teams sichtbar/joinbar + Auto-Materialisierung

User-Bug (öffentliche Op, ausgeloggt): (1) Klarnamen sichtbar trotz „names hidden", (2) FPS-Teams + freie
Plätze für Spieler nicht sichtbar. Layout-Mockup vom User freigegeben (Gast=keine Namen, Teams einzeln
mit Plätzen+Beitreten, leere Teams Option B=auto-materialisieren).
- `services/needs.ts`: `ensureTeamsMaterialized(op)` — öffnet fehlende Fighter/CQB-Teams gemäß Need-Count
  (reconcile). `routes/web.ts` GET `/ops/:id` ruft es vor `getOperation` (catch-noop).
- `pages.ts opJoinPage`: `hideNames = !currentUser` → seatView-User + Squad-memberNames für Gäste
  redacted (Sitz zeigt „Taken", Team zeigt „N belegt"). `squadJoinCard` jetzt auch für Gäste sichtbar
  (Gate `isOpen` statt `isOpen && myId`); Button = Join (eingeloggt) / „Sign in to join" (Gast); Tag
  grün/gold je offen.
- TODO (Folgeschritt, vom User freigegeben): volle Reorder „Wo ist Platz" (Ships+Teams gruppiert),
  doppelte Boards mergen, Share nach unten. Diese Runde = Bug-Fixes + Teams sichtbar.
Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner.

## Queued / Planned Step - 2026-06-09: Create-Op-Wizard → strukturierte Needs (Server-seitig)

Wizard-UI bleibt unangetastet (fragiles Client-JS), aber `routes/web.ts` Op-Create-Handler trichtert
die Wizard-`compositionJson`-Rows jetzt durch denselben `needs.ts`-Service wie der Manage-Editor:
- ship-Kategorien → `addShipNeeds` (count× pro Slug = je 1 Hull), `fighter` → `setFighterSquads`
  (Summe), `fps`/`ground` → `setCqbTeams` (Summe, Größe 4). Dadurch bekommen Wizard-erstellte Ops
  `needType` + **eager materialisierte Fighter-/CQB-Teams (joinbar)** statt nur Freitext-Requirements.
- Altes manuelles `compositionGroup.create` raus; `label` wird ignoriert (Service setzt Label).
Schließt den Phase-5-Follow-up (Wizard-Freitext erzeugte vorher needType-lose Requirements).
Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner.

## Queued / Planned Step - 2026-06-09: Fleet-Need-Redesign Phase 5 — Legacy-Freitext-Pfade raus

- `pages.ts`: Manage-Freitext-UI entfernt — alte per-Need-Edit-Form (label/category/count) → nur noch
  Delete; „Advanced: Groups"-Block (Freitext-Gruppen + Requirement-Add) komplett raus. `compositionRows`
  filtert jetzt auf Gruppen MIT Requirements (kein Leerrauschen von squad/fighter_squad/formation-Gruppen).
- `routes/api.ts`: tote Routen gelöscht — `POST /groups`, `/groups/:groupId/requirements`,
  `POST /requirements`, `/requirements/:reqId/edit`. **Behalten**: `/requirements/:reqId/delete`,
  `/groups/:groupId/delete` (Delete) — von compositionRows genutzt.
- **`category` bleibt intern** (Ship-Slot-Matching `matchesCategory`/`suggestSlot` + Create-Op-Wizard
  nutzen es weiter; der strukturierte Editor schreibt es gespiegelt). **Offen/Follow-up:** Create-Op-Wizard
  (`compositionJson`, web.ts) erzeugt noch Freitext-category-Requirements ohne needType — Board/Editor
  fangen das per Fallback ab, aber Wizard-UI auf strukturiert umstellen = separater Schritt.
Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner (tsc). Damit Fleet-Need-Redesign 1–5 fertig.

## Queued / Planned Step - 2026-06-09: Fleet-Need-Redesign Phase 4c — Fahrzeug→Schiff Fit-Check (Phase 4 fertig)

- `services/scwiki.ts`: `vehicleFitsInShip(vehicle, carrier)` — vergleicht Fahrzeug-`dimension`
  (length/width/height) gegen die `cargo_grids`-Öffnungen des Schiffs, mit 90°-Yaw (L/W tauschbar).
  Unbekannte Maße → erlauben. Nutzt bestehendes `shipCanCarryVehicle` als Vorfilter.
- `services/units.ts`: vehicle-Zweig prüft jetzt per-Fahrzeug-Fit; bei Nichtpassen `throw` mit klarer
  Meldung → /units-Route flasht `err.message`. Greift für Operator- UND Spieler-Fahrzeug-Add.
- Kein Schema. Phase 4 (a Verbände, b FPS→Schiff, c Fahrzeug-Fit) damit komplett.
Nur fleetplanner. Build/Deploy: fleetplanner (tsc).

## Queued / Planned Step - 2026-06-09: Fleet-Need-Redesign Phase 4b — FPS-Team in Schiff einbetten

- Schema: `CompositionGroup.carrierUnitId String?` → FleetUnit, Back-Relation `carriedSquads`.
  Migration `20260609200000_squad_carrier` (Spalte + Index + FK SetNull).
- `services/cqb.ts`: `setSquadCarrier(op,group,carrierUnitId)` — validiert kind=squad + Trägerschiff
  ist `unitType=ship` und **kein Fighter** (`shipClass !== "Fighter"`).
- `routes/api.ts`: POST `/cqb/squads/:groupId/carrier`.
- `pages.ts` CQB-Panel: pro Team Carrier-Select (Non-Fighter-Schiffe, auto-submit) + Anzeige
  „rides in <Schiff>". Select-basiert (D&D optional später).
Nur fleetplanner. Build/Deploy: fleetplanner (generate + migrate deploy + tsc).

## Queued / Planned Step - 2026-06-09: Fleet-Need-Redesign Phase 4a — Formations (Verbände)

Erstes der drei Phase-4-Manage-Features. (4b FPS→Schiff, 4c Fahrzeug-Fit-Check folgen.)
- Schema: `FleetUnit.formationId String?` → `CompositionGroup`(kind="formation"), Back-Relation
  `formationUnits`. Migration `20260609190000_fleet_formations` (Spalte + Index + FK onDelete SetNull).
- `services/formations.ts`: createFormation / deleteFormation / assignUnitToFormation (nur ships).
- `routes/api.ts`: POST `/formations`, `/formations/:fid/delete`, `/units/:unitId/formation`.
- `pages.ts` Fleet-Tab: neues „Formations (Verbände)"-Panel — anlegen, auflisten (mit Schiffen),
  auflösen, Schiff→Formation per Select (auto-submit). **Select-basiert statt HTML5-D&D** (zuverlässig;
  D&D-Politur optional später).
Nur fleetplanner. Build/Deploy: fleetplanner (generate + migrate deploy + tsc).

## Queued / Planned Step - 2026-06-09: Fleet-Need-Redesign Phase 3 — Fighter-Join + Board aufs neue Modell

- `services/cqb.ts`: `joinSquad` akzeptiert jetzt `kind in (squad, fighter_squad)` → Fighter-Squads joinbar.
- `pages.ts` Join-Seite: `joinableSquads` inkl. fighter_squad + `kind`; Split in `cqbJoinSquads` /
  `fighterJoinSquads`; `squadJoinCard`-Helper → zwei Karten "Join a CQB squad" + "Join a fighter squad"
  (bring your own fighter, Paar=2).
- `pages.ts` Fleet-Needs-Board: needType-basiert. Hull-Need aus ship-Requirements (reqGroupTable),
  Fighter-/CQB-Need aus materialisierten Teams (CompositionGroups + CqbSignups, nicht FleetUnits):
  `teamAxis`/`teamAxisTable` zeigt pro Team Soll(targetSize)/Ist(members)/Offen; Gesamt neu summiert.
- Hinweis: Banner/„Signed up as CQB" Wording deckt Fighter-Wing mit ab (Detailfeinschliff später).
Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner.

## Queued / Planned Step - 2026-06-09: Fleet-Need-Redesign Phase 2 — Operator Need-Editor + eager Teams

Strukturierter Need-Editor ersetzt das Freitext-"What do you need" im Fleet-Tab.
- `services/needs.ts` (neu): `SHIP_TYPES` (Fleetyards-Klassifikation minus fighter/fps/ground),
  `addShipNeeds` (je Pick = 1 Hull), `setFighterSquads` (N Squads à 2), `setCqbTeams` (N Teams,
  Default 4 / max 8), `reconcileTeams` materialisiert eager CompositionGroups (kind=squad für CQB →
  joinbar; kind=fighter_squad für Fighter → Join in Phase 3). Schreibt weiter legacy category/label/count.
- `routes/api.ts`: `POST /needs/ships`, `/needs/fighters`, `/needs/cqb`, `/needs/:reqId/delete`.
- `pages.ts`: Fleet-Tab „Add Need"-Freitextblock → 3-Block-Editor (Ship-Chips-Multiselect, Fighter-Zahl,
  CQB-Zahl×Größe) + Ship-Need-Tags mit Löschen. Alte Advanced-Groups + Board bleiben (Phase 5 entfernt).
- Hinweis: Fighter-Teams in Phase 2 nur materialisiert, noch nicht sichtbar/joinbar (Phase 3).
Nur fleetplanner, kein Schema-Change (nutzt Phase-1-Felder). Build/Deploy: fleetplanner.

## Queued / Planned Step - 2026-06-09: Fleet-Need-Redesign Phase 1 — Modell + Migration + Backfill

FR-P1-fleet-need-structured, Phase 1 (additiv, nichts entfernt — alte `category/label/count` bleiben
lesbar, damit bestehender Code/UI weiterläuft; UI-Umstellung in Phase 2+).
- Schema `CompositionRequirement` + 3 nullable Felder: `needType` (ship|fighter_squad|cqb_team),
  `shipType` (Fleetyards-Slug, nur ship), `squadSize` (fighter=2, cqb=4..8).
- Migration `20260609170000_fleet_need_structured`: Spalten + Backfill aus `category`:
  `fighter`→fighter_squad/2; `fps`,`ground`→cqb_team/4; sonst→ship/shipType=category.
- Idempotent genug (läuft einmal via migrate deploy). Verifizieren: migrierte Rows in prod
  (Stormbreaker + andere), keine NULL needType danach.
Nur fleetplanner. Build/Deploy: fleetplanner (generate + migrate deploy + tsc).

## Queued / Planned Step - 2026-06-09: FR-Doc Fleet-Need-Redesign (Plan, kein Code)

Neue FR-Doc `docs/FR-P1-fleet-need-structured.md` — strukturierte Bedarfe statt Freitext.
Entscheidungen User 2026-06-09: Ship-Need = Schiffstyp-Multiselect (je 1, Typen aus Fleetyards),
Fighter-Squad = 2 (Wingman+Wingman), CQB-Team = 4/5, kein "What do you need", max. 1 Detailzeile,
alt→neu auto-migriert (nicht abwärtskompatibel). Plus Manage-Drag&Drop: Verbände bilden, FPS-Team
in Schiff (außer Fighter) einbetten, Fahrzeug in Schiff mit Fit-Check. Baut auf CQB-Squad-Size+Join
(`ee98350`). NUR Doc — Implementierung wartet auf explizites Go.

## Queued / Planned Step - 2026-06-09: Join-Briefing in event-hero (rechte Seite, gleiche Höhe)

`opJoinPage`: Briefing-Card aus join-main raus, als rechte Spalte in `section.event-hero` (zweispaltig,
gleiche Höhe wie Hero-Content). Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner.

## Completed Step - 2026-06-09: Test-DB-Harness — echte Route-Injection-Tests gegen Docker-Postgres

Fleetplanner-Integrationstest-Harness: `vitest.db.config.ts` (separater `test:db`-Lauf) + globalSetup
`src/__tests__/db/global-setup.ts` startet **Postgres in Docker** (postgres:16-alpine, Port 55433) +
`prisma db push`, teardown entfernt Container. `op-lifecycle.test.ts` fährt via `buildApp().inject()`
mit geseedeter Session einen echten Op-Flow (create→open→group+requirement→cqb signup/withdraw→render
→unauth-reject→delete) gegen echte DB. **Graceful**: kein Docker-Daemon → globalSetup `provide("dbReady",false)`
→ `describe.skipIf` skippt sauber (verifiziert: 7 skipped, exit 0). Default-`vitest.config` excludt
`src/__tests__/db/**` (Unit-Lauf bleibt schnell). Voller grüner Lauf erfordert laufendes Docker Desktop —
`pnpm --filter @rdoc-suite/fleetplanner test:db`. Nur Harness-Files committed (cqb/schema werden parallel editiert).

## Queued / Planned Step - 2026-06-09: CQB-Squads — Zielgröße + direkter Spieler-Beitritt (Erweiterung FR-P1)

User-Entscheidung 2026-06-09: CQB-Squads (`CompositionGroup.kind=squad`) erweitern — eigene
**Zielgröße** (gespeichert) + Spieler können **direkt einem benannten Squad beitreten**, nicht nur
Operator-Bündelung. (Diagnose vorab: "chaos team 1" ist eine CompositionGroup ohne SeatAssignment-Sitze,
daher nichts claimbar; squadSize gab es nie als Feld.)
- **Schema**: `CompositionGroup.targetSize Int?` (nullable, additiv). Migration
  `20260609120000_squad_target_size`. Prod: `migrate deploy` beim Start.
- **services/cqb.ts**: `bundleSquad(..., targetSize?)` speichert Size; `setSquadSize(op,group,size)`;
  `joinSquad(op,user,group)` kapazitätsgeprüft (members < targetSize, sonst null), upsert CqbSignup
  mit assignedGroupId + status accepted.
- **routes/api.ts**: Spieler `POST /api/ops/:id/cqb/squads/:groupId/join` (effectiveOpRole≠null + op open
  + Kapazität); Operator `POST /api/ops/:id/cqb/squads/:groupId/size`; bundle-Route liest `size`.
- **pages.ts**: Operator-CQB-Panel zeigt `members/targetSize` + Size-Setzen + Size-Feld im Bundle-Form.
  Join-Seite: neue Card "Join a CQB squad" (offene Squads mit freien Plätzen + Join-Button), analog
  Direkt-Sitz-Claim.
Nur fleetplanner. Build/Deploy: fleetplanner (prisma generate + migrate deploy + tsc).

## Queued / Planned Step - 2026-06-09: Join-Seite — Uhrzeit als eigene Fakten-Box

`opJoinPage` event-facts: neue erste Box "Time" mit `fmtDateLocal(op.scheduledAt, gtz)` (+gtz),
analog Rendezvous/System/Voice/Participants. Zeit stand bisher nur im Hero-Badge. Nur fleetplanner,
kein Schema. Build/Deploy: fleetplanner.

## Queued / Planned Step - 2026-06-09: Join-Seite UX-Politur (Status oben, Assistent collapsed, Headcount, Direkt-Claim)

Folge-Iteration zum Anmeldestatus (nach Commit 29d33ae). Alles in `opJoinPage` (pages.ts):
- **Status oben + Assistent collapsed**: Bei `signedUp` ist die "I want to join"-Card jetzt ein
  collapsed `<details class="join-asst">`; Summary = engl. Frage "Want to contribute something else to
  the mission, or additionally claim another seat?". Nicht-angemeldet → `<details open>` mit "I want to
  join". Grünes `signupSummaryBanner` steht darüber (bereits in 29d33ae).
- **Headcount-Box** in der `event-facts`-Reihe oben: "Gemeldet / Bestätigt" = `signedUpCount` /
  `confirmedCount`. Bestätigt = distinct Sitz-Inhaber; Gemeldet = distinct(Sitze ∪ crewRequests ∪
  CQB ∪ eigene pending Ship-Offers).
- **Direkt-Claim ohne Assistent**: neue Card "Claim a seat directly" direkt unter dem Assistenten
  (gated `isOpen && myId && openSeats.length`), rendert pro Unit die offenen Sitze als direkte
  Claim-Buttons (POST /api/seats/:id/claim) — unabhängig vom Assistenten.
Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner.

## Completed Step - 2026-06-09: Test-Coverage Fortsetzung — scwiki-Shipclass + Route-Injection (Prio 3)

DONE. (Prio 5) `scwiki.shipclass.test.ts`: pure `shipCategory` (alle Kategorie-Zweige) + `shipCanCarryVehicle`
(Grid-Schwellen, null/vehicle/bad-json). (Prio 3 Starter) `web/app.inject.test.ts`: echtes Fastify
`buildApp()` + `.inject()` — Static-Pages (privacy/license/impressum/how-to/changelog → 200 html), 404,
unauth-POST → 302/4xx (kein 2xx). DB-freie Routen, kein Test-DB nötig. Fleetplanner gesamt **297 passed**
(28 Files). DB-backed Route-Tests (echte Op-Flows) brauchen weiterhin eine Test-DB-Harness (offen).

## Queued / Planned Step - 2026-06-09: Eigener Anmeldestatus immer sichtbar (Join-Seite + Startseite)

User-Bug: man sieht nicht, dass man bereits angemeldet ist — v.a. CQB-Signups. Ursache zweifach:
1. **Join-Seite** (`opJoinPage`): "My Signup"-Status lebte nur im rechten `join-aside`, der auf Mobile
   (`.join-layout` 1-spaltig, `.join-aside` static) ans Seitenende rutscht; oben stand weiter "I want to
   join". Assistant-Card-Hints deckten `hasSeat`/pending-ship ab, aber NICHT `myCqb`. Fix: prominentes
   `signupSummaryBanner` (`opv2-cta done`, grün) ganz oben in `.join-main`, baut Liste aus
   seat/pending-ship/CQB/awaiting-placement.
2. **Startseite** (`homePage` op-cards): Badge "✓ Joined"/"Waitlisted" kam aus `signupState`-Map, die nur
   SeatAssignment (joined) + CrewAssignmentRequest (waitlist) abfragte — CQB-Signups + eigene pending
   Ship-Offers fehlten → CQB-Anmelder sah KEIN Badge. Fix in `routes/web.ts`: zwei extra Queries
   (`cqbSignup` status≠rejected → "joined", `fleetUnit` captain+pending → "waitlist"), precedence
   waitlist→joined (committed gewinnt).
Nur fleetplanner, kein Schema. Build/Deploy: fleetplanner.

## Queued / Planned Step - 2026-06-08: Root-Redirect suite.raumdock.org → /fleetplanner

User: Root-Host soll auf `/fleetplanner` weiterleiten. Caddy (`deploy/caddy-rdoc/Caddyfile`) ist der
Router; bisher Catch-all `/` → bridge:8787. Neuer `handle /`-Block (exakter Pfad `/`) mit
`redir * /fleetplanner 302` VOR der Catch-all. Trifft nur den exakten Root — `/fleetplanner*`,
`/monitoring*`, `/cover*`, alle anderen Pfade laufen unverändert weiter (handle-Blöcke sind
mutually exclusive nach Spezifität, Rest fällt auf die Catch-all reverse_proxy). 302 (temporär)
statt 308, damit reversibel. Nur Caddyfile, kein App-Code. Deploy: caddy-rdoc neu bauen/reload.

## Queued / Planned Step - 2026-06-08: Voice-GUI temporär deaktivieren (Container bleiben an)

User: ganzen Voice-Part in der GUI ausblenden, Container weiterlaufen lassen, Banner "Command Net /
Global Radio Net wird überarbeitet". Companion NICHT angefasst (User-Scope: nur Fleetplanner Op-Tabs +
Fleetplanner Admin/Bridge + Bridge Admin UI). Reine UI-Deaktivierung, keine Route/Backend/Infra-Änderung.
- **Fleetplanner Op-Detailseite** (`apps/fleetplanner/src/web/pages.ts`): "Voice Access"-Tab (commanders)
  entfernt; "Voice"-Tab zeigt jetzt `voiceReworkPanel` (flash-warn Banner) statt `voicePanel`. `voicePanel`
  + `commandersPanel` bleiben definiert (unused, kein noUnusedLocals) → 1-Zeilen-Revert wenn Voice zurückkommt.
- **Fleetplanner Admin/Bridge** (pages.ts Guild-Nav ~Z.6133): Nav-Links "Discord Voice" + "Relay Bots"
  entfernt. Routes/Panels in `routes/bridgeAdmin.ts` bleiben registriert (per Direkt-URL erreichbar).
- **Bridge Admin UI** (`apps/bridge/src/admin/views.ts` renderNav): Nav-Items "RELAY BOTS" + "DISCORD VOICE"
  entfernt. Routes bleiben live.
- Container (livekit, relay-bots, bridge) unangetastet. Revert = Kommentare/Items wieder rein.
Build/Deploy: bridge + fleetplanner neu bauen.

## Completed Step - 2026-06-08: Test-Coverage — Tests committen + mission-cover testbar + cqb-Tests

DONE. (1) committed c5383c2 (coverToken/fleetImport/primaryUnits/render + coverage-setup). (2) **Prio 1**:
apps/mission-cover testbar — vitest war devDep aber nicht installiert; `pnpm install --filter mission-cover`
(Lock unverändert) + neuer `src/__tests__/prefill.test.ts` (8 passed) → `pnpm -r test` bricht nicht mehr
früh ab. (3) **Prio 5**: `src/__tests__/services/cqb.test.ts` (11 passed, prisma gemockt, autoBundle-Chunking).
Fleetplanner gesamt **286 passed** (26 Files). Bridge-WS (Prio 2) bewusst NICHT angefasst (Voice-nah).

Aus separatem Testbericht-Lauf (docs/claude-code-testbericht-rdoc-suite.md). User-Entscheid:
1. **Committen**: 4 neue Fleetplanner-Tests (coverToken/fleetImport/primaryUnits/render) + Coverage-Setup
   (@vitest/coverage-v8, vitest.config json-summary) + Bericht-Doc. (Lokal grün: 18 neue / 275 gesamt.)
2. **Prio 1**: apps/mission-cover testbar machen (vitest devDep + config + Basistest) → `pnpm -r test`
   bricht nicht mehr ab.
3. **Prio 5**: cqb-Service-Tests (mein Code, prisma gemockt) + ggf. weitere Nicht-Voice-Services.
NICHT: Bridge-WS (Prio 2, Voice-nah, ausgeschlossen). monitoring/alerts.yml bleibt separat.

## Completed Step - 2026-06-08: FR-P1 fleet-needs — Join: Assistent als zentriertes Overlay (Akkordeon bleibt)

User-Korrektur: alte Akkordeon-Ansicht behalten; Wizard als **zentriertes Overlay**, auto bei nicht-
angemeldet, sonst manuell per "Sign-up assistant"-Button neu startbar; "Disable assistant (Cancel)"
muss schließen → Akkordeon nutzbar; Ja/Nein darf nicht zurückwerfen.
- Step-Wizard (75ae5a2) zurückgerollt → Akkordeon-Ansicht (Stand e96db4c) wiederhergestellt.
- Overlay `#jw-ov` (position:fixed, zentriert) = reiner Guide: **Ja** setzt das passende Akkordeon-Radio
  (jm-seat/ship/cqb/assign) + schließt + scrollt hin; **Nein** strikt i++ (nie zurück), Ende → Done.
  Cancel/Esc/Backdrop schließt. signedUp-Flag (hasSeat||hasReq||pending||myCqb) → Auto-Open nur wenn false.
- Kein Doppel-Markup (Overlay steuert das bestehende Akkordeon).

## Completed Step - 2026-06-08: FR-P1 fleet-needs — Join: echter Schritt-für-Schritt-Wizard

User: "unterschiedliches Verständnis von Wizard" — Akkordeon (alle Optionen offen) statt geführt.
Umgebaut auf **eine Frage pro Screen** (Ja/Nein → weiter), Reihenfolge B: Sitz → Schiff → CQB →
Operator-Platzierung. "Ja" zeigt das Step-Formular/Schiff-Cards, "Nein" weiter; persistenter
"Skip — just place me"-Button immer da; No-JS-Fallback zeigt alle Steps. Radio-Akkordeon (.ja-*)
ersetzt durch .jw-step + kleiner JS-State-Machine. Inhalte (Sitz-Cards mit Silhouette, Schiff-/CQB-/
Place-Form) unverändert wiederverwendet.

## Completed Step - 2026-06-08: FR-P1 fleet-needs — Silhouette in Join-Wizard (groß, statt Manager)

User-Feedback: Schiff nicht sichtbar / zu klein / soll für Anmelder, nicht Manager.
- Silhouette aus Manager-`seatTurretMap` entfernt (nur Chips); `OpDetailPageOptions.shipSilhouettes` weg.
- Join-Wizard "Take an open seat": pro Unit **Schiff-Card** mit **großer Silhouette** (96px) + Klasse +
  Claim-Buttons je offenem Sitz. `opJoinPage.shipSilhouettes` + Route web.ts (join) batched `silhouettesFor`.
- Wizard bleibt nach Registrierung verfügbar (frühere Non-Exklusiv-Änderung) → weitere Beiträge möglich.
- Offen: Name-Match-Rate ~73% verbessern (Manufacturer-Präfix/Varianten).

## Completed Step - 2026-06-08: FR-P1 fleet-needs — Silhouette-Render in Sitz-/Turm-Karte

Follow-up: Fleetyards-Silhouette wird jetzt faint hinter den Sitz-Chips gerendert.
`OpDetailPageOptions.shipSilhouettes` (nameKey→url); Route web.ts batched `silhouettesFor(shipNames)`
je Op; `seatTurretMap` legt `<img>` (opacity .18) hinter die Chips. Import `normShipName` in pages.ts.
Kein Schema. Build/Deploy fleetplanner.

## Completed Step - 2026-06-08: FR-P1 fleet-needs — Rollout 5+6+Drag — 6babf4a + 6a9b340 (Fleetyards-Shape-Fix)

Deployed + verifiziert: shipClass-Label, Sitz-/Turm-Karte, CQB-Drag (/cqb/assign), Fleetyards-Cache
(Migration 20260608180000_fleetyards angewandt; Sync **241 Schiffe mit Silhouette**, lastResult "OK").
Fleetyards-API-Shape war geraten → Fix 6a9b340 (`body.items[]` + `media.angledView` Silhouette).
Tests: vitest composition+fleetyards (13 passing, lokal grün) + manuelle Checkliste
[FR-P1-fleet-needs-testcases.md](FR-P1-fleet-needs-testcases.md).
**DEFERRED**: Silhouette-Render in der Sitz-/Turm-Karte (Cache da, Route-Plumbing nötig);
CQB-Squad Voice/Participants; interaktive Offer-Zeit-Match-Warnung.

### Ursprünglicher Plan:

Bündel (ein Deploy):
- **Schritt 5**: `shipClass()`-Ableitung (size×career×role) + Klassen-Label an Units; Auto-Match
  **Warnung** (kein Block) im Offer-Ship-Form (client-JS: gewählte Schiffsklasse vs gewählter Fleet-Need).
- **Schritt 6 Grafik**: **Sitz-/Turm-Karte** (Chips aus seat-Daten: Pilot/Gunner/Operation/flex, belegt/offen)
  auf Unit-Cards; **Fleetyards-Silhouette** als Hintergrund wenn vorhanden.
- **Schritt 6 Fleetyards**: neue Tabellen `FleetyardsShip` + `FleetyardsSyncState` (Migration), Sync-Service
  (`services/fleetyards.ts`, HTTP best-effort, lokal gecacht wie Schiff-DB), Admin "Sync now"-Route,
  batched Silhouette-Lookup je Op.
- **Follow-up Drag**: CQB-Pool-Soldaten per Drag in Squad (zusätzlich zu Checkbox/Auto).
- **DEFERRED**: CQB-Squad Voice/Participants (Voice-Bot/LiveKit-Allokation an FleetUnit gebunden → separater Schritt).
Danach: Deploy + Testcases (vitest für pure Helpers + manuelle Checkliste).

## Queued / Planned Step - 2026-06-08: Monitoring — RelayNoAudioWhileActive Fehlalarm-Fix + neue NeverHadAudio-Alert

`relay_last_audio_timestamp_seconds` ist `0` wenn der Relay seit Start nie Audio bekam (adminServer.ts:189).
Alert-Expr `time() - relay_last_audio_timestamp_seconds > 300` rechnet dann `time() - 0` = Unix-Epoch-Distanz
(~20612d / 56 Jahre) → feuert immer sobald commanders aktiv. Das ist der beobachtete Fehlalarm
("Last relay audio was 20612d ... ago").
- `apps/monitoring/alerts.yml`: `RelayNoAudioWhileActive`-Expr um `relay_last_audio_timestamp_seconds > 0`
  guarden → feuert nur noch wenn Relay Audio HATTE und dann 5m+ verstummt (= Intent laut Kommentar Z.26-27).
- Neue Alert `RelayNeverReceivedAudio`: `rate(relay_frames_received_total[5m]) == 0 and on() (dccc_commanders_active > 0)`,
  for: 10m, warning — deckt den vorher mitgefangenen "von Anfang an kaputt"-Fall sauber ab (keine 0-Timestamp-Arithmetik).
Nur Config, kein Code. Deploy: monitoring-Image neu bauen / Prometheus reload.

## Completed Step - 2026-06-08: FR-P1 fleet-needs — Rollout 4 (CqbSignup + Squad-Bündelung) — 29837f7
## (Hinweis) User-Korrektur eingearbeitet: CQB / Sitz / Schiff NICHT exklusiv — Join-Wizard bleibt offen auch mit Sitz/pending Schiff (vorher versteckt).

### Ursprünglicher Plan:

**Erste Migration.** Personal-Achse echt: Einzelperson meldet sich als CQB-Soldat, Operator bündelt
zu Squads.
- Schema: neue Tabelle `CqbSignup` (operationId, userId, note, status, assignedGroupId, @@unique[op,user])
  + `CompositionGroup.kind` (`fleet|squad`, default fleet). Relations auf User/Operation/CompositionGroup.
  Migration `20260608xxxxxx_cqb_signups` (Postgres, additiv). Prod: `prisma migrate deploy` beim Start.
- getOperation: `cqbSignups` (incl user) ins include.
- `services/cqb.ts`: createSignup/withdraw/bundleSquad(selected→neue Group kind=squad)/autoBundle(chunk N)/unbundle.
- routes/api.ts: POST cqb-signups (player), /withdraw, /cqb/bundle, /cqb/auto-bundle, /cqb/unbundle/:groupId (operator).
- Wizard CQB-Schritt: postet jetzt CqbSignup (statt unitType=squad).
- Operator-UI: CQB-Personnel-Panel (Pending-Signups Checkbox-Select → Squad erstellen, Auto-Bundle Größe N, Squads mit Members + Unbundle).
- **Drag verschoben** (Polish, vorhandenes crew-DnD-Muster später). Voice/Participants-Integration für
  CQB-Squads = späterer Schritt (Squad = CompositionGroup, kein FleetUnit → noch kein Voice-Channel).
Build/Deploy fleetplanner (prisma generate + migrate deploy + tsc).

## Completed Step - 2026-06-08: FR-P1 fleet-needs — Rollout 3 (geführter Join-Wizard, Reihenfolge B) — fde77ec

Join-Seite (`opJoinPage`, `.join-asst`): flache 3-Radio-Liste → **geführter Wizard Reihenfolge B**:
konkrete Beiträge zuerst (Sitz claimen → Schiff anbieten → CQB-Team), "Operator platziert mich" als
letzter Fallback; irrelevante Schritte ausgeblendet (Sitz-Schritt nur bei freien Sitzen). Offer-Form
in **zwei getrennte Formulare** gesplittet (Schiff vs CQB) — lesbarer. JS bleibt (null-guarded);
`unitType` als hidden `.join-unit-type` (ship/squad) je Form, damit Submit-Validierung korrekt bleibt.
**Vorhandene Backends** (seat claim, units, crew-requests) — kein Schema. CQB-Pfad nutzt interim
`unitType=squad`; wird in Schritt 4 auf CqbSignup geswappt. Build/Deploy fleetplanner.

## Completed Step - 2026-06-08: FR-P1 fleet-needs — Rollout 1 (Board Hull/CQB-Split) — 4fc847e

Schritt 1 umgesetzt: "Fleet Requirements"-Board → **"Fleet Needs"**, gesplittet in **Hull-Need
(Schiffe)** vs **CQB-Need (Soldaten)** via `isCqbCategory(category)` (`fps`/`ground` = CQB), je
eigene Soll/Ist/Offen-Summe + Gesamtsumme. Reine Anzeige, kein Schema. `services/composition.ts`
(+`isCqbCategory`) + `web/pages.ts` (reqGroupTable, hull/cqbRows). CHANGELOG gepflegt.
**Schritt 2 (Sitz-/Turm-Karte) bewusst verschoben** → mit Fleetyards (Schritt 6) bündeln, da pro
Unit bereits eine volle Sitz-Liste (`seatRow`) existiert; abstrakte Chip-Karte allein = Redundanz.
Build/Deploy fleetplanner auf LXC 103 zur TS-Verifikation.

## Completed Step - 2026-06-08: FR-P1 fleet-needs — §7-Entscheidungen eingearbeitet — d134edd

User-Entscheidungen 2026-06-08: (1) KEINE Rollen-Taxonomie — Personal-Achse = nur **CQB**
(Soldaten, keine Rollenzuweisung) → Role-Need kollabiert auf eine Sorte "CQB", Q1 = "In ein
CQB-Team?". (2) Auto-Match = nur **Warnung**. (3) Squad-Bündelung = **beides** (Operator-Drag +
Auto-Vorschlag). (4) **Fleetyards jetzt** (Stufe 2), Daten **lokal speichern wie Schiff-DB**
(DB-Cache + Sync-State, analog ShipSyncState). FR-Doc §3.1/§3.2/§3.5/§4/§6/§7 anpassen. Plan, kein Code.

## Completed Step - 2026-06-08: FR-P1 fleet-needs — Operator-View Tab-Konsolidierung (§3.5->§3.4 ergänzt) — 15abd36

User: im Operator-View Tabs zusammenfassen — "Fleet" + "Crew" → **"Fleet & Personal Management"**
(= Hull-Achse + Personal/Role-Achse); "Voice" + "Voice Access" → **ein "Voice"-Tab** (Setup +
Commander-Access als Sub-Sektionen). Als §3.5 in FR-P1-fleet-needs-and-guided-join.md aufnehmen
(Plan, kein Code). Betrifft `tabDefs` (pages.ts:2380) + Panels Fleet/Crew/Voice/commanders.

## Completed Step - 2026-06-08: FR-Doc — Fleet-Needs-Redesign + geführter Anmelde-Wizard — 551e6d4 (Plan, kein Code)

Konzept-Doc (KEIN Code) für die User-Pain-Points "Fleet Needs unverständlich" + "Anmeldung soll
Schritt-für-Schritt geführt sein". Bündelt:
1. 2-Achsen-Bedarf: Hull-Need (Schiff) vs Role-Need (Person meldet sich als Rolle → Operator
   bündelt Einzelne zu Squad/Staffel; FPS/Jägerpilot = Einzelmeldung, nicht fertiges Squad).
2. Geführter Anmelde-Wizard (Mobile-Join, eine Frage/Screen, irrelevante Schritte übersprungen).
   Reihenfolge **B** (User-Entscheid 2026-06-08): konkrete Beiträge zuerst, "zuweisen lassen" als
   letzter Fallback + immer sichtbarer Skip-Button.
3. Dynamische Schiffsklassen (aus Katalog size/career/role statt Festliste).
4. Grafik: Sitz-/Turm-Karte Stufe 1 (aus crew-Daten) + Bildquellen (Wiki/Fleetyards).
Datei `docs/FR-P1-fleet-needs-and-guided-join.md` (Prio 1). Baut auf
[composition-rebuild-plan.md](composition-rebuild-plan.md) + [FR-P1-eventcreation-simplification.md](FR-P1-eventcreation-simplification.md) auf.
In ROADMAP-Planungstabelle eintragen. Umsetzung erst nach Freigabe.

## Completed Step - 2026-06-08: Mission-Cover — Element-Positionen werden nicht korrekt gespeichert (useHistory stale-pointer) — c1c37af

Folge-Bug zu 404b839: User berichten weiterhin, dass Element-Positionen (Badges/QR per Drag) nicht
korrekt gespeichert werden. Root cause NICHT im Save-Round-Trip (der ist korrekt + deployed), sondern
in `apps/mission-cover/engine/src/hooks/useHistory.js`:
- `setState` hält `pointer` per `useCallback`-Closure (`const currentPointer = pointer`).
- Ein Drag feuert pro Mousemove ZWEI `onChangeField` (X dann Y), von React gebatcht vor Re-Render.
  Beide Updater laufen mit demselben STALE `pointer` → `base = prev.slice(0, currentPointer+1)` des
  zweiten Calls (Y) schneidet das X-Update wieder ab → X verloren, Position verfälscht.
- Slider verdecken es (ein Feld, gleicher Key); Drag (X+Y-Paar) legt es offen.
Fix: History als EIN atomarer State `{stack, pointer}`, `pointer` IM functional-Updater lesen (kein
stale Closure, kein `setPointer` im Updater). Engine-only Change; Service/Fleetplanner unverändert.
Danach: mission-cover Image neu bauen (engine/dist wird im Docker-engine-stage gebaut), redeploy.

## Completed Step - 2026-06-07: Op teilbar machen (Share-Buttons + Web-Share-API)

DONE. User: Op/Cover teilbar (Twitter/X, Facebook, Threads, WhatsApp, Telegram, Snapchat, Instagram,
TikTok …). Plan (nur public Ops — der Link muss für Gäste funktionieren; OG-Embeds existieren bereits
für public):
- **Web Share API** primär (`navigator.share`): auf Mobile native Share-Sheet → deckt ALLE Apps inkl.
  Instagram/Snapchat/TikTok/WhatsApp ab. Wenn Cover vorhanden + `navigator.canShare({files})`:
  Cover-PNG als File mitsharen (Bild direkt teilbar an Bild-Apps), sonst nur Titel+Link.
- **Fallback-Buttons** (Desktop/kein Web-Share): explizite Intent-URLs X / Facebook /
  Threads / WhatsApp / Telegram + "Copy link". Instagram/Snapchat/TikTok haben KEINE
  Web-Share-Intent-URL → nur über Web-Share-Sheet erreichbar (dokumentieren).
- Share-Sektion in `opJoinPage`, nur bei `visibility=public`. Inline-JS (Web-Share + File-Fetch +
  Copy). Bestehende OG-Meta (Cover als `og:image`) liefert die Link-Previews.
CHANGELOG + Website-Changelog. CSS/JS-only, kein Schema.

## Completed Step - 2026-06-07: Mission-Cover als halbtransparentes Hero-Background

User-Wunsch (Folge auf den Crop-Fix): Cover NICHT als separates Bild, sondern als Hintergrundbild
der Op-Hero, halbtransparent abgedunkelt, damit der Vordergrund-Text lesbar bleibt.
- `opJoinPage`-Hero `background-image`: wenn `op.cover` → dunkler 180deg-Overlay
  `rgba(5,8,16,.45)→.85` über `url(cover)` (background-size:cover, center), sonst weiter das
  opType-Bild wie bisher. min-height bei Cover auf 340px.
- Separates `<img class="event-cover">` entfernt (durch Background ersetzt → kein Workaround-Rest).
CSS-only in pages.ts.

## Completed Step - 2026-06-07: Bugfix — Mission-Cover im Op-Header beschnitten

`opJoinPage`-Hero zeigte das Mission-Cover als `<img>` mit `object-fit:cover` + `max-height:340px`
→ das 16:9-Poster (2400×1350) wurde auf einen 340px-Streifen beschnitten, nur Ausschnitt sichtbar.
Fix: `object-fit:contain`, `height:auto`, max-height raus → ganzes Poster sichtbar, skaliert mit
Container-Breite, kein Crop. CSS-only inline-style an der `.event-cover`-Stelle in pages.ts.

## Completed Step - 2026-06-07: FR-P2 Discord-Event-Interest — Implementierung

DONE. Bau von [docs/FR-P2-discord-event-interest.md](FR-P2-discord-event-interest.md) (Decisions 2026-06-07).
- Schema `EventInterest { id, operationId, discordUserId, userId?, displayName, status
  (interested|withdrawn|converted), firstSeenAt, updatedAt, @@unique([operationId,discordUserId]) }`
  + `Operation.eventInterests` + Migration.
- `discord.ts` `listScheduledEventUsers(guildId, eventId)` (REST
  `/guilds/{g}/scheduled-events/{e}/users?with_member=true`, paginiert, Bot-Token).
- `services/eventInterest.ts`: `syncOpInterest(op)` (Liste holen, Diff: neu→upsert interested +
  userId via UserIdentity-Lookup oder Schatten; weg→withdrawn + **Seat freigeben** wenn linked user
  Seat in der Op hält [Decision 2]); `claimInterestShadows(userId, discordId)` (beim Discord-Login);
  `interestSummary(opId)` → {linked, unknown}.
- Scheduler: eigener 5-Min-Tick in index.ts (nur Ops mit discordEventId + open/locked/in_progress).
- Manage-Board: Interessenten in "Need Assignment" + Zahl "Dem System bisher unbekannte Nutzer"
  (interested & userId=null). getOperation include erweitern.
- Discord-Login (auth callback): `claimInterestShadows` nach UserIdentity-Upsert.
- privacy.md: neue Datenklasse (Discord-Interesse-RSVP = Snowflake + Anzeigename pro Op).
- CHANGELOG [Unreleased] + Website-Changelog.
Kein lokaler Build (Regel 5); Code-first, compile-last.

## Queued / Planned Step - 2026-06-07: PLAN DOC — FR-P2 Discord-Event-Interest → auto "needs assignment"

Planning only — FR-Doc `docs/FR-P2-discord-event-interest.md` (Prio 2) + ROADMAP + CLAUDE-Tabelle.
Wer im Discord-Scheduled-Event auf "Interested" klickt, soll im Fleetplanner-Op automatisch als
unassigned Teilnehmer ("muss zugewiesen werden") erscheinen.
- **Mechanik:** Poll `GET /guilds/{guildId}/scheduled-events/{eventId}/users?with_member=true`
  (REST, Bot-Token, KEIN privilegierter Intent) im bestehenden Scheduler-Takt; Diff gegen bekannte
  Interessenten → neue Schatten-Teilnehmer anlegen, entfernte als "interest withdrawn" markieren.
- **Identität:** vorhandene `UserIdentity(discord,snowflake)` → direkt mappen; sonst Schatten-
  Eintrag (Discord-id+name), beim ersten Discord-Login geclaimed/gemerged.
- **Daten:** neues `EventInterest`-Modell (opId, discordUserId, userId?, status, firstSeenAt).
- Surface im Manage-Board als unassigned (kein FleetUnit bis Schiff/Seat).
Kein Code in diesem Step.

## Completed Step - 2026-06-07: FR-P1 Event-Distribution — Phase 2 (Approval)

DONE: Approval-Flow. **User-Abweichung vom FR-Doc:** Empfänger = ALLE Fleetoperators des
Ziel-Discords (nicht eine benannte contactUserId). Jeder kann teilen/ablehnen. Touched:
- `services/eventDistribution.ts`: `approveDistribution`/`declineDistribution` (idempotent nur aus
  pending, role-guard via `isTargetFleetoperator`), `listIncomingDistributions`,
  `countIncomingDistributions`, `getTargetFleetoperators`, `isTargetFleetoperator`,
  `notifyTargetFleetoperators` (DM-Fan-out beim NEUEN pending; nur wenn !existing → kein Re-DM).
- `services/discord.ts`: `sendDiscordDmComponents` (DM mit Embed+Buttons) + `verifyDiscordInteraction`
  (Ed25519 via Node `crypto`, SPKI-Prefix-Trick, kein Dep) + Embed/Component-Typen.
- **Web-Inbox = source of truth:** in die Partnerships-Page integriert ("Shared with us"-Section,
  Teilen/Ablehnen, CSRF). Routes `POST /guilds/partnerships/event/:id/{approve,decline}`. Badge auf
  dem Settings-"Partnerships"-Button (`countIncomingDistributions`).
- **Discord DM-Buttons:** custom_id `evt-share:<id>`/`evt-decline:<id>`. Neuer
  `routes/discordInteractions.ts` `POST /discord/interactions` (encapsulated raw-body-Parser für
  Signatur; PING→PONG; Button→Discord-id→fleetplanner-user→approve/decline→message-update/ephemeral).
  In app.ts registriert.
- Env `DISCORD_FLEETPLANNER_PUBLIC_KEY` (env.ts + .env.example + .env.prod.template).
- CHANGELOG [Unreleased] + Website-Changelog gepflegt.
Kein lokaler Build (Regel 5) — erster Docker `--build` = Typecheck. Commit/Deploy: User.
**Kein neuer Bot / keine neue Verbindung:** Cross-Post nutzt den EINEN bereits in allen
Partner-Guilds installierten Fleetplanner-Bot (`createPartnerScheduledEvent` POSTet mit dem
Bot-Token in `/guilds/{targetGuildId}/scheduled-events`). Partner-Beziehung = bestehendes
Partner-Token / `GuildPartnership`. Nichts pro Partner einzurichten.
**Optionales App-Setup (nur für DM-Buttons, einmalig, app-global):** Fleetplanner-App → Public Key
in `.env`, Interactions-Endpoint-URL = `<FLEETPLANNER_PUBLIC_URL>/fleetplanner/discord/interactions`.
Bereits durch `handle_path /fleetplanner*` (Caddy) erreichbar — KEINE Caddy-Änderung nötig. Ohne
Public Key funktioniert Approval voll über die Web-Inbox.
**FR-P1 damit vollständig** (Phase 1+2).

## Completed Step - 2026-06-07: FR-P1 Event-Distribution — Phase 1 (schema + auto-share fan-out)

DONE: [docs/FR-P1-event-distribution.md](FR-P1-event-distribution.md) Build-Order Schritt 1,
**auto-share only** (Approval-Flow = Phase 2). Touched:
- Schema (fleetplanner): `EventDistribution { id, operationId, sourceGuildId, targetGuildId,
  status, contactUserId?, discordEventId?, decidedByUserId?, decidedAt?,
  @@unique([operationId,targetGuildId]) }` + `PartnerSharePolicy { @@id([ownerGuildId,
  partnerGuildId]), autoShare, defaultContactUserId? }` + `Operation.distributions`. Migration
  `20260607120000_event_distribution`.
- `services/discord.ts`: `createPartnerScheduledEvent(targetGuildId, op)` +
  `updatePartnerScheduledEvent(...)` — immer EXTERNAL, location=HOST-op-URL (Decision F1.3),
  reuse cover/opType-image + `buildEventDescription`.
- `services/eventDistribution.ts`: `distributeOperation(op)` (idempotent je Target via
  `getActivePartnerGuildIds`; Policy owner=Target/partner=Host; autoShare→post+row status="auto",
  sonst row "pending" ohne Post), `updateDistributedEvents`, `deleteDistributedEvents`
  (Discord-Delete + row→revoked), `getAutoShareMap`/`setAutoShare`.
- Lifecycle-Hooks: `api.ts` op→open (visibility partners|public) → distribute (fire&forget);
  op→cancelled → deleteDistributed. `web.ts` op-edit (open) → distribute + updateDistributed;
  op-delete → deleteDistributed VOR `deleteOperation` (FK-Cascade würde sonst Partner-Events
  verwaisen lassen).
- UI: Partnerships-Page Active-Tabelle neue Spalte "Their events" mit Auto-share-Toggle pro
  aktivem Partner; Route `POST /guilds/partnerships/:partnerGuildId/auto-share` (gated auf
  active partner). `PartnershipView` um `partnerGuildId`+`autoShare` erweitert.
- CHANGELOG [Unreleased] + Website-Changelog (`lib/changelog.ts`) gepflegt.
Alle Fan-out best-effort/non-fatal. Kein lokaler Build (Regel 5) — erster Docker `--build` =
echter Typecheck + `prisma migrate deploy` beim Container-Start. Commit/Deploy: User.
**Phase 2 offen:** Approval (web inbox = source of truth, dann Discord-DM-Buttons via
HTTP-Interactions-Endpoint), Contact-Person-Auswahl pro Event×Target, mission-role-Label.

## Completed Step - 2026-06-07: Bug Reporter — Screenshot-Attachments (HEADWiG FR)

DONE (Fleetplanner): Feedback-Form (`/feedback`) kann jetzt Screenshots anhängen → gehen als
Discord-Message-Attachments mit. Touched:
- `package.json`: Dependency `@fastify/multipart` ^9.0.3.
- `app.ts`: `multipart` registriert mit Hard-Limit `fileSize 8 MB / files 4 / fields 10`.
- `web/pages.ts` `feedbackPage`: `enctype=multipart/form-data` +
  `<input type=file name=screenshots multiple accept="image/*">` + Hinweis (max 4, 8 MB).
- `routes/web.ts` `POST /feedback`: ein Stream-Pass über `req.parts()` — Textfelder +
  Bild-Parts; Mime-Allowlist (png/jpeg/gif/webp), Leerdatei-Skip, Dateiname sanitisiert,
  Über-Limit→`toBuffer` wirft→Error-Flash, unbekannte File-Parts drained. CSRF gegen
  gesammelte Felder. Non-multipart-Fallback auf `req.body`.
- `services/discord.ts` `sendDiscordChannelMessage(channelId, content, attachments?)`: bei
  Attachments multipart (`payload_json` + `files[n]`, 20s timeout), sonst JSON wie bisher.
  Neuer Export-Typ `DiscordAttachment`.
- CHANGELOG.md [Unreleased] + Website-Changelog (`lib/changelog.ts`) gepflegt.
Kein lokaler Build (Regel 5) — erster Docker `--build` = echter Typecheck. Commit/Deploy: User.

## Completed Step - 2026-06-07: Refresh How-to page (current flows + optional features)

`howToPage` was stale (classic "Register a Unit"/draft flow). Updated: guided creation wizard,
recurring events, player signup page + join assistant (claim seat / offer ship-or-CQB / let operator
place me), fleet JSON import, ground vehicles, Discord invite. Added an **Optional features** section
clearly marking Companion (mission voice), Mission Cover, and Monitoring as optional.

## Completed Step - 2026-06-07: Player signup shows the guild Discord invite link

Bug: opJoinPage didn't surface the guild's `discordInviteUrl`. Add `discordInviteUrl` to the
opJoinPage route's guild select, pass `discordInvite` into the page, render a "Discord" fact linking
to the server invite (helps guests/non-members of public/partner ops join).

## Completed Step - 2026-06-07: Federation Voice → Rejected (not planned)

User decision: Federation Voice is **rejected**, not planned (reason to follow). Marked as
"Abgelehnt" on the in-app /roadmap (new `rejected` status), in ROADMAP.md, the FR doc header, and
CLAUDE.md; removed from the recommended order.

## Completed Step - 2026-06-07: Public /roadmap page + German Fleetplanner overview doc

DONE: in-app roadmap — `lib/roadmap.ts` (curated, German) + `roadmapPage` + `/roadmap` route + nav
link (mirrors changelog). Basic FR-P3 roadmap-tab (Discord auto-ingest still open). Plus
`docs/FLEETPLANNER-UEBERBLICK.md` — complete German explanation of the Fleetplanner. Build passes.

## Queued / Planned Step - 2026-06-07: FR — Member Last-Seen + 6-month inactivity alert

Capture FeatureRequest as `docs/FR-P3-inactivity-alert.md` + ROADMAP. Fleetmanager bot gains a
gateway connection to track real Discord activity (message/voice/interaction + GuildMembers roster
baseline), daily scheduler alerts into a per-guild channel at a configurable threshold (default 6
months). Plan only, Prio 3. Needs GUILD_MEMBERS privileged intent (portal toggle).

## Queued / Planned Step - 2026-06-07: FR — Org Fleet (guild ship roster) [SilentKnight]

Capture FeatureRequest as `docs/FR-P3-org-fleet.md` + ROADMAP. Guild-scoped "Org Fleet" tab: which
member owns which ship (from existing UserShip + GuildMembership), searchable both ways, to ask to
borrow/view; optional Discord contact link. Plan only, Prio 3 — most infra already exists.

## Queued / Planned Step - 2026-06-07: FR — Language switch (i18n) across Fleetplanner + Companion + MissionCover

Capture FeatureRequest as `docs/FR-P3-language-switch.md` + ROADMAP entry. One language preference
per user (saved in profile = single source of truth, `User.locale`), consumed by all three
surfaces. Languages: DE, EN, EN_US, FR, ES. Plan doc only — no code yet; large/phased.

## Completed Step - 2026-06-07: Mission-Cover editor bug fixes (HEADWiG report, FR-P4)

Four editor bugs + 1 FR.
- **Edits not persisted (bug1):** editor always rebuilt config from op data. Now the service stores the
  engine config (+bg) sidecar (`<id>.config.json`) on every save/generate; `GET /v1/covers/:id/config`
  (Bearer) returns it; editor token carries `coverId` and the editor reopens the saved config when present.
- **Style switch wiped inputs (bug4):** engine `handleSelectPreset` now merges ONLY style fields
  (colors/fonts/effects via STYLE_FIELDS), keeping texts/positions/badges/bg/logo.
- **Cancel → 5xx (bug3):** editor got a separate `cancelUrl` (cover page); cancel used to hit the save
  callback (`/cover/saved`) without a token (+ an umlaut in the redirect flash) → error page. Flash text ASCII now.
- **Save bar overlap (bug2):** bar shrinks `.app-container` to `calc(100vh - 56px)` instead of body padding.
- FR (attach screenshots to Bug Reporter): logged in ROADMAP, not implemented.
Touched: engine App.jsx; mission-cover store.ts/routes covers.ts+editor.ts/services editor.ts;
fleetplanner routes/cover.ts. Deployed mission-cover + fleetplanner.

## Completed Step - 2026-06-06: Drop FR-P5 Rolling Crew Positions

User: no real use case → removed without replacement. Deleted `docs/FR-P5-rolling-crew-positions.md`;
removed from ROADMAP (table + recommended order + bug/feedback list), CLAUDE.md planning table, and
FLEETPLANNER-BACKLOG.md. No code existed.

## Completed Step - 2026-06-06: FR-P3 Recurring Events (RRULE, Approach A)

DONE: schema + migration `20260606160000_recurring_events`; `services/recurrence.ts` (tz/DST-correct
`nextOccurrence`, `discordRecurrenceRule`, rolling `spawnDueOccurrences`, `createSeriesForOp`);
scheduler in index.ts; `createScheduledEvent` recurrence_rule + getOperation include; wizard "Repeat"
picker (pattern derived from chosen date) + create-route wiring; Stop-series route + manage card.
9 unit tests (weekly/biweekly/monthly-nth/yearly + DST). Build + 244 tests pass. Series-distribution
deferred (needs FR-P1); edit-series-template = follow-up.


Implement recurring operations. Approach A (per FR-P3 decisions): one native recurring Discord
event (`recurrence_rule`) + Fleetplanner rolling-spawns concrete op instances.
- Schema `OperationRecurrence` (structured pattern: weekly / biweekly / monthly-nth / yearly +
  timeOfDay + tz + seriesEnd/seriesCount + leadTimeHours + nextRunAt + templateJson +
  discordRecurringEventId) + `Operation.recurrenceId`/`occurrenceAt` + migration.
- `services/recurrence.ts`: tz-aware `nextOccurrence` (DST-correct via Intl + parseDateLocalTz),
  `discordRecurrenceRule` (maps to Discord's constrained subset), `spawnDueOccurrences` (rolling:
  spawn next op when nextRunAt − leadTime ≤ now, enforce seriesEnd/count, advance nextRunAt).
- Scheduler in index.ts; `createScheduledEvent` takes optional recurrence_rule (native event once).
- Wizard recurrence picker + create-route wiring; Stop-series action. Series-distribution deferred
  (needs FR-P1). Edit-series-template = follow-up. Build + tests, verify occurrence math.

## Completed Step - 2026-06-06: Mission-Cover image cleanup service (FR-P4)

User: clean up cover images only when the op is closed/cancelled AND older than 14 days.
- mission-cover: `DELETE /v1/covers/:id` (Bearer) + `store.deleteCover()` (rm png+meta, drop op-index entry).
- fleetplanner: `coverService.deleteCover()`; new `services/coverCleanup.ts` scheduler
  (`startCoverCleanupScheduler`, runs 30s after boot then every 6h, gated on coverServiceConfigured):
  `prisma.opCover` where `operation.status in (completed,cancelled)` AND `operation.scheduledAt <
  now-14d` → service delete + drop OpCover row. Started in index.ts.
- Also: manual `POST /api/ops/:id/cover/delete` now purges the service artifact too (was DB-pointer only → leak).
Retention/statuses are constants in coverCleanup.ts (14d, completed+cancelled). Uses scheduledAt
(event date) as the age basis, not updatedAt.

## Completed Step - 2026-06-06: Fleetplanner — import token-match + sortable Owned Ships

1. **Fleet-import matching:** live import left 11 unmatched (Ares Ion, Aurora MR, G12, Merchantman,
   Kraken…) — CCU short names vs full catalog names ("Ares Ion" → "Ares Star Fighter Ion"). New
   token-subset match in `importUserFleet`: exact norm → catalog ship containing ALL input words
   (order-independent, shortest name wins) → loose contains fallback. Truly-absent catalog entries
   stay unmatched (catalog re-sync = separate).
2. **Owned Ships sortable:** profile table headers (Ship / Nickname / Manufacturer / Size / Career /
   Role / Crew) are click-to-sort (client-side, toggle asc/desc). No backend change.

## Completed Step - 2026-06-06: Mission-Cover DEPLOYED to prod (LXC 103) + build fixes

Feature commit `72e4c24`. Deployed to 10.10.10.99 / LXC 103. Four build/runtime fixes needed
(first real typecheck + container run surfaced them):
- `96a13dd` fleetplanner tsc: `requestCover` returns `CoverResponse.urls.png`, not `.url`.
- `6d99f08` Dockerfile: corepack on the Playwright image fails pnpm signature verify
  ("Cannot find matching keyid") on Node 22.12 → install pnpm via `npm install -g pnpm@10.33.0`.
- `bb33e5d` pin `playwright` to exact `1.49.1` = base image tag; `^1.49.1` pulled 1.60.0 whose
  bundled Chromium path differs → "Executable doesn't exist".
- `0c490c8` engine `postbuild.js`: keep inline `type="module"` (defers natively, runs after
  `#root`); downgrading to plain `<script defer>` is a no-op for inline scripts → bundle ran in
  `<head>` before `#root` → React #299, `#mission-cover-canvas` never mounted.
**Verified live:** `/v1/covers` → 201, PNG 2400×1350 @1.6MB; public `/cover/covers/:id.png` → 200;
`/cover/v1*` → 404 (M2M not exposed); `/cover/edit` no-token → 403; fleetplanner migration
`20260606140000_op_cover` applied; mission-cover `/about` shows Vi5E credit. Smoketest artifact cleaned.
**Gotcha:** prod `.env` wraps `MISSIONCOVER_SERVICE_SECRET` in double quotes — compose strips them
(both services see the same 52-char value); a raw `grep|cut` keeps the quotes (54) → don't compare that way.

## Completed Step - 2026-06-06: Mission-Cover Step 4+5 — fleetplanner integration + editor (FR-P4)

Built on Step 1+2. **Where in the fleetplanner:** a dedicated operator-only page
`GET /ops/:id/cover` (NOT surgery in the 8000-line pages.ts) + a "Mission Cover" card in the
manage-workspace command rail. Operator gate = fleetoperator OR op leader (canManageOp).
- **Persistence:** new `OpCover` Prisma model (Postgres) holding only {coverId,url,w,h,preset,format}
  — pointer, not bytes. Migration `prisma/migrations/20260606140000_op_cover`. Relation `Operation.cover`.
- **Step 4 generate:** `POST /api/ops/:id/cover` builds CoverData from op (title/description/
  meetingSystem+Location/scheduledAt/units→assets/permalink→QR) → `requestCover` → upsert OpCover.
  `POST /api/ops/:id/cover/delete` clears it. Quick form (format+preset) on the cover page.
- **Step 5 editor:** `GET /ops/:id/cover/edit` mints HMAC capability token (shared
  MISSIONCOVER_SERVICE_SECRET, algo duplicated in coverToken.ts ↔ service token.ts) → redirect to
  service `/cover/edit?token=`. Service `routes/editor.ts` serves the MissionCover SPA prefilled
  (editor.ts injects a localStorage-seed <head> script + a "Save to Op" bar) → `POST /cover/edit/save`
  re-renders via `renderEngineConfig` (render.ts refactor), stores under opId, returns a signed
  result token → redirect to `GET /ops/:id/cover/saved` which verifies + persists OpCover.
- **Caddy:** now exposes `/cover/edit*` (token-gated); `/cover/v1*` stays 404 (M2M internal only).
- New fleetplanner env `MISSIONCOVER_PUBLIC_URL` (editor redirect base).
- **Cover is actually used for the op:** player page hero (`opJoinPage`), OG link-preview image
  (layout ogMeta, needs publicUrl param), and the **Discord scheduled-event image** —
  `createScheduledEvent` prefers `op.cover.url` over the opType image (getOperation now includes
  `cover`), and `updateScheduledEventImage()` PATCHes the event live on cover (re)generate/save.
- **Optional wizard step:** Create-Event wizard checkbox `openCover` → create handler redirects to
  `/ops/:id/cover` when ticked (op must exist first, so it's post-create, not a pre-create step).
Build = Docker only (no local pnpm). User deploys. First `--build` is the real typecheck.

## Completed Step - 2026-06-06: Fleetplanner — JSON fleet import (FR-P2, CCU-Game format)

Profile page bulk-import of owned ships from a CCU-Game JSON export. `services/fleetImport.ts`
`importUserFleet(userId, raw)`: parse the array, match each `name` to the ship catalog
(case-insensitive + light fuzzy contains), upsert `UserShip` with `shipname`→nickname; returns
{added, already, unmatched}. Route `POST /profile/fleet-import`; profile UI gets an "Import fleet
(JSON)" textarea with the format hint. **In-process** module (not a deployed microservice — pure
DB-bound, no benefit to a network hop; service-shaped boundary keeps it extractable). `UserShip` is
unique per (user, model) so duplicate hulls collapse to one owned entry (true multi-hull = future
schema change). **Verified on prod DB**: example JSON → 2 added, 1 duplicate collapsed, bogus name
reported unmatched. Build + 235 tests pass.

## Completed Step - 2026-06-06: Fleetplanner — vehicle-carrier capability + operator attach

User: a ground vehicle can only attach to a CAPABLE ship (Paladin no, Perseus/Asgard yes, fighters
never); the operator backend must also be able to attach one.
- `shipCanCarryVehicle(ship)` (scwiki.ts): true only if the catalog `cargo_grids` has an opening
  ≥ 2.4 × 2.4 × ≥4 m. Verified on prod catalog: Paladin grid 1.25×1.25×5 → no; Perseus
  10×2.5×7.5 + Asgard 6.25×5×11.25 → yes; fighters (no grid) → no; a vehicle never carries one.
- `registerUnit` enforces it on vehicle attach (throws "This ship cannot carry a ground vehicle").
- Player page + manage shell only show "Add a ground vehicle" on capable ships. Manage: vehicles
  nest under their carrier card; the operator can add/remove a vehicle (capable ships only).
- **Verified on prod DB** (temp data): Paladin attach blocked, Perseus attach allowed. Build + 235
  tests pass.

## Completed Step - 2026-06-06: Fleetplanner — ground vehicles as crewable sub-units carried by a ship

User: a ground vehicle is added to a CAPABLE ship before accepting; the operator accepts the
"ship + vehicle". Chosen model (via question): vehicle = its own crewable unit linked to a carrier
ship.
- Schema: `FleetUnit.carrierUnitId` self-relation (onDelete Cascade) + migration
  `20260606130000_fleet_unit_carrier_vehicle`; `unitType` adds `vehicle`. Migration applied on prod.
- `registerUnit`: a vehicle is a catalog pick (`shipId`) attached to a ship unit (`carrierUnitId`,
  same op, carrier must be a ship); inherits the carrier's status; seats via `specForShip`.
  `categoryForUnit`/`matchesCategory`: a vehicle counts as **ground**.
- `setUnitStatus` cascades accept/reject to the carrier's vehicles (and frees their seats on
  reject) — accepting/rejecting the ship decides its vehicles too.
- Player page: vehicles render **nested under their carrier** with claim/release seats; a captain
  can **Add a ground vehicle** to their ship (catalog search) + **Withdraw** it. Join assistant:
  when no open seat exists, defaults to **Offer** and disables the **Seat** option.
- Manage board excludes vehicles from the slot-assign list.
- **Verified on prod Postgres** (temp data, 6/6 PASS): attach, status-inherit, own seats,
  accept-cascade, reject-cascade, reject-frees-seats. Build + 235 tests pass.

## Completed Step - 2026-06-06: Mission-Cover microservice — Step 1+2 scaffold (FR-P4)

Implementing [docs/FR-P4-mission-cover-service.md](FR-P4-mission-cover-service.md). New self-contained
microservice `apps/mission-cover` (`@rdoc-suite/mission-cover`, container `rdoc-suite-mission-cover`):
- **engine/** = MissionCover Gen2 copied verbatim from `addOns/MissionCover/MissionCover` (own npm build → `engine/dist/index.html`).
- **Server-render** via Playwright headless Chromium: seed the engine's localStorage keys
  (`star-citizen-cover-generator-config`/`-bg`) → load `engine/dist/index.html` → screenshot the
  cover export-root node. Config injection needs NO engine logic change (engine already hydrates
  from localStorage); only minimal engine hooks: `id="cover-export-root"` on the cover node +
  fixed Vi5E credit (vi5e.net / twitch.tv/vi5e / youtube @Vi5E_).
- **API (M2M, Bearer MISSIONCOVER_SERVICE_SECRET):** `POST /v1/covers` (op payload → render+store),
  `GET /v1/covers/:id` (meta), `GET /covers/:id.png` (public read-only, unguessable id).
- Artifacts in own volume `mission_cover_data:/app/data/covers`. Fleetplanner stays thin: client
  `coverService.ts` (mirrors bridgeFetch), stores only opId→url, env-gated like BRIDGE_FLEET_SECRET.
Decisions: engine **copied** (not submodule); MVP **auto-render only** (editor = later phase).
Defer: actual deploy (user deploys). Build is Docker-only (no local pnpm/npm per project rules).

## Completed Step - 2026-06-06: Fleetplanner — reject frees seats; edit/withdraw own ship before accept

User bugs: (1) editing your offered ship was only possible AFTER accept (wrong order — want it
while offering); (2) a rejected ship still left you "holding a seat"; (3) couldn't withdraw your
ship.
- `setUnitStatus("rejected")` now clears all seat occupants of that unit. **Verified on prod DB**
  (temp data): captain seated after accept → 0 occupied after reject.
- `opJoinPage.hasSeat` counts **accepted** units only (a pending/rejected unit no longer shows
  "You hold a seat").
- Player page shows the viewer's **own pending ships** with a seat-edit form (rename + enable/
  disable) and a **Withdraw ship** button — so seats are configured while the ship is still
  pending (before accept). Accepted own ships also get Withdraw. Shared `seatEditDetails` +
  `withdrawShipForm` helpers; both reuse the captain-gated `/units/:id/seats` + `/units/:id/delete`
  routes with `ui=player`. Build + 235 tests pass.

## Completed Step - 2026-06-06: Fleetplanner — same-unit seat move, captain-leave guard, player seat editing

User feedback on the player roster:
- **Same-unit seat move:** `claimSeat` now releases any seat the user already holds in THAT unit
  before taking the new one (switch instead of double-book). Cross-unit still blocked by
  `assertUserCanTakeSeat`.
- **Captain leaving the pilot seat:** when the viewer is the unit captain, the roster Claim
  buttons show a `confirm()` warning (empties the pilot seat / may lose Command Net voice / make
  sure someone else captains it). When a claim actually vacates the order-0 (pilot) seat,
  `claimSeat` reports it → the `/api/seats/:id/claim` route writes an audit entry and **DMs the op
  leaders** ("X left the captain seat of <ship> — may need a new captain"). Best-effort notify.
- **Player edits their offered ship's seats:** the Accepted Units roster now shows a collapsible
  "Edit seats" form on units the viewer captains — rename seats + toggle availability (e.g. a
  Paladin captain disables 2 of 3 gunners). Posts to the existing `/units/:id/seats` (already
  captain-gated), `ui=player` → returns to the player page. Pilot seat stays always-active.
Build + 235 tests pass.

## Completed Step - 2026-06-06: Fleetplanner — player page shows accepted units + inline self-edit

User: on the player event page a participant couldn't see the accepted composition/ships/squads
or edit their own signup (no edit-mode button — edit directly on the page).
- New **Accepted Units** section on `opJoinPage`: each accepted ship/fireteam with its seats
  (label + occupant), crew count, and **inline controls — no edit mode**: open seats show a
  **Claim** button, the viewer's own seat shows **You + Release** (`unclaim`), others show the name.
- Aside: waitlisted players get a **Withdraw request** button (`crew-requests/remove`, self).
- "You're signed up" copy now points to the Accepted Units roster for release / seat change.
All self-service routes already existed + are self-gated; posts use `ui=player` → return to the
player page. Build + 235 tests pass.

## Completed Step - 2026-06-06: Fleetplanner — element-level (AJAX) updates for manage actions

User: don't reload the whole page on actions — update only the changed element. Implemented a
delegated `submit` interceptor on `.mg-work` (persists across swaps): action POSTs (accept /
reject / claim / assign / offer / voice-move / requirement edits …) are `fetch`ed, the response
(it follows the 302 to the manage GET) is parsed, and ONLY the `.mg-work` innerHTML is swapped —
the active tab is preserved (`activate(currentTab)`), per-element handlers re-bound (`bindWork()`),
and the server flash shown as a transient in-place banner. Refactor details:
- All per-element binding (tab clicks, ship search, unit-type toggle + validation, crew drag&drop)
  moved into a re-callable `bindWork()`; the submit interceptor + rail jump-links bind once.
- Crew drag-drop assignment uses `requestSubmit()` (fires the submit event → AJAX) instead of
  `form.submit()` (which bypasses it).
- **status/delete forms are excluded** (they change the spine/rail that live OUTSIDE `.mg-work`, so
  they full-reload). Non-OK responses or a response without `.mg-work` fall back to native submit /
  full navigation (covers errors + the delete→ops-list redirect).
Verified: build + 235 tests; rendered manage `<script>` syntax-checked (1 script OK, has the
delegated submit + requestSubmit).

## Completed Step - 2026-06-06: Fleetplanner — assistant-like manage page (attention tabs)

User: make the manage page more assistant-like; tabs ARE allowed; active tab = yellow, tabs
needing attention = gold outline; Voice belongs in a tab (not the bottom of a long scroll);
surface open tasks (accept/decline, assignments); de-emphasize "Need Assignment"; navigate
without reloading the whole page.
- Re-introduced a tab bar in the `.mg-work` area (Overview / Fleet / Crew / Voice / Voice Access /
  Admin), reusing the existing panels as `.mg-tabpage`s. **Client-side switching — no page reload.**
- **Active tab = yellow** (`--gold` bg); **attention tabs = gold outline + dot** (`tabAttn`:
  overview when pending/unassigned units, crew when open seats / crew requests, admin when
  unanswered questions). Default tab = first attention tab → operator lands where action is needed.
- Rail "Needs you" → **"Open tasks"** with action-phrased items (Accept/decline N pending, Assign N,
  Fill N seats, Answer N) that **jump to the relevant tab** (no reload).
- Voice channels now live in the **Voice tab**; "Need Assignment" lives inside the Crew tab (no
  longer an always-present top panel). `actionDetailsPanel` (event facts + status row) stays above
  the tabs.
- Partial updates: tab navigation is reload-free; action posts still redirect back to the same tab
  (`?tab=` preserved). Full AJAX form submission (no reload on accept/claim) is a noted follow-up.

## Completed Step - 2026-06-06: Fleetplanner — collapsible board sub-sections + status row polish

User feedback on the manage Fleet Requirements board + status controls:
- **Pending review / Unassigned accepted** are now `<details>`: Pending is `open` (needs action);
  Unassigned opens only when there are pending units, else collapsed (reduces clutter).
- **Status-change row:** the CURRENT status renders as a solid **green** disabled chip (always
  visible), the other statuses are full-size `btn` (were too-small `btn-sm`).

## Completed Step - 2026-06-06: Fleetplanner — render briefing Markdown + wizard Markdown help

User: render the mission briefing (Markdown) nicely + add Markdown help while creating.
- New XSS-safe `renderMarkdown()` in `web/render.ts` (escape-first, then #/##/### headings,
  **bold**, *italic*, `code`, - lists, [text](https url) links, paragraphs, `<br>`) + `.md` CSS.
  Used on the player event page briefing + the manage shell briefing (were raw pre-wrap text).
- Wizard Briefing step: collapsible "Markdown help" cheatsheet; upgraded the live-preview
  `renderMd` (headings/bold/links/lists). (Discord renders its own Markdown for the event
  description, so no change needed there.)

## Completed Step - 2026-06-06: Fleetplanner — composition category is a hint, not a gate

User: "subcapital does not match capital" blocked assignment, but a subcapital with punch can
fill a capital role — let the FleetOperator decide. `assertRequirementFitsUnit` no longer throws
on a ship↔slot category mismatch; the board still flags it (✓ marks a match) but the operator
chooses. Kept the structural guards (slot belongs to op, not full, valid category, FPS squad
only into fps/ground/any). Dropped the now-unused `shipCategory` import.

## Completed Step - 2026-06-06: Fleetplanner — richer Create-Event wizard Review step

The wizard Review (step 5) only re-listed the same 7 facts as the Summary aside (thin + redundant).
New `renderReview()` builds a full pre-publish recap: event facts + Participants (min/max) +
Fleet Requirements list (category — label ×count) + rendered Briefing preview. `show()` calls it
instead of the plain `dl(review)`. Client-only (reads form + compositionJson), no backend change.

## Completed Step - 2026-06-06: Analysis — addOns/ overview + Mission-Cover microservice report

User: analyse `addOns/`, write overview + report for adding the cover generator as a **service**.
Two add-ons (`addOns/CCO`, `addOns/MissionCover`) — both standalone SC mission-briefing
**cover/poster image generators**, no backend, no suite integration.
**Decision (user):** build **MissionCover (Gen 2)** as a **standalone microservice** in the suite
(`apps/mission-cover`, own container `rdoc-suite-mission-cover`), **server-render (Option C)** via
headless Chromium. Fleetplanner stays thin: M2M API (Bearer secret, same pattern as
`BRIDGE_FLEET_SECRET`/`bridgeFetch`) sends op data, service renders + stores + returns image
**links**. Module stays self-contained. **CCO branding + author Vi5E (YouTube/Twitch links) stay.**
Deliverable: design doc `docs/FR-P4-mission-cover-service.md` (FeatureRequest, Prio 4). No code yet.

## Completed Step - 2026-06-06: Fleetplanner — fix dead Create-Event wizard (TDZ) + premature submit

Bug (user-reported: Continue dead, templates unselectable, "Save as Draft" submits from any step):
the wizard `<script>` called `filterLoc()` at init → `syncLabel()` → `updateAside()`, which reads
the `summary` const declared LATER → `ReferenceError: Cannot access 'summary' before initialization`
(temporal dead zone). The whole IIFE threw → every handler (Continue/Back/template-select/comp
editor) never attached. Only the native `type=submit` "Save as Draft" worked (no JS needed),
which is why pressing it submitted from any step. Fix:
- Defer the initial `filterLoc()` call to the end of the IIFE (after summary/ready/review consts).
- Remove the always-visible "Save as Draft" button (premature submit, bypassed the wizard).
- Add a form submit guard: submit blocked unless on the Review step; Enter advances the step.
- Final step "Create Event" is the only submit (creates the draft → lands in manage to open).
Verified via DOM-shim run in the container (INIT OK + Continue advances) + build + 235 tests.

## Completed Step - 2026-06-06: Fleetplanner — greenfield manage workspace (branch feat/manage-workspace), Phase 1

User: rebuild the `/ops/:id/manage` operator UI greenfield, max usability, stop using the old V2
tabbed GUI. Phase 1 (this step) replaces the tabbed `opv2` shell with a workflow workspace —
NO markup/logic loss, panels reused:
- **Status spine** (Draft → Open → Locked → Starting → Live → Done) replacing the flat status tags.
- **Sticky command rail**: *Next step* (single primary status-transition button per state),
  *Needs you* (pending units / unassigned accepted / open seats / unanswered questions → jump
  links), *Readiness* (voice channel / leaders / voice enabled / min players), Delete.
- **Single-scroll work column** with anchored sections (Briefing & Fleet Requirements, Fleet
  units, Crew & seats, Voice channels, Voice access, Admin) — the former tab panels stacked,
  reused verbatim (overviewPanel/fleetPanel/crewPanel/voicePanel/commandersPanel/adminPanel).
- Dropped the tab nav + `tabPages`/`tabPage`/`shellLink` dead code. CSS `mg-*` in render.ts.
Build + tests pass.

**Phase 2 (accept-into-slot + auto-match):** `POST /api/ops/:id/units/:unitId/accept` gains an
optional `requirementId` — slots the unit in the same action (idempotent; also slots an
already-accepted unit without re-pending; full/mismatch → accepted unslotted). The board lists
pending + unassigned-accepted units with a slot `<select>` defaulted to `suggestSlot()` (✓ marks
category match) + Accept/Assign/Reject. **Phase 3 (edit-on-demand):** Briefing section renders
read-first with a collapsible "✎ Edit event details" form (was always-open). Build + 235 tests pass.

## Completed Step - 2026-06-06: Fleetplanner — modernize the operator manage shell (kill old opv2 look)

Done: `.opv2-shell` full-width (dropped 1180 cap), `.opv2-hero h1` large sans (was mono/cyan/
uppercase), `.opv2-tab` normal-case 600-weight (was mono uppercase). CSS-only in render.ts, no
markup change. Build + 235 tests pass.


The redesign modernized the player event page but `/ops/:id/manage` (opDetailPageV2) still wore
the old `opv2-*` terminal styling: `.opv2-shell` capped at 1180px (dead side margins), mono/cyan/
uppercase hero title, terminal segmented tabs. `opv2-*` classes are used ONLY by the manage shell,
so restyle that CSS in `web/render.ts` to match the player aesthetic — full width, large sans hero
title, softer tabs. No markup change. Build-verify; deploy.

## Completed Step - 2026-06-06: Fleetplanner greenfield redesign (branch feat/fleetmanager-redesign)

Verified: `pnpm --filter @rdoc-suite/fleetplanner build` + `test` (235) pass after each phase.
Commits on branch `feat/fleetmanager-redesign`: 96bf4dd (join assistant), dfc555f (voice access),
440f1f2 (overview cards), e2ead1f (composition board). NOT yet merged to master / deployed —
awaiting review per "on a new branch".

Approved greenfield redesign (the ASCII-mockup design). Replace the old interface; build from a
shared partial vocabulary. Extends `docs/FR-P1-fleetplanner-gui-ux-implementation.md`.

Phases (one commit each, build-verified):
1. **Join assistant (event page).** Replace the 3 anchor "I want to join" links with a
   radio-driven assistant that reveals the relevant sub-form inline (assign / claim seat / offer
   ship) — CSS-only disclosure, no dead anchors. (`opJoinPage`.)
2. **Voice access admin (Command Net / Global Radio Net).** Per the authoritative
   `companion-voice-architecture.md` two-net model. Relabel guild settings
   `commanderVoiceRoleId`→"Command Net Role", `globalVoiceRoleId`→"Global Radio Net Role" with
   help text; restructure the per-op Commanders tab into a clear two-net "Voice Access" panel
   (who has Command Net, who has Global Radio Net, grant/revoke). Backed by existing
   `missionVoiceParticipant` + `listMissionCommanders` — no schema change.
3. **Overview cards.** Add fill bar + my-signup badge + relative day buckets + filter bar to
   `homePage` (`opCard` partial).
4. **Composition Board** (manage Fleet tab) per `composition-rebuild-plan.md` §3.1 — Req/Acc/Open
   matrix + assign-to-slot. (May land as a follow-up phase.)

No schema migration intended. Code-first, compile-last; CHANGELOG under [Unreleased].

## Completed Step - 2026-06-06: Fleetplanner — player event page layout fix

Live screenshot review (Admiral, public Testing Operation): Fleet Requirements table rendered
unreadable — labels broke one char per line ("Fig/ht/er/Sq/ua/dr/on/s") and the header
collided ("REQUIREREQUESTED"). Cause: `.req-name strong { overflow-wrap: anywhere }` + label
column `minmax(0,1fr)` (collapses to ~50px) inside the cramped `.join-row2` half-column.
Also large dead margins left/right from `.event-shell` max-width 1180 on wide monitors.

Fix (CSS in `opJoinPage`): remove the char-shredding overflow-wrap (→ normal word wrap), label
column `minmax(8rem,1fr)` + narrower numeric cols. Shell: dropped the `max-width` cap entirely
(`width:100%`) — `.main` is already full-width with 3rem page padding, so the cap was the sole
source of the dead left/right margins. Build passed.

## Completed Step - 2026-06-06: Fleetplanner — remove Classic create View entirely

Verified: `pnpm --filter @rdoc-suite/fleetplanner build` + `test` (235) pass. Commit + deploy
by the user/agent.

User: the wizard is the only event-create UI. Remove the classic create form path + the
alt/neu toggle.

- `routes/web.ts`: delete the `/ui-mode` route (+ `fpui` cookie). `GET /ops/new` now 302 →
  `/ops/new/wizard` (preserve `_guild`); it no longer renders `opFormPage` for new ops.
- `web/pages.ts`: remove the wizard "↩ Classic form" link + `.wiz-classic` CSS, and the
  "✨ Assistent (neu)" link in `opFormPage`.
- `opFormPage` stays — it is still the **edit** form (`GET /ops/:id/edit`). Only its dead
  new-op branches become unreachable.

No schema migration. Code-first, compile-last; CHANGELOG under [Unreleased].

## Completed Step - 2026-06-06: Fleetplanner player/operator UI design-fix (post-Codex review)

Verification: `pnpm --filter @rdoc-suite/fleetplanner build` (tsc) passed locally. Commit + deploy
left to the user.

Review of the Codex wizard/join-view work (commits 7ecd050→d9fca90) against
`docs/GUI Architekturplan-Assistenssystem-MissonCreationFlow.md` +
`docs/FR-P1-fleetplanner-gui-ux-implementation.md` found design errors. Fix:

1. **Ship-offer flow missing (feature gap).** Player page "Offer a ship" pointed at
   `#signup` with no ship form. Add a real `#offer-ship` register-unit form on the player
   page (`opJoinPage`), reusing the existing `POST /api/ops/:id/units` (ui=player → returns
   to player page) + owned-ship/catalog-search/unit-type JS. FR-P1 Phase-3 "offer a ship".
2. **Player/leader page split.** `opJoinPage` was doing double duty — Audit-Log + question
   answer-forms (management) rendered inside the player signup page for leaders. Strip those
   from `opJoinPage` (pure player view: own questions read + ask-question). Move Questions
   (with answer) + Audit-Log panels into the manage shell `opDetailPageV2` Admin tab (the
   only place they belong; opDetailPageV2 previously rendered neither).
3. **Route collapse.** `/ops/:id/join` now 302 → `/ops/:id` (single canonical player route);
   update crew-redirect + questions POST redirects accordingly. `/ops/:id` loads ownedShips +
   composition slots for the offer form.
4. **Dead `viewAs` role-simulator removed.** `?viewAs=<role>` simulation in `opDetailPageV2`
   (replaced earlier by the explicit Operator/Player switch) is dead plumbing — remove opt +
   web.ts wiring + simulation block.
5. **Guest no longer sees operator shell.** Guest on a public op `/ops/:id/manage` 302 →
   `/ops/:id` (player view) instead of rendering the redacted management shell.

Follow-up (same review): `POST /ops/new` redirected the operator to the player page `/ops/:id`
after creating an op — wrong for the creator, who needs to open it / add leaders / launch voice.
Now redirects to `/ops/:id/manage`. (Wizard "Save as Draft" + "Create Event" both create a draft
by design; opening stays on the proper status control so Discord/voice hooks fire.)

No schema migration. Code-first, compile-last; CHANGELOG under [Unreleased].

## Completed Step - 2026-06-06: Fleetplanner final player-first UI replacement

Replaced the old operation detail default with the final player-first event UI. `/ops/:id` becomes
the public/player signup experience, Fleet Operators get a clear Manage Event entry point, and the
legacy management shell moves behind `/ops/:id/manage`. Redesign the player view around the agreed
layout: event hero, facts, "I want to join" assistant, Open Seats, Fleet Requirements with
Requested/Fulfilled/Open Slots semantics, briefing, questions, and My Signup. No schema migration.

Verification: `pnpm --filter @rdoc-suite/fleetplanner build` and `pnpm --filter
@rdoc-suite/fleetplanner test` passed locally.

## Completed Step - 2026-06-06: Fleetplanner explicit player signup preview

Fixed the remaining UX confusion for Fleet Operators: the operator page still shows the management
shell by design, and the old "View as" role selector only simulated roles inside that shell. Replace
it with an explicit Operator View / Player Signup View switch that links directly to `/ops/:id/join`,
so Fleet Operators can verify the real player signup experience from the event page. No schema
migration.

Verification: `pnpm --filter @rdoc-suite/fleetplanner build` and `pnpm --filter
@rdoc-suite/fleetplanner test` passed locally.

## Completed Step - 2026-06-06: Fleetplanner player default route fix

Fixed the FR-P1 GUI UX rollout gap: the participant join page exists at `/ops/:id/join`, but the
normal event link `/ops/:id` still opens the operator/detail shell for regular authenticated
players. Redirect regular non-leader viewers from the default event URL to the focused join page,
while keeping explicit tabs such as `?tab=fleet` available for seat selection. No schema migration.

Verification: `pnpm --filter @rdoc-suite/fleetplanner build` and `pnpm --filter
@rdoc-suite/fleetplanner test` passed locally.

## Completed Step - 2026-06-06: Fleetplanner P1 GUI UX implementation

Implemented the P1 Fleetplanner GUI UX baseline from
`docs/FR-P1-fleetplanner-gui-ux-implementation.md`: rename visible Composition/Fleet Needs
wording to Fleet Requirements, show Requested/Fulfilled/Open Slots semantics based on accepted
units with pending/extra indicators, and clean up the participant join view so normal players see
English event facts, join choices, Open Seats, Fleet Requirements, and their signup status without
operator/admin controls. No schema migration intended.

Verification: `pnpm --filter @rdoc-suite/fleetplanner db:generate`, `pnpm --filter
@rdoc-suite/fleetplanner build`, and `pnpm --filter @rdoc-suite/fleetplanner test` all passed
locally.

## Queued / Planned Step - 2026-06-06: Mission Creation Flow — Admin-Wizard (Phase 1, branch feat/mission-creation-wizard)

Implementierung gestartet auf Branch `feat/mission-creation-wizard` für FR-P1-eventcreation-simplification
(+ Inhalt aus `docs/GUI Architekturplan-Assistenssystem-MissonCreationFlow.md`).

**Phasen-Plan** (eine Scheibe pro Commit, jede für sich lauffähig):
- **Phase 1 (dieser Step): Admin-Wizard-Scaffold.** Stepped single-page Op-Erstellung
  (`opWizardPage` in [pages.ts](apps/fleetplanner/src/web/pages.ts)) als geführter Flow:
  Grundlagen → Ort → Sichtbarkeit/Voice → Briefing → Vorschau. Client-seitige Schritt-Navigation
  (progressive reveal, FR-P1 open-decision #1 „stepped single page first"), Per-Step-Validierung,
  Review vor Submit. Postet auf die BESTEHENDE `POST /ops/new` (gleiche Feldnamen) — kein
  Schema-/Backend-Change, kein Risiko. Route `GET /ops/new/wizard`; Link von `/ops/new`.
- Phase 2: Mobile/Join-View (responsive Variante von `opDetailPageV2`).
- Phase 3: Composition im Wizard (CompositionGroup/Requirement-Editor) + Templates
  (Tactical Strike Groups, Hator, Rockbreaker, Stormbreaker) + Min/Max-Teilnehmer.
- Phase 4: Anmelde-Assistent (will-teilnehmen → Schiff stellen / Seat claim / zuweisen lassen).
- Phase 5: Status `starting` ergänzen + AuditLog-Modell (Statuswechsel/An-/Abmeldungen) +
  „Ask the Fleetoperator"-Nachrichtenqueue. (Schema-Migration — separat.)

Kein lokaler Build (Regel 5); Code-first, Docker baut server-seitig. CHANGELOG unter [Unreleased] gepflegt.

## Queued / Planned Step - 2026-06-06: PLAN DOC - P1 Fleetplanner GUI UX implementation plan

Planning only - add a Prio-1 implementation plan for Fleetplanner GUI UX cleanup:
participant-focused join view, FleetOperator event creation framing, and terminology cleanup.
Key wording: "Composition" becomes "Fleet Requirements"; metrics become "Requested",
"Fulfilled", and "Open Slots"; per-unit crew availability remains "Open Seats".
No code or schema changes in this step. Add the plan under `docs/` and link it from
`docs/ROADMAP.md` for Claude-Code / Opus handoff.

This file is the handover log for consolidating RDCC, RDOC-RTC, and
RDOC-VoiceRelayBots into this repository.

## Queued Step - 2026-06-06: Roadmap intake — 5 neue FR-Docs + Backlog/Roadmap + 2 Quick-Win-Fixes

User-Dump (Weiterentwicklungen + Discord-Feedback) triagiert. Bestehende FR-Docs (event-distribution, federation-voice, recurring-events) unverändert; PTT-Custom-Sound bereits erledigt (commit 1efbb17).

**Neue FR-Docs (Plan, kein Code):**
- `docs/FR-P1-eventcreation-simplification.md` — Event-Anlage vereinfachen, 2 Views: Mobile-Join (Anmelder) + Admin-Wizard (assistentengeführt). „Vi5E Tools" noch zu sichten.
- `docs/FR-P2-fleet-import-json.md` — Flotten-Import via JSON (CCU-Game-Format) für UserShips; = Backlog #1 CCU Chain Import; Beispiel-JSON (Vi5E) liegt vor.
- `docs/FR-P3-roadmap-tab.md` — Roadmap-Tab: geplante Features + Reihenfolge + Auto-Ingest von Discord-Bugs/Vorschlägen (Reverse des bestehenden Feedback-Tickets-Flows) mit besserer Formatierung.
- `docs/FR-P5-rolling-crew-positions.md` — Rollierendes System: Crew rotiert Positionen alle 30 Min, default off, Leiter-Toggle.
- `docs/FR-P5-item-database.md` — Loot-/Item-DB (wer lootet was, Verteilung). Low-Prio, keine API.
- Zentrales `docs/ROADMAP.md` — Übersicht aller FRs + Bugs + Prios + Reihenfolge.

**Quick-Win-Code (Fleetplanner):**
- **404→Login bei Gast:** `/ops/:id` zeigt nicht-eingeloggten Gästen auf nicht-public Ops bisher „Operation not found" (404) — Accept-DM-Links wirken kaputt (Feedback exrelax). Fix: generische „Login erforderlich"-Seite mit Login-Link (return-to), ohne Op-Details zu leaken.
- **Fleet-Naming Captain/Pilot:** Unit-Lead-Label ist immer „Captain"; nur Capital-Ships führen „Captain", sonst „Pilot" (Feedback Mimosenherkules). Zentraler Helper `unitLeadTitle(ship)` an Lead-Label-Sites.

**Backlog:** 404-Bug + Fleet-Naming als Einträge; PTT-Sound als Done markieren.

## Queued Step - 2026-06-05: PLAN DOC — Partner Event Distribution + Federation Voice + Recurring Events

Planning only — design docs, NO code. Now **one file per feature** (split from the former combined `FR-P2-partner-events-plan.md`), each with its own FeatureRequest priority + explicit dependency block; all listed in the CLAUDE.md "Planungsdokumente" table:
- **`docs/FR-P1-event-distribution.md` (Prio 1):** cross-post a host op's Discord scheduled event into all active partner guilds, target-guild confirmation (host auto), allowlist (`PartnerSharePolicy`) + approval via named contact person (DM buttons / web inbox). Base feature, no deps.
- **`docs/FR-P3-federation-voice.md` (Prio 3):** "All on one Discord" vs "Homeoffice party" (per-guild relay bots bridge a shared LiveKit federation room), host+deputies voice line, cap 16, **relay-bots multi-session refactor** for concurrent isolated events. **Depends on FR-P1** + the refactor.
- **`docs/FR-P3-recurring-events.md` (Prio 3):** RRULE template + scheduler materialises op instances; native Discord `recurrence_rule` (approach A). Core standalone; series-distribution soft-depends on FR-P1.

No schema/code in this step — design docs only.

## Completed Step - 2026-06-05: Fleetplanner OG/embed enrichment + Guild.orgName field (public ops only) — commit f9b1865

Problem: shared op links (Discord/social unfurl) showed nothing. Two reasons: (a) only `og:title`/`description`/`image` were emitted — no structured When/System/Rendezvous/Leaders/Voice/Org/Discord; (b) non-public ops 404 to guests so they never reach the OG-bearing page. Decision (user): leave the privacy gate as-is — **embeds only for `public` ops**, no crawler/guest preview for private/partner ops. Add a new `orgName` so the embed can name the SC org separately from the Discord server name.

Scope:
- `prisma/schema.prisma` (fleetplanner): add `orgName String?` to `Guild`.
- New migration `20260605010000_guild_org_name`: `ALTER TABLE "Guild" ADD COLUMN "orgName" TEXT;`.
- `routes/guilds.ts`: settings GET select + type add `orgName`; settings POST persists trimmed/nulled `orgName` (≤80 chars).
- `web/pages.ts`: `guildSettingsPage` guild type + a new "Org name" input in the Discord-integration form; `OpDetailPageOptions` gains `guildName` + `orgName`; `opDetailPageV2` builds a multiline `ogMeta.description` (When / System · Rendezvous / Leaders / Event Voice / Org / Discord invite) reusing `fmtDate`/`systemLabel`/`eventVoiceName`.
- `routes/web.ts`: guest + authed `/ops/:id` branches select `name`+`orgName` and pass `guildName`/`orgName` into `opDetailPageV2`.

No new preview route; `opPublicPreviewPage` stays unused. Code-first, compile last; prod migration auto-runs on container start.

## Queued Step - 2026-06-05: Custom PTT sound (press + release) — user-supplied audio file, base64 in store (Companion, NO build yet)

User can replace the synthesized PTT press/release chirps with their own short audio file.
Incoming-transmission chirps stay synthesized. Scope this round: press + release only.

- `audioFeedback.ts`: `customBuffers: Partial<Record<Cue, AudioBuffer>>`; `setCustomSound(cue, ArrayBuffer | null)` decodes via the existing AudioContext; `playPttPress`/`playPttRelease` play the custom AudioBuffer when set (through the volume gate), else fall back to the synth burst. Same enabled/suppressed/volume gating.
- `store.ts`: new persisted slots `pttPressSound` / `pttReleaseSound` = `{ name, dataUrl } | null` (data URL = `data:audio/…;base64,…`), `savePttSound(cue, slot)`. base64-in-store; size cap ~512 KB raw bytes enforced at pick time.
- `SettingsModal.tsx`: per cue a row — filename, "Auswählen…" (hidden `<input type=file accept=audio/*>`, no dialog/fs plugin), "Test" (preview via `new Audio(dataUrl)`), "Zurücksetzen" (→ null = synth). Validation: decode check, size cap, duration cap ~3 s; error text on reject.
- `App.tsx`: load slots into state + push to `feedbackAudio.setCustomSound` on mount; apply + persist on save. base64↔ArrayBuffer helpers.

Limits (by design): formats = whatever Chromium/WebView2 `decodeAudioData` accepts (mp3/wav/ogg-opus/flac/m4a-aac); ≤512 KB, ≤3 s; stored base64 in settings.json (keep small). NO new Tauri plugin. **No build/tag this round — local dev test only.** Version bump deferred until we ship.

## Completed Step - 2026-06-05: OBS Application-Audio-Capture of SquadLink — force WebView2 audio in-process (Companion 1.0.3) — commit a2dd557

OBS "Application Audio Capture" (WASAPI process loopback) records silence for SquadLink because
Tauri = WebView2 (Chromium), which renders audio in a separate out-of-process audio service
(`msedgewebview2.exe` utility process), not in `rdoc-squad-link.exe`. OBS hooks the selected
window's process tree; the Chromium audio utility process is not in that tree → no audio.

Fix: set the window's `additionalBrowserArgs` in `apps/companion/src-tauri/tauri.conf.json` to add
`--disable-features=AudioServiceOutOfProcess` so audio renders in the main WebView2 process and OBS
app-capture picks it up. `additionalBrowserArgs` REPLACES Tauri's defaults, so the three Tauri
defaults (`msWebOOUI,msPdfOOUI,msSmartScreenProtection`) are kept in the same `--disable-features`
list:
`--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection,AudioServiceOutOfProcess`

No JS/Rust change; config-only. Version bump Companion 1.0.2 → 1.0.3.
Files: `apps/companion/src-tauri/tauri.conf.json`, `apps/companion/package.json`,
`apps/companion/src-tauri/Cargo.toml`, `apps/companion/src-tauri/Cargo.lock` (version).

## Completed Step - 2026-06-05: Stale mission-token deadlock blocks Bridge audio — clear on definitive-ended/401 (Companion 1.0.2 + fleetplanner backend) — commit 7f3ffca

Symptom (live, diagnosed via LiveKit prod logs): "2 participants in bridge mode, nobody can
hear each other." Server logs (`commander-bridge-1431307397842079777-w22`, 08:51): only ONE
companion ever in the LiveKit bridge room, joined alone (`numParticipants: 0`), left after ~1s
(`CLIENT_REQUEST_LEAVE`). The "2 participants" was the WS squad roster (`commander:list`),
independent of LiveKit. The DTLS-timeout WARNs are teardown noise, not the cause.

Root cause: a **stale persisted `missionToken`** + today's Bridge↔Mission exclusivity gate
(commit 9d7c68f, `missionEngaged = !!state.missionToken`, App.tsx:1131). Bridge LiveKit connect
is skipped/torn down whenever a token is present (App.tsx:489/511/1137). The mission poll only
clears a stale token when `pinnedOpId !== null` (in-memory ref, null after restart, App.tsx:967),
and a 401 (expired token) hits `if (!res.ok) return` (App.tsx:953) → never cleared. So a token
from an already-ended/expired op deadlocks Bridge audio forever while the WS roster still shows
the user. Backend `/api/companion/mission-voice` overloads `op: null` for BOTH "op ended" (clear)
and "op active, voice not opened yet" (keep) — client can't distinguish.

Fix:
- **Backend** (`apps/fleetplanner/src/routes/api.ts`): add an `ended` discriminator to the
  `op: null` responses. `ended: true` for definitive-over (no active op / guild voice off);
  `ended: false` for pending (voice session not opened yet / no LIVEKIT_URL — transient).
- **Companion** (`apps/companion/src/App.tsx` mission poll): clear mission config (→ fall back to
  Bridge) when token is dead: `res.status === 401`, OR `op:null && (data.ended === true ||
  pinnedOpId !== null)`. Keep waiting silently on pending (`op:null && ended !== true` &&
  not pinned) and on transient non-401 `!res.ok`. Only show the "MISSION BEENDET" banner if we
  had actually joined (`pinnedOpId !== null`). Add `ended?: boolean` to `MissionVoiceResponse`.
  Backward compatible with old backend: `ended === undefined` → treated as pending (unchanged
  behavior for not-pinned), and expired tokens still self-heal via the 401 path.
- Self-healing: stale token clears within one 5s poll → `missionEngaged` flips false →
  bridge↔mission effect reconnects Bridge audio from `lastBridgeCredsRef` (set in bridge:joined
  even when the initial connect was skipped). No manual settings.json edit needed after deploy.
- Version bump Companion 1.0.1 → 1.0.2 (1.0.1 already released as commit 36d4a44).

Files: `apps/fleetplanner/src/routes/api.ts`, `apps/companion/src/App.tsx`,
`apps/companion/package.json`, `apps/companion/src-tauri/tauri.conf.json`,
`apps/companion/src-tauri/Cargo.toml` (version).

## Completed Step - 2026-06-05: relay-bots Buffer-Overflow + Doppel-Audio — Reader-Teardown + realtime-Mixer — commit e62ad47

Buffer-Overflow ist Backpressure, NICHT RAM. `pushPcm` schrieb PCM seriell in EINEN PassThrough
(192000 B/s realtime, Cap ~1s); >realtime → overflow → drop + Watchdog-Restart. Zwei Ursachen:
1. `subscriber.ts` hatte keinen TrackUnsubscribed/ParticipantDisconnected-Handler; reconnect/Restart
   (`new Room()`) ließ alte Reader-Loops weiterlaufen → mehrere Reader/Speaker → >realtime → Kaskade.
2. `botManager.pushPcm` hängte ALLE gleichzeitigen Speaker seriell in denselben PassThrough → 2 Speaker
   = 2×realtime + concat statt mix → overflow + Verzerrung.

Fix (relay-bots, Docker-Rebuild auf LXC 103):
- `subscriber.ts`: Reader pro track.sid in Map; dedupe bei re-Subscribe; `TrackUnsubscribed` +
  `ParticipantDisconnected` + Disconnected/disconnect() brechen Reader ab (`reader.cancel()` + Flag).
- `bot.ts`: pushPcm akkumuliert pro Speaker (jitter-cap ~200ms, trim-oldest = bounded Latenz). Neuer
  20ms-Output-Clock (`setInterval`) zieht 1 Frame/Speaker, **mischt** sample-weise (int16 sum+clamp),
  schreibt 1 gemischten 20ms-Frame in den PassThrough = exakt realtime → kein Overflow mehr. Idle-
  Speaker nach SILENCE_TIMEOUT entfernt; Mixer stoppt wenn alle idle.
Kein Companion-Bump (relay-bots ist nicht versioniert; deploy via `docker compose up -d --build relay-bots`).

## Completed Step - 2026-06-05: Companion 1.0.0 — Mission-Voice-UI-Politur + Brand-Logo — commit 60529fe

Audio-Tests (Command Net beidseitig, Global publish-only, Mission↔Bridge) erfolgreich → 1.0.0 sobald
Design stimmt. User-Vorgaben:
- Zwei Voice-Mode-Anzeigen (`MissionVoicePanel.tsx`) waren unstyled (CSS-Klassen `.mission-room*`
  existierten nicht in kit.css → Plain-Text). Jetzt: pro Modus eine Reihe = bordered Label-Chip
  (PTT-Button-Style) mit Status-Dot + Name + Hotkey + Meta, PTT-Button direkt daneben.
- Relabel: „Command Net (<hotkey>)" + „Global Radio Net : Permission Granted (<hotkey>)".
- Brand-Bar: nur Logo (`public/squadlink.png`, aus src-tauri/icons kopiert) statt „RDOC // SQUAD LINK"-Text.
- CSS neu in kit.css: `.cc-brand-logo`, `.mission-rooms/.mission-room/.mission-room-info/-status/-name/
  -key/-meta/.mission-ptt`.
Version 0.6.1→1.0.0 (erstes Stable). Danach: alle Releases/Tags companion-v* < 1.0.0 entfernen.

## Completed Step - 2026-06-05: Global Radio Net Doppel-Audio — RelayAudio muss publish-only sein (Companion v0.6.1) — commit b0855b1

Symptom (live verifiziert mit Hedwig): ein Commander mit Global-Net-Permission, in anderem Discord-
Channel, wird DOPPELT gehört. Bot-Mute-Test: Hedwig mutete Funkrelais-2 (ihr Channel), User sprach
Global — Hedwig hörte ihn trotzdem → die Kopie kam NICHT über den Bot.

Root Cause: `RelayAudio` ([apps/companion/src/lib/relayAudio.ts](../apps/companion/src/lib/relayAudio.ts))
wrappt `LivekitAudio`, die Klasse subscribed+attached ALLE Remote-Audio-Tracks (TrackSubscribed →
attachRemoteAudio). Der mission Relay-Raum (`fg-…`) ist aber PUBLISH-ONLY — nur die RelayBots dürfen
konsumieren (companion-voice-architecture.md §3: Global Radio Net = Broadcast via RelayBots in Discord-
Channels). Da jeder Companion im Relay-Raum die anderen direkt via LiveKit hört, entsteht: Bot-Kopie
(Discord) + LiveKit-Direkt-Kopie = DOPPELT; Bot-Mute entfernt nur die Bot-Kopie. NICHT „App sendet in
beide Räume" — Command-Net-Track ist bei reinem Global-PTT MUTED (per listParticipants gemessen).

Fix: `LivekitAudio` bekommt `publishOnly`-Modus (`autoSubscribe:false` beim connect + TrackSubscribed
skippt attach). `RelayAudio` nutzt `new LivekitAudio(true)`. Command-Net (FleetAudio) bleibt subscribe.
Version-Bump 0.6.0→0.6.1.

Follow-up (separat, relay-bots serverseitig): subscriber.ts hat keinen TrackUnsubscribed/Participant-
Disconnected-Handler + alle PCM in einen PassThrough; Watchdog-Restarts (buffer overflow) lassen alte
Reader-Loops weiterlaufen → kann INNERHALB eines Discord-Channels doppeln + Overflow-Kaskade. Eigener
Step (relay-bots Docker-Rebuild, nicht Companion).

## Completed Step - 2026-06-05: Bridge↔Mission room-Exklusivität im Code erzwingen (Companion v0.6.0) — commit 9d7c68f

Doc-Enforcement (#2) der Mode-Transitions: Bridge room (audioRef) darf bei aktivem Mission-Link nie
connecten. Vorher gegated auf `missionActive && missionHasCommander` → Lücke: solange commander room
noch nicht verbunden war, connectete Bridge doch (transiente Koexistenz → v0.5.21-Einweg-Bug).
Fix in [apps/companion/src/App.tsx](../apps/companion/src/App.tsx): Master-Gate auf `missionToken`
(=Mission-Link engaged, gesetzt bei Link, gecleart bei Mission-Ende).
- WS-Handler `bridge:joined` + `audio:enable`: `audio.connect()` nur noch wenn `!missionToken` (Creds
  werden weiter in lastBridgeCredsRef gemerkt für Return-to-Bridge).
- Bridge↔Mission-Effekt: `missionEngaged = !!missionToken` (Ref `missionOwnsLocalRef`→`missionEngagedRef`);
  engaged → Bridge disconnect; nicht-engaged + Creds + token/guildId → Bridge reconnect. Deps
  `[missionToken, token, guildId]`.
Resultat: Link → Bridge sofort raus, Mission-Räume rein; Bridge bleibt aus solange Mission; Mission-Ende
→ Bridge zurück (sofern Bridge-Gate Creds liefert). Strukturelle Garantie statt nur v0.5.21-Mitigation.
Version 0.5.21→0.6.0. Danach: alle GitHub-Releases/Tags companion-v* < 0.6.0 entfernen.

## Completed Step - 2026-06-05: Architektur-Doc — Mode-Transitions (Bridge↔Mission exklusiv) explizit — commit bd743dd

User-Klarstellung: Bridge room und Missionsräume sind room-level EXKLUSIV. Sobald der Mission-
Config-Link kommt, MUSS die Companion den Bridge room SOFORT verlassen und die Missionsräume betreten
(Commander immer; Relay wenn Global-Radio-Net-Berechtigung). Bridge Mode ist NUR aktiv solange der
User NICHT in einer Mission ist. Mission-Ende → zurück zu Bridge Mode NUR wenn die User-Rolle das
Bridge-Gate erfüllt. Doc-Ergänzung in `docs/companion-voice-architecture.md` (neuer Abschnitt
"Mode Transitions"). Bezug: der v0.5.21-Bug (ea6546f) entstand genau durch transiente Koexistenz
Bridge+Commander; die Doc verbietet diese Koexistenz jetzt explizit. Code-Enforcement (Bridge room
bei Mission garantiert ungeconnected statt transient flackernd) = separater Folge-Step.

## Completed Step - 2026-06-05: Command Net stabiles Einweg-Audio — LivekitAudio.disconnect() löscht fremde <audio> global (Companion v0.5.21) — commit ea6546f

Live mit Hedwig per `listParticipants` + Companion-Log (v0.5.19) gemessen: beide Publisher OK
(Track toggelt LIVE/MUTED korrekt mit PTT), Hedwig hört dich — du hörst Hedwig NICHT. Listener-Bug
auf deiner Seite, stabil (nicht der Flap aus v0.5.20).

Root Cause: in Mission laufen ZWEI `LivekitAudio`-Instanzen parallel — der mission commander room
(FleetAudio, identity=fleetplanner-cuid) UND der bridge/guild room (audioRef, identity=Discord-ID).
Beide attachen ihre Remote-`<audio>` an `document.body` mit `data-dccc-track`. Wenn der bridge room
in Mission abgebaut wird (`reason=1`), ruft `LivekitAudio.disconnect()`
([apps/companion/src/lib/livekit.ts](../apps/companion/src/lib/livekit.ts) ~L407):
`document.querySelectorAll("audio[data-dccc-track]").forEach(el => el.remove())` — das entfernt
ALLE solchen Elemente GLOBAL, also auch das des commander rooms. Folge: commander-Remote-Audio
(Hedwig) verschwindet, dein Mic-Publish bleibt → „Hedwig hört mich, ich höre Hedwig nicht", stabil
bis der commander room neu attached. Selbe Klasse: `data-dccc-sink`/`data-dccc-primer` global removed.

Fix: disconnect-Cleanup auf die eigene Instanz scopen — nur die Elemente aus `this.attachedRemotes`
entfernen (srcObject=null + remove), statt global per querySelectorAll. Koexistierende Rooms bleiben
unberührt. Version-Bump 0.5.20→0.5.21.

## Completed Step - 2026-06-05: Command Net flapping one-way audio — Discord-voice-gate Hysterese (Companion v0.5.20) — commit 6828d39

Symptom (live mit Hedwig diagnostiziert): im Commander Net (Mission, LiveKit `fc-<uuid>`-Raum)
hört mal der eine den anderen nicht, „wer als letztes joined wird gehört", Sprachindikator an/aus.
KEINE identity-Collision (zwei distinkte fleetplanner-userId-cuids im fc-Raum), KEIN fixes Einweg.
Per `listParticipants`-Messung: während Hedwig redete war ihr Track `LIVE`, der eigene Track die
ganze Zeit `MUTED` → PTT-1 entmutet nicht.

Root Cause: Companion mission-poll läuft alle **5s** ([apps/companion/src/App.tsx](../apps/companion/src/App.tsx)).
EIN einzelner Poll mit `discordVoice.ok=false` reißt sofort den commander room ab (`missionCommanderRef.disconnect()`,
L999-1003) + setzt `missionDiscordVoiceOk=false` → PTT-1 zwingt MUTE (L285-289). Das Gate
`missionDiscordVoiceState` ([apps/fleetplanner/src/routes/api.ts](../apps/fleetplanner/src/routes/api.ts) L376)
hängt an Bridge→Bot Discord-voice-state, der flaky/stale ist (Bot loggte 0 voiceState-Events) →
Gate flappt true↔false → commander room churnt (CLIENT_REQUEST_LEAVE alle paar s, beobachtet) →
Audio bricht beide Richtungen, versetzt pro User = „last joined wins". Channel-übergreifend (jeder
in seinem relaybot-Unit-Channel) ist GEWOLLT und vom Gate erlaubt — Problem ist nur das Flappen.

Fix (Companion, ursachenunabhängig robust): Grace-Fenster `COMMANDER_GATE_GRACE_MS=20s`. Nach dem
letzten echten `ok` toleriert der Poll transiente `ok=false` bis zur Grace, statt sofort abzureißen.
`commanderOk = discordVoiceOk || (now - lastCommanderOkAt < grace)` ersetzt `discordVoiceOk` an allen
COMMANDER-Gates (Teardown L999, Connect L1009, missionHasCommander L1072, missionDiscordVoiceOk L1075,
commanderPttActive L1079). Grace startet erst NACH erstem echten ok (init 0) → wer das Gate nie
besteht kriegt keine falsche Grace; echtes Verlassen (>20s) reißt weiterhin ab. Relay/Global-Pfad
unangetastet. Version-Bump 0.5.19→0.5.20.

Follow-up (separat, nicht in diesem Step): warum Bot 0 voiceState-Events loggt (GuildVoiceStates-Intent
/ stale UserVoiceState) — die eigentliche Flap-Quelle serverseitig härten.

## Completed Step - 2026-06-05: Fix "Relay bots sync failed (401)" — relay-admin Secret-Mismatch — commit a7ace6c

Deployed (relay-bots recreated, `[Admin] listening`). Verifiziert aus fleetplanner-Container:
authed (RELAY_BOTS_ADMIN_SECRET)=200, noauth=401. Sync muss neu angestoßen werden (Mission-Voice
neu öffnen) damit Config gepusht wird.

## Queued / Planned Step - 2026-06-05: Fix "Relay bots sync failed (401)" — relay-admin Secret-Mismatch

Regression aus dem relay-admin-Hardening (2026-06-04): relay-bots `ADMIN_PASSWORD` lag auf NEUER Var
`RELAY_ADMIN_PASSWORD`, aber Fleetplanner + Bridge senden seit jeher `RELAY_BOTS_ADMIN_SECRET` als
Basic-Auth (`admin:<secret>`) an relay-bots `/api/config` (+ metrics/restart). Mismatch → 401 „Relay
bots sync failed". Discord-Channels werden trotzdem erzeugt (eigener Discord-Pfad, kein relay-auth).
Fix: relay-bots `ADMIN_PASSWORD` = `${RELAY_BOTS_ADMIN_SECRET}` (kanonischer geteilter Secret); neue
Var entfernt. .env.prod.template dokumentiert jetzt das EINE geteilte Secret für alle 3 Parteien.
Deploy: relay-bots recreaten (nur Env).


## Completed Step - 2026-06-04: Cleanup — toten Commander-Gating-Code raus — commit a5f0739

Deployed (bridge-only, healthy, Build sauber).

## Queued / Planned Step - 2026-06-04: Cleanup — toten Commander-Gating-Code raus (post Bridge-Mode-Entkopplung)

Nach der Bridge-Mode-Entkopplung war `recheckCommanderRole` (permissions.ts) ohne Aufrufer → entfernt.
PermissionCheckResult-Reasons `no_commander_roles_configured`/`not_a_member`/`missing_commander_role`
ungenutzt → aus der Union raus. oauth.test „403 if user lacks the commander role" testete entferntes
Verhalten → gelöscht (Kommentar erklärt warum). NICHT angefasst: `GuildConfig.commanderRoleIds` +
fleetAdmin Strip-Roles/Dashboard — das sind eigene, noch genutzte Features (kein toter Code).


## Completed Step - 2026-06-04: Bridge LiveKit room weekly rotation + role-loss auto-kick — commit 4f0b113

Deployed (bridge-only, healthy). Verifiziert: `bridgeLivekitRoom(1431307397842079777)` =
`commander-bridge-1431307397842079777-w22`. Live-Migration via 60s-Recheck, role-loss-kick via
recheckBridgeAccess. Kein Companion-Bump.

## Queued / Planned Step - 2026-06-04: Bridge LiveKit room weekly rotation + role-loss auto-kick

1. **Weekly rotation:** Guild-Bridge-LiveKit-Raum rotiert alle 7 Tage. `livekit.ts`:
   `bridgeRoomRotationPeriod()` (7d-Index, Epoch 2026-01-01) + `bridgeLivekitRoom(guildId)` =
   `commander-bridge-<guild>-w<period>`; `issueLivekitToken` nutzt den rotierenden Namen. Roster-roomId
   (`bridgeRoomName`) bleibt STABIL → keine Squad-List-Churn. Live-Migration: `ws.ts` recheck (60s)
   trackt `livekitPeriod`; bei Period-Flip + Audio live → `pushAudioEnable` re-mintet + pusht frischen
   `audio:enable`-Token, Companion `audio.connect()` reißt alten Room ab + joint neuen (KEINE
   Companion-Änderung nötig). Leerer alter LiveKit-Room wird von LiveKit auto-reaped.
2. **Role-loss auto-kick:** bereits durch frühere Entkopplung — 60s-Recheck nutzt `recheckBridgeAccess`
   → wer die Bridge-Rolle (1511) verliert, fällt `checkBridgeGate` → CLOSE_FORBIDDEN, raus aus dem Raum.
Bridge-only Deploy, kein Companion-Bump.


## Queued / Planned Step - 2026-06-04: Bridge Mode entkoppelt von Commander-Rolle (per companion-voice-architecture.md)

Autoritatives Doc `docs/companion-voice-architecture.md`: Bridge Mode (kein-Mission-Modus) ist NUR
durch die Raumdock-Bridge-Rolle gegated (`bridgeRequiredRoleId`=1511124797445247096 @
`raumdockGuildId`=1431307397842079777), NICHT durch die Commander-Rolle. Commander-Rolle gehört zu
Command Net (Mission, temp-Rolle 1510192642997227602); Global Radio Net = temp-Rolle 1510192451808133210.
Code war falsch gekoppelt (OAuth-Login + WS verlangten Commander-Rolle für Bridge Mode). Fix:
- `permissions.ts`: neue `recheckBridgeAccess` (guild enabled + checkBridgeGate, KEIN Commander).
- `ws.ts handleOAuthCommander`: Connect-Gate + 60s-Recheck nutzen `recheckBridgeAccess` statt
  `recheckCommanderRole`.
- `oauth.ts`: Commander-Pflichtblock entfernt (guild enabled + Member-present + checkBridgeGate bleiben).
- DB: GlobalSettings raumdockGuildId + bridgeRequiredRoleId gesetzt.
Mission-Voice-Rollen (commanderVoiceRoleId/globalVoiceRoleId) + Fleetplanner-UI dafür = Folge-Arbeit.


## Completed Step - 2026-06-04: Companion picks up role grants live — commit dcb86e9, companion-v0.5.18

Deployed: bridge neu (healthy), Companion-Build grün → Release `RDOC.Squad.Link_0.5.18_x64-setup.exe`.
WS-Connect prüft jetzt checkBridgeGate + recheckCommanderRole live; Companion retryt 4403 alle 60s.
Rollen-Grant greift ohne Re-Login (~60s). Alte Clients bis Update: abmelden + neu anmelden.

## Queued / Planned Step - 2026-06-04: Companion picks up role grants live (4403 retry + WS-connect bridge gate)

Bug: Companion sagt dauerhaft „Bridge Mode nicht erlaubt" nachdem Admin die Rolle (CanUseBridgeMode)
gegeben hat. Ursachen: (1) Companion `ws.ts` behandelt `4403 forbidden` als terminal → kein Reconnect,
Rollen-Grant wird nie neu geprüft. (2) `bridgeRequiredRoleId`-Gate läuft NUR im OAuth-Login
(`oauth.ts`), nicht beim WS-Connect → altes Token re-evaluiert nie. Fix:
- Bridge: `checkBridgeGate({userId})` aus oauth.ts in `services/permissions.ts` extrahiert; in
  `ws.ts handleOAuthCommander` beim Connect aufgerufen (+ `recheckCommanderRole` beim Connect statt
  erst im 60s-Loop) → WS-Connect ist live-autoritativ, Reconnect reicht.
- Companion `ws.ts`: nach `4403 forbidden` langsamer Auto-Retry (60s, gedeckelt-loop) statt Dead-End
  → Rollen-Grant sickert ohne Neustart/Re-Login durch.
Companion Version-Bump 0.5.17 → 0.5.18 + Tag companion-v0.5.18.


## Completed Step - 2026-06-04: Fleetplanner Top-Nav "Unsigned Binary"-Seite

Neue Top-Nav-Seite `/why-unsigned` ("Unsigned Binary") erklärt warum die Companion-EXE (noch) nicht
Authenticode-signiert ist (SmartScreen) + alle evaluierten Optionen (Azure Trusted Signing, EV, OV,
Store/MSIX, no-sign user-bypass, EU-Individual-Geoblock) + aktueller Stand (Azure Trusted Signing
Org-Validation "Raumdock" läuft). `whyUnsignedPage` in pages.ts, Route in web.ts, Nav-Link in
render.ts (zwischen How-to und Changelog).


## Completed Step - 2026-06-04: Monitoring-Ausbau Batch 2 — commit c270a8b

Deployed + verifiziert: 6 Targets `up` (bridge/fleetplanner/livekit/node/postgres/relay-bots),
`fleetplanner_operations` 6 Serien, `bridge_ws_connections` da, `pg_up=1`. Public geblockt:
`/fleetplanner/metrics` → 404, `/metrics` → 404, `/fleetplanner` (App) → 200. Grafana Dashboard v5
(35 Panels, App-Services-Row). prom-client mit named imports (ESM-Interop). Bridge+fleetplanner
Docker-Build ohne TS-Fehler.

## Queued / Planned Step - 2026-06-04: Monitoring-Ausbau Batch 2 (fleetplanner /metrics + postgres_exporter + bridge HTTP/WS)

1. **Fleetplanner `/metrics`** (prom-client): default-Prozess-Metrics (prefix `fleetplanner_`),
   HTTP-Request-Histogram (method/route/status via onResponse-Hook), Op-Lifecycle-Gauge
   (`fleetplanner_operations` by status, async collect via Prisma groupBy). Route registriert ohne
   Base-Prefix (Caddy strippt). Scrape-Job `fleetplanner:3200`.
2. **postgres_exporter** Service (prometheuscommunity/postgres-exporter) → fleetplanner-db. Kein
   Host-Port, nur Docker-Netz. Scrape-Job `postgres-exporter:9187`. Alert PostgresDown.
3. **Bridge HTTP/WS-Metrics:** prometheusMetrics.ts auf prom-client umgestellt — default (prefix
   `bridge_`), HTTP-Histogram (onResponse), `bridge_ws_connections` Gauge (inc/dec in
   attachLifecycle/close). Bestehende `dccc_rooms_active/commanders_active/commanders_speaking`
   bleiben (als Gauges mit collect() aus rooms.globalMetrics()).
4. **SICHERHEIT:** `/fleetplanner/metrics` würde via Caddy `handle_path /fleetplanner*` öffentlich →
   Caddy-Block `handle /fleetplanner/metrics* { respond 404 }`. Prometheus scrapt intern übers
   Docker-Netz. postgres-exporter publisht keinen Port.
Deploy: caddy-rdoc + bridge + fleetplanner neu bauen, postgres-exporter + monitoring neu.


## Completed Step - 2026-06-04: Monitoring-Ausbau Batch 1 — commits b6540f2 + df18e97

Deployed + verifiziert: targets bridge/livekit/node/relay-bots alle `up`, 7 Alert-Rules geladen,
Alertmanager healthy (v0.28.1, `webhook_url_file` braucht ≥0.28), Prometheus→1 aktiver Alertmanager,
public `https://suite.raumdock.org/metrics` → 404 (geblockt), `/health` → 200, node-exporter ohne
Host-Port. **OFFEN:** Discord-Webhook ist noch Placeholder (`deploy/alertmanager/secret/discord-webhook-url`
= Beispiel-URL) → User muss echte Webhook-URL eintragen, dann liefern Alerts (kein Restart nötig,
0.28 liest die Datei beim Senden). `RelayNoAudioWhileActive` war initial „pending" — beobachten, ggf.
Schwelle/Gate justieren falls noisy.

**Nachtrag 2026-06-04:** Discord-Webhook live (Kanal 1512140718360236255, via Discord-UI erstellt —
RDOC-RTC Bot hatte kein MANAGE_WEBHOOKS, 50013). Datei `deploy/alertmanager/secret/discord-webhook-url`
gesetzt (gitignored). End-to-End verifiziert: direkter POST 204 + Synthetik-Alert durch Alertmanager,
keine notify-Errors. `RelayNoAudioWhileActive` feuert real → Schwelle/Gate evtl. nachziehen.

Grafana-Lücken-Review → Batch 1 von 2:
1. **Alerting:** Prometheus rule_files (`apps/monitoring/alerts.yml`) + Alertmanager-Service mit
   Discord-Webhook-Receiver. Rules an die Prod-Outages dieser Woche: `up==0` (ServiceDown),
   `increase(relay_watchdog_restarts_total[10m])>0` (Restart-Loop), Relay stumm während aktiv,
   `relay_bot_buffer_overflows` (robotische Stimme), Disk low. Webhook-URL als Datei-Secret
   (`deploy/alertmanager/secret/discord-webhook-url`, gitignored) — kein env-Substitution-Gefrickel.
2. **node_exporter:** Host-CPU/RAM/Disk (Disk-Fill-Vorfall 81%→52%). Kein Host-Port-Publish, nur
   Docker-Netz-Scrape. Disk-Alert <15% warn / <5% crit.
3. **relay per-bot Panels** ins Dashboard: voice_connected, buffer_bytes, overflow-rate,
   reconnect-rate (legend {{bot}}) + Watchdog-Restart-Panel. Metrics existierten, waren nur nicht visualisiert.
4. **SICHERHEIT — /metrics nicht ins Internet:** Caddy `suite.raumdock.org` Catch-all
   `reverse_proxy →:8787` exponierte bridge `/metrics` öffentlich. Fix: `handle /metrics* { respond 404 }`
   vor Catch-all. Prometheus scrapt `bridge:8787` übers Docker-Netz → unberührt. Neue Exporter
   (node-exporter/alertmanager) publishen KEINE öffentlichen Ports.
Deploy: caddy-rdoc + monitoring neu bauen, alertmanager + node-exporter neu, grafana Dashboard-Reload.
Batch 2 (separat): fleetplanner /metrics + postgres_exporter + bridge HTTP/WS-Metrics.


## Completed Step - 2026-06-04: Security-Review-Fixes (updater auth + relay-admin hardening) — commit 6304d23

Findings 1-4 fixed in commit `6304d23` (bridge updater + relay-bots adminServer).
Findings 5-6 fixed im Folge-Batch:
- **5 (Med) — Admin-CSRF:** `requireAdminSession` (`bridge/admin/middleware.ts`) prüft jetzt für
  unsafe Methoden (POST/PUT/PATCH/DELETE) Origin (Fallback Referer) gegen `OAUTH_REDIRECT_URI`-Origin
  → 403 `csrf_origin_mismatch` bei Mismatch/fehlend. Alle mutierenden Admin-Routes laufen durch diesen
  Choke-Point. GETs unberührt (Tests grün).
- **6 (Low) — Security-Header:** `onSend`-Hook in `registerAdminRoutes` setzt für alle `/admin/*`
  Responses CSP (`frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'none'`, default-src self;
  script/style behalten `'unsafe-inline'` wg. Inline-Scripts → Nonce-Härtung als Follow-up),
  X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy same-origin.

Security-Review fand 6 Findings (kein SQLi — Prisma model API). Fix in Reihenfolge:
1. **High — `bridge/routes/updater.ts:126` mint-download-token unauth:** Route authentifiziert,
   ignoriert aber `auth.ok === false` und mintet trotzdem mit `userId="auto-update"`. Fix: `401`
   zurückgeben wenn `!auth.ok` (vor dem Mint).
2. **Med — `bridge/routes/updater.ts:94` `/check` ohne Auth:** Leakt Release-Metadaten (Version/Notes/
   Asset) ohne JWT trotz Datei-Kommentar. Fix: gleiche Bearer-Auth wie mint anwenden.
3. **Med — `relay-bots/web/adminServer.ts:22` Admin offen ohne `ADMIN_PASSWORD`:** loggt nur Warnung,
   exponiert Config-Read/Write/Restart/Reload. Fix: fail-closed in Production (kein Start ohne Passwort
   außer explizit erlaubt / loopback-bind).
4. **Med — `relay-bots/web/adminServer.ts:464` Admin-XSS:** `b.name` (+ dyn. Felder) via `innerHTML`
   ohne Escaping in Metrics-Renderer. Fix: client-seitige `escapeHtml`-Helper, alle dyn. Felder escapen.
5. **Med — `bridge/.../routes.ts:643` Admin-CSRF:** nur SameSite=Lax, keine Token/Origin-Checks. (Folge,
   noch nicht in diesem Batch.)
6. **Low — Admin-HTML ohne CSP/frame-ancestors.** (Folge.)
Deploy: bridge + relay-bots Container neu bauen.

## Queued / Planned Step - 2026-06-04: Prod-Debug — Relay-Restart-Loop + Channel-Perms + Roster-Dup

Symptome Prod (10.10.10.99): Relay-Bots relayen nicht / robotische Stimme, Channel-Rechte zu
restriktiv, Duplicate-User in App. Logs (LiveKit) zeigen `voice-relay-bot-service` join → ~90s →
`CLIENT_REQUEST_LEAVE` → rejoin im Loop.
1. **Watchdog-Restart-Loop (Hauptursache Relay/robotisch):** `relay-bots/src/index.ts` Watchdog
   wertete ALLE Bots ohne Voice-Connection als „disconnected" → Neustart alle 90s. Bots joinen aber
   lazy (nur wenn Menschen im Kanal); idle = `!voiceConnected` = gesund. Fix: neues
   `BotMetrics.expectedConnected` (Menschen im Zielkanal, gesetzt in `bot.ts syncVoicePresence`);
   Watchdog restartet nur wenn erwartet-verbundene Bots alle down sind. Teardown-Loop killte Relay +
   zerhackte Live-Audio (robotisch).
2. **Channel-Rechte zu restriktiv:** `fleetplanner voiceBots.ts` setzte `@everyone deny VIEW+CONNECT`
   → nur zugewiesene Unit-Member sahen Kanal; widerspricht neuer Command-Net-Regel (Commander darf
   in JEDEN Kanal). Fix: `@everyone deny` entfernt → Kanäle erben Kategorie-Perms; Bot + Member-Allows
   bleiben. Gilt nur für NEU gelaunchte Kanäle (bestehende neu launchen).
3. **Duplicate-User:** `companion livekit.ts emitRoster` dedupt jetzt per userId (Reconnect-Race mit
   neuem identity-suffix zeigte User doppelt).
Deploy: relay-bots + fleetplanner Container neu bauen; companion neue Version.

**Nachtrag 2026-06-04 (Folge-Funde live):**
4. **Ghost-Participants / „101 im Kanal" + Command Net stumm:** `fleetplanner livekit.ts
   issueMissionVoiceToken` nutzte Identity `${userId}-${randomSuffix}` → jeder Reconnect = neuer
   Participant, SFU evictet alte nie → Räume voll Zombies. Companion keyed Remote-Audio per userId →
   stiller Ghost-Track überschrieb echten → niemand hörbar. Fix: stabile Identity (userId/relay-discordId),
   neue Connection ersetzt alte. LiveKit-Container neu gestartet zum Ghost-Flush. Commit eb4baa0.
5. **Bots löschen Channels nicht nach Op-Ende:** `voiceBots.ts cleanupOperationVoiceChannels` skippte
   Löschung wenn Channel „occupied" ODER Bridge-Occupancy unbekannt → post-op (Leute lingern / Bridge-
   Hiccup) wurde NIE gelöscht. Fix: Op ist vorbei → immer löschen (Discord trennt Nachzügler); Occupancy-
   Guard + ungenutzte bridge-Imports raus.
6. **Random-suffix Identity auch in Bridge + Unit/Global-Token** (LiveKit-Log:
   `could not restart participant` im `commander-bridge-<guild>`-Room). Gleiches Ghost-Problem in
   Squad-Link-Bridge-Room, Session-Rooms, Relay-Publisher, Fleet-Unit-/Global-Rooms. Fix: stabile
   Identity überall — `bridge/livekit.ts` (issueLivekitToken/issueSessionLivekitToken/issueRelayToken),
   `fleetplanner/livekit.ts` (issueUnitLivekitToken/issueGlobalVoiceToken). randomBytes-Imports raus.
   Bridge-Roster nutzt eigene RoomRegistry (kein Identity-Parsing) → kein Break.
Sonst: bot `shard reconnecting`→sofort `shard resumed replayed:1` = normales Discord-Gateway-Verhalten,
kein Fehler. Keine Buffer-Overflows, keine Caddy-5xx.

## Queued / Planned Step - 2026-06-03: Primäre Voice-Unit wählbar (Multi-Position-User)

Multi-Position-User (2+ akzeptierte Units) bekommen nur 1 Discord-Voice-Channel. Bisher: immer
erste Unit (createdAt). Neu: User wählt selbst ODER Missionsleiter weist zu, welche Unit der
Main-Channel ist. Default bei 2+ Units = FPS/Squad-Unit (statt nur erste).
- Schema: neues Model `OpPrimaryUnit` (operationId+userId unique → unitId, setByUserId) +
  Migration `20260603030000_op_primary_unit`. Back-Relations an User/Operation/FleetUnit.
- `services/primaryUnits.ts`: `userUnitsByUser`, `defaultPrimaryUnit` (FPS bevorzugt),
  `resolvePrimaryUnits`, `setPrimaryUnit`/`clearPrimaryUnit`, `getMultiPositionAssignments`.
- `services/voiceBots.ts moveOperationCrewToVoiceChannels`: nutzt resolvePrimaryUnits statt
  „erste Unit"; Fallback erste-mit-Channel.
- `routes/api.ts`: `POST /api/ops/:id/primary-unit` (self ODER Leader; leeres unitId = clear).
- UI `routes/web.ts`+`web/pages.ts`: Fleet-Tab Panel „Primary Voice Channel" — Dropdown pro
  Multi-Position-User (Leader sieht alle, User nur sich); Auto-Option = Default.
Deploy via Docker (Migration läuft per `migrate deploy` beim Container-Start).

## Queued / Planned Step - 2026-06-03: Channel-Restriction lockern (Global vs Command Net)

Regel-Trennung der Discord-Voice-Gate im Mission-Mode:
- **Global Radio (Relay)**: nur „selbe Discord" nötig (verknüpfter Discord-Account → Guild-Member,
  da op guild-scoped). KEIN Kanal-Zwang — Relaybot spricht für den User.
- **Command Net (Commander)**: muss im Event-Channel ODER in IRGENDEINEM Relaybot-Unit-Channel der
  Op sein (vorher: nur eigene Unit-Channels).
Backend `routes/api.ts`: `missionDiscordVoiceState` Gate = Event-Channel + alle `FleetVoiceChannel`
der Op (neue Helper `opRelayBotChannels`, alte `userMissionVoiceChannels` entfernt). Relay-Token
gated auf neuem `relayOk` (= canRelay && verknüpfter Discord), nicht mehr auf `discordVoice.ok`.
Response liefert `relayOk`. Companion `App.tsx`/`MissionVoicePanel.tsx`: `missionRelayOk` State;
Relay-Connect/PTT/Visibility nutzen `relayOk` statt commander-`discordVoiceOk`; Warn-Banner nur
noch für Commander. Companion-Build lokal/CI.

## Queued / Planned Step - 2026-06-03: Commander Mode Optik = Bridge Mode (Participant-Roster)

Bridge Mode zeigt SQUAD ROSTER (Teilnehmerliste), Command Net nur Teilnehmer-Count. Angleichen:
Command-Net zeigt jetzt COMMANDER ROSTER mit denselben `cc-prow`-Rows (Avatar, Name, Speaking,
Volume-Slider). Datenquelle = LiveKit-Presence der commanderRoom + Speaking via
`ActiveSpeakersChanged`; Namen vom Backend.
- `routes/api.ts` mission-voice: liefert `commanders:[{userId,username}]` (aus listMissionCommanders)
  damit LiveKit-Participants (name=userId) Namen kriegen.
- `lib/livekit.ts`: `RosterEntry`-Typ + `rosterChanged`-Listener; trackt remoteParticipants +
  `speakingUserIds` (ActiveSpeakersChanged), emit bei join/leave/sub/unsub/speaker-change.
- `lib/fleetAudio.ts`: `setRosterListener` Passthrough.
- `App.tsx`: `commanderRoster`/`commanderNames` State, Listener auf FleetAudio, an MissionVoicePanel.
- `components/MissionVoicePanel.tsx`: COMMANDER ROSTER Card (Self ohne Slider + Remote-Rows mit
  Volume), nur wenn commanderStatus connected.

## Queued / Planned Step - 2026-06-03: Fix Command Net — andere Commander nicht hörbar

Bug: im Command-Net-Mode (Mission `commanderRoom`, PTT-1) hört User andere Commander nicht.
Ursache: `missionCommanderRef` (FleetAudio) wird in `App.tsx` erstellt + connected, kriegt aber NIE
`applyDeviceConfig`/`setOutputMuted`/`setRemoteVolumes` — nur `audioRef` (Bridge) bekommt die beim
Mount. Folge: Command-Net-Audio spielt auf OS-Default-Output statt User-gewähltem Headset → User
hört nichts (Bridge ging, weil audioRef korrekt geroutet). Token/Grant der commanderRoom waren ok
(unique identity, canSubscribe true).
Fix: `lib/fleetAudio.ts` Passthroughs (`applyDeviceConfig`/`setOutputMuted`/`setRemoteVolumes`/
`setRemoteVolume`) zu inner LivekitAudio. `App.tsx`: vor commanderRoom-`connect` Device-Config +
outputMuted + remoteVolumes anwenden; bei Live-Änderungen (Settings-Save, Output-Mute-Toggle,
Remote-Volume-Slider) auch `missionCommanderRef` mitziehen. Companion-Build lokal/CI (Tag).

## Queued / Planned Step - 2026-06-03: Companion-Fenster breiter (Modebar-Buttons abgeschnitten)

Beim Start waren nicht alle Modebar-Buttons (SERVER WECHSELN/VOICE TO ALL/MUTE/AFK/ABMELDEN/
MISSION/⚙) sichtbar — `.cc-modebar`/`.cc-modebar-right` = flex ohne wrap, 640px zu schmal → rechts
geclippt. Fix: `tauri.conf.json` width 640→820, minWidth 560→720; `kit.css .cc-modebar-right`
`flex-wrap: wrap` + `justify-content: flex-end` als Sicherheitsnetz. Companion-Build lokal (Windows/Tauri).

## Queued / Planned Step - 2026-06-03: Mission Export — Teilnehmerliste nach Event-Ende

Feature: nach `completed`-Op die Teilnehmer-Roster anzeigen + als CSV exportieren ("Wer hat
teilgenommen"). Scope (User-Entscheidung): **zugewiesenes Roster** (keine echte Voice-Anwesenheit
— wird nirgends persistiert), Ausgabe **On-Page-Panel + CSV-Download**.
Roster-Quellen (unique pro User): Leaders (`OperationLeader.leaderRole`), Captains akzeptierter
Units, besetzte aktive Seats akzeptierter Units, manuelle `MissionVoiceParticipant` (Command Net).
- Neu: `services/participants.ts` → `getMissionParticipants(opId)` + `participantsToCsv()`.
- `routes/web.ts`: `GET /ops/:id/participants.csv` (effectiveOpRole-gated), + im Op-Detail-Loader
  Participants laden wenn `status==="completed"` und an detailPage durchreichen.
- `web/pages.ts`: `participants?`-Feld in OpDetailPageOptions, Overview-Panel "Participants"
  (nur wenn completed) mit CSV-Download-Button.
- Test: `__tests__/services/participants.test.ts`.

## Queued / Planned Step - 2026-06-03: Classic Op-Detail-Seite entfernt

`?ui=classic` Op-Detail-Ansicht komplett raus — V2 ist einzige UI. Entfernt: `opDetailPage`
(classic, ~1064 Zeilen), `opUiSwitch`-Nav-Toggle, alle `classicUrl`/"Classic UI"/"Classic Full
Controls"/"Advanced ship search"-Links, `?ui=classic` Loader-Branch + Querystring-Typ,
`.nav-ui-switch` CSS, jetzt tote Helfer `eventStatusLabel`/`discordAvatarUrl`.
`routes/web.ts` rendert immer `opDetailPageV2`.

## Queued / Planned Step - 2026-06-03: Fix FPS-Squad blockt Schiffs-Command

Bug: User in einer FPS-Squad kann kein Schiff commanden → `"Already assigned to a primary
seat in this operation"`. FPS + Schiff muss IMMER gleichzeitig gehen (vgl. M1-Entry unten).
Ursache: `assertUserCanTakeSeat` in `services/units.ts`. `categoryForUnit` gibt bei Squads mit
`requirement.category === "fps"` direkt `"fps"` zurück. `SECONDARY_ASSIGNMENT_CATEGORIES`
enthält aber nur `ground|mining|salvage|transport` — `fps` fehlt → wird als Primary behandelt →
kollidiert mit dem Schiffs-Primary-Seat.
Fix: `fps` zu `SECONDARY_ASSIGNMENT_CATEGORIES` hinzufügen (FPS = Boden-Domäne wie `ground`).
+ Test in `__tests__/services/units.test.ts`.

## Queued / Planned Step - 2026-06-03: How-To-Seite aktualisieren

Fleetplanner `pages.ts howToPage` auf aktuellen Stand bringen (`/how-to` ist bereits public, kein
Login). Login-Seite bleibt unverändert (User-Entscheidung).
- "What is this?": Mission-Voice + Companion-Hinweis ergänzt.
- Rollen-Tabelle: war nur Admiral/Crew → jetzt Superadmin/Fleetadmin/Captain/Crew (echtes
  `User.role` + `GuildMembership.role`-Modell).
- Neue Sektion "Mission voice": Command Net vs Global Radio Net + Mission-Rollen→Net-Matrix.
  Quelle: README.md "Mission role and voice concept".

## Queued / Planned Step - 2026-06-03: Multi-Position-User = 1 Voice-Channel (M1)

Problem: ein User kann Captain (Schiff) UND Seat (FPS-Squad) sein → 2 Unit-Channels. Discord erlaubt
nur 1 Voice-Channel. Aktueller Bug: `moveOperationCrewToVoiceChannels` schiebt ihn in mehrere
(letzter gewinnt, unkontrolliert), `expectedMissionVoiceChannel` erwartet nur die erste Unit →
`wrong_channel` → kein Token. Lösung M1 (erste-Zuordnung-Priorität):
- voiceBots.ts: jeden User nur EINMAL bewegen, in primäre Unit (erste per createdAt); dedupe.
- api.ts Companion-Gate: `allowedChannelIds` = ALLE Unit-Channels des Users + eventChannel
  (User darf sich frei zwischen seinen Missionskanälen bewegen, Token bleibt gültig).
- pages.ts: Multi-Position-User farblich markieren (in mehr als einer Unit/Seat).
M2/M3 (Leader Drag&Drop / Prioritäts-Tab) = späteres Projekt nach dem Event.

## Queued / Planned Step - 2026-06-03: Seat-Assign über Partner-Guilds

Folgeschritt zum Invite-Link: bei `partners`/`public`-Ops sollen im Seat-Assign-Dropdown
auch Members der aktiven Partner-Guilds auftauchen (manuell zuweisbar), nicht nur Host-Guild.
- web.ts `assignableUsers`: GuildMembership where guildId in [host, ...getActivePartnerGuildIds]
  wenn opVisibility partners/public; dedupe per user.id (user kann in beiden Guilds sein).
- Private Ops bleiben host-only (Tenant-Isolation).
- Voraussetzung Voice: Gast muss trotzdem im Host-Discord sein (Invite-Banner) — Move-Gate unverändert.

## Queued / Planned Step - 2026-06-03: Guild Discord-Invite-Link für Gäste

Cross-Org-Ops: Gäste aus Partner-Guilds (z.B. PinCodeX nur in Infinite Horizon) fehlen im
Seat-Dropdown, weil `assignableUsers` nur Host-Guild-`GuildMembership` listet (Tenant-Isolation,
web.ts) UND der Discord-Voice-Move den Host-Discord braucht. Lösung lt. User: Gäste treten dem
Event-/Host-Discord bei (Move klappt dann). Dafür: backend-konfigurierbarer permanenter
Discord-Invite-Link pro Guild.
- Schema: `Guild.discordInviteUrl String?` + Migration
- `guilds.ts` /guilds/settings GET+POST: Feld lesen/speichern (validiert: https discord invite)
- `guildSettingsPage`: Eingabefeld
- Op-Detail: Banner für Betrachter ohne Host-`GuildMembership` ("Tritt dem Event-Discord bei: <link>")
Companion eigener Name im Mission-Mode (self.username via mission-voice endpoint) = separater offener Punkt.

## Architecture Decision - 2026-06-02: Companion Voice Modes verbindlich

Authoritative doc: `docs/companion-voice-architecture.md`.

- Mission voice terms: `Command Net` is the mission commander voice path;
  `Global Radio Net` is the RelayBot broadcast path.
- Fleet-level roles (`Superadmin`, `Fleetadmin`, `Crew`) do not grant mission voice
  by themselves. The Commanders tab is a mission roster, not an admin roster.
- Mission voice access comes from accepted unit captain status, Event/Raid/Wing leader
  roles, or explicit Command Net participant assignment.
- `fleet_commander` is a mission management role for needs and unit confirmation unless
  the user is also assigned to a voice-bearing role or added explicitly.
- Bridge Mode: nur ohne aktive Mission, gated durch Raumdock Guild `1431307397842079777`
  und Rolle `1511124797445247096`.
- Commander Mode: mission-scoped Command Net fuer Captains/Commanders/voice leaders,
  temporaere Rolle `1510192642997227602`, Rolle wird bei Missionsende entzogen.
- Relay Mode / Global Radio Net: zweiter PTT, mission-scoped RelayBot broadcast, temporaere Rolle
  `1510192451808133210`, Rolle wird bei Missionsende entzogen.
- Commander Mode beendet/suspendiert Bridge Mode automatisch.
- Jede Mission hat dedizierte LiveKit-Raeume: Commander-Room und Relay-Publish-Room.
- RelayBots erstellen missionseigene Discordkanaele je zugewiesenem Schiff/Squad und bewegen
  zugewiesene User soweit moeglich in diese Kanaele.
- RelayBots muessen im Kanal des sprechenden Fleetmanagers/Commanders still sein, um
  Doppel-Audio/Echo zu vermeiden.

## Completed Step - 2026-06-02: Fleetplanner Calendar-Seite Zeitzone (war UTC)

`homePage` (Operation Calendar, [apps/fleetplanner/src/web/pages.ts]) baute `dayFormatter`/
`dayKeyFormatter`/`timeFormatter` OHNE `timeZone` → Server-System-TZ (UTC) statt Guild-TZ.
Op-Detailseiten nutzten bereits `gtz`. Calendar mischt Ops mehrerer Guilds → jede Op jetzt in
IHRER Guild-TZ (konsistent mit Detail).
- `operations.ts`: `timezone: true` in alle 4 guild-selects (listOperations/Public/Partner/AllUser)
- `pages.ts` OpListItem.guild: `timezone?: string | null`; per-TZ Intl-Formatter-Cache (`fmtsFor`),
  Tag-Gruppierung + Zeit (`fmtTime` → "20:00 CEST") pro Op-TZ; import `isValidTimezone`
Verifiziert: 18:00 UTC → 20:00 CEST (Sommer); 23:30 UTC → 00:30 CET nächster Tag-Bucket (Winter-DST).
Nicht lokal gebaut (Docker baut server-seitig).

## Completed Step - 2026-06-02: Fleetplanner Mobile-Responsive

`apps/fleetplanner/src/web/render.ts` CSS + HTML:
- Nav: `overflow-x: auto` (Basis-Regel, alle Breiten) + nav-username span hide-on-mobile
- Neuer `@media (max-width: 900px)`: op-dashboard, opv2-grid, opv2-hero auf 1fr; table horizontal-scroll; detail-row flex-wrap + strong overflow-wrap
- Mobile (680px): Touch-Targets ≥44px, seat-assign min-width fix, page-title kleiner, form-actions flex-wrap

Getestet mit headless Chromium (playwright) Harness aus der echten CSS, Viewports 375/430/820px:
horizontal-overflow-Check + Screenshots. 3 echte Bugs gefunden+gefixt:
1. `.detail-row strong` (lange Usernames) sprengte Viewport bei 375px (docW 410>375)
2. `.nav` Overflow bei 681–1120px (overflow-x war nur ≤680) → Basis-Regel
3. Tables sprengten Card/Page bei 681–900px → table-scroll von ≤680 auf ≤900 hochgezogen
Ergebnis: kein horizontal-overflow auf allen 3 Viewports.

## Queued / Planned Step - 2026-06-02: captainRoleId entfernen

`captainRoleId` ist funktionslos — `captain`-GuildRole gated keinen Route-Guard, Discord-Badge auf
Unit-Accept ist durch `commanderVoiceRoleId` ersetzt. Schema-Migration + guilds.ts + discord.ts
(`assignCaptainDiscordRole`, `removeCaptainDiscordRoles`, `configuredCaptainRoleIds`) + pages.ts.

## Queued / Planned Step - 2026-06-02: apps/error-page Microservice

Caveman-Fehlerseite als eigenständiger Node.js-Service (zero-deps, Port 9091).
Caddy handle_response @5xx + handle_errors leitet alle 5xx aus Fleetplanner und Bridge
an den Service weiter. docker-compose.prod.yml + Caddyfile angepasst.
app.ts setErrorHandler vereinfacht: nur noch JSON für /api/*, browser bekommt 5xx → Caddy.

## Queued / Planned Step - 2026-06-02: Caveman 500-Fehlerseite für Fleetplanner

Fastify setErrorHandler in app.ts — HTML-Fehlerseite für Browser-Requests bei unbehandelten
Fehlern (P2022, etc.). Caveman-Style. JSON bleibt für API-Requests (Accept: application/json).

## Queued / Planned Step - 2026-06-02: Mission Voice Roles — eigenes Panel in Guild Settings

`commanderVoiceRoleId` + `globalVoiceRoleId` aus dem Discord-Integration-Panel heraus in eigenes
Panel "Mission Voice — Companion & Relay" verschieben. Panel nur sichtbar wenn `voiceEnabled = true`.

## Queued / Planned Step - 2026-06-02: Guild eventChannelId entfernen

`Guild.eventChannelId` (Guild-Default für Discord-Event-Voice-Channel) entfernen. Per-Op
`eventVoiceChannelId`-Auswahl ist bereits implementiert und ersetzt den Guild-Default vollständig.
Schema-Migration + guilds.ts + pages.ts + discord.ts (guild-Fallback-Query raus).

## Queued / Planned Step - 2026-06-02: Dead-Code-Cleanup Fleet-Auth + Unit-Accept-DM-Fix

Handover-Dokument: `docs/handover-codex-fleet-auth-cleanup.md`

Companion: `fleetplannerAuth.ts` + `FleetVoiceModal.tsx` + Rust `start_fleet_oauth_webview` Command löschen.
Fleetplanner: `/auth/discord/companion/start|callback` + `/companion/configure` Routes entfernen.
`createCompanionSession` + `companionConfigUrl` aus Unit-Accept-Flow entfernen.
DM ohne toten Config-Link senden. Full-scope CompanionSession-Funktionen löschen wenn ungenutzt.

## Queued / Planned Step - 2026-06-02: Companion zeigt im Mission-Mode falschen (Bridge-)Roster

Bug: in MISSION MODE rendert die app parallel die bridge-connected-pane → SQUAD ROSTER zeigt
`activeCommanders` (bridge-guild-roster), nicht die mission-commander-room-teilnehmer. User sah
Leute (Headwig) "im Kanal" die nur am bridge hängen.

Fix (companion-only):
- Bridge-connected-pane (roster + bridge-PTT) wird ausgeblendet wenn `missionOwnsLocal`
  (missionActive && missionHasCommander) — die mission besitzt dann LOCAL.
- Echte mission-channel-präsenz: `FleetAudio` reicht `participantsChanged` (room.numParticipants)
  durch → `setParticipantsListener`/`getParticipantCount`. App-state `commanderParticipants`.
  MissionVoicePanel zeigt "N im Kanal" am COMMANDER-room (verbunden). Reset bei disconnect/ende.

## Queued / Planned Step - 2026-06-02: Companion Mission-Close kickt statt zu switchen

Bug: mission-token ist nicht op-gebunden; `/api/companion/mission-voice` liefert dynamisch
"nächste aktive op" → beim Schließen einer Mission sprang die App auf die nächste statt
rauszuwerfen. Fix (companion-only): `missionOpIdRef` pinnt die opId beim ersten poll; liefert
poll op:null ODER andere opId → Mission beenden (disconnect + `clearMissionConfig` stoppt
polling + missionEnded), KEIN switch. Bridge-resume via bestehendem bridge↔mission-effekt.
Re-join braucht frischen Link. `missionOpIdRef` auch in onMissionDisconnect zurückgesetzt.

## Queued / Planned Step - 2026-06-02: Companion Funk-Routing-Anzeige

App.tsx: neue "FUNK"-strip-zeile unter dem status-strip zeigt verbundenen raum + sprech-ziel.
LOKAL (PTT-1) = commander-room bei mission sonst session/guild-bridge; GLOBAL (PTT-2) =
Discord-relay. Farbe: green=sendend, cyan=verbunden, dim=–. Hotkey je kanal angezeigt. Derived
vars (missionOwnsLocal/localRoomLabel/localConnected/localSpeaking/global*). Nur UI, reuse
cc-badge/cc-status-strip. Build separat.

## Queued / Planned Step - 2026-06-01: Bridge-Zugang per Raumdock-Rolle (DB-konfigurierbar)

Bridge-mode (Squad Link) nur nutzbar mit bestimmter Discord-rolle auf dem **Raumdock-server**
(global, NICHT per-tenant). Rolle + Raumdock-guild + relay-rolle **DB-backed** (nicht .env),
konfigurierbar im bridge-admin nur durch den **protected/bootstrap-admiral** (initialer superadmin).

- **Schema** (root `prisma/schema.prisma`): neues singleton `GlobalSettings`
  (id @default("global"), raumdockGuildId?, bridgeRequiredRoleId?, relayRequiredRoleId?,
  updatedAt, updatedById). Migration unter root `prisma/migrations/`.
- **Service** `apps/bridge/src/services/globalSettings.ts`: get/save singleton (`prisma as any`).
- **oauth.ts** callback: nach userId → wenn bridgeRequiredRoleId+raumdockGuildId gesetzt →
  fetchGuildMember(RDOCRTC-bot, raumdockGuildId, userId) → rolle prüfen → sonst 403
  `missing_bridge_role`. Globaler gate vor tenant-commander-check.
- **relay.ts**: relay-rolle aus GlobalSettings statt `env.RELAY_REQUIRED_ROLE_ID`, geprüft
  gegen raumdockGuildId (global). env-var wird nicht mehr gelesen.
- **Admin-UI** (admin/routes.ts + views): "Global / Bridge Settings"-seite, gate
  `session.protected === true`. Form: raumdockGuildId, bridgeRequiredRoleId, relayRequiredRoleId.
- Rolle aktuell: 1511124797445247096 (wird per UI gesetzt, nicht hardcoded).
- Caveat: gate greift bei OAuth (wie commander-role); session-JWT-TTL → entzug erst bei ablauf.

## Queued / Planned Step - 2026-06-01: Bugfixes + Composition Schritt 1+2

- **Bug 1 (Companion):** mission-deeplink wechselte LiveKit-channel nicht — bridge-`audioRef`
  (guild) + `missionCommanderRef` liefen parallel (layering statt switch). Fix (§9-F des Plans):
  bei `missionActive && missionHasCommander` bridge-audio trennen; bei mission-ende mit
  gemerkten creds (`lastBridgeCredsRef`, gesetzt in bridge:joined/audio:enable) wieder verbinden;
  transition-guard (`missionOwnsLocalRef`) gegen reconnect-churn. bridge:joined/audio:enable
  connecten nicht während mission LOCAL besitzt.
- **Bug 2 (Fleetplanner):** Commanders-Tab listete alle guild-fleetoperators → wirkte als ob
  seat-crew drin ist. Fix: roster = nur accepted-unit-captains + manuell hinzugefügte participants.
  Fleetoperators behalten commander-zugriff per rolle (backend isCommander), werden aber nicht
  mehr auto-gelistet.
- **Composition Schritt 1:** `services/composition.ts` — pure `matchesCategory(category, unit)` +
  `suggestSlot(unit, slots)` (category↔Ship.size/career/role; nur hint, keine sperre).
- **Composition Schritt 2:** "Composition Board" (read-only) im Overview-Tab — soll/ist/offen je
  requirement + chips (filled/mismatch/open) + summe; nutzt `matchesCategory` für mismatch-flag.
  CSS `.comp-*` in render.ts. Kein Datenmodell-/Migration-Change. (Schritt 3+ aus Plan offen.)

## Queued / Planned Step - 2026-06-01: Composition-Rebuild — Plan-Dokument

User: Composition-Teil "stellenweise unlogisch / nicht intuitiv". Pain (priorisiert):
Darstellung/Übersicht, Zuordnung Units→Requirement, Gruppen/Requirements-Struktur. Tiefe:
**erst Plan-Dokument** (kein Code). → `docs/composition-rebuild-plan.md` mit Ist-Analyse
(CompositionGroup/CompositionRequirement/FleetUnit.requirementId, pages.ts groupsSection:639,
registerForm:819), Soll-Modell, UI-Vorschlag, Migration, Rollout. Code-Umbau erst nach Freigabe.

## Queued / Planned Step - 2026-06-01: Fleetplanner Op-Detail — Commanders-Tab + Overview-Metriken

Befund: `missionVoiceSection` (web/pages.ts:959, inkl. Copy-Button) war **toter Code** — nie in
einem Panel eingebunden. V2-`voicePanel` zeigte nur Room-Namen, keine Links. Darum sah der
User nie Links.

Neues Feature (entschieden mit User): voller Commander-Zugriff für manuell hinzugefügte Leute,
Persistenz via DB, neuer Tab "Commanders".

- **Schema** (`prisma/schema.prisma`): neues Model `MissionVoiceParticipant`
  (operationId, userId, addedById, createdAt; `@@unique([operationId,userId])`). Back-Relations
  auf `Operation.missionVoiceParticipants` + `User.missionVoiceParticipations`.
- **Migration**: `prisma/migrations/20260601120000_mission_voice_participant/migration.sql`
  (CREATE TABLE + FKs + indexes). Entrypoint `docker-entrypoint.sh` macht `migrate deploy`.
- **Backend** `routes/api.ts` mission-voice (`isCommander`, ~Z.1343): erweitern um
  MissionVoiceParticipant → hinzugefügte Leute kriegen `commanderRoom`. Neue Routes:
  `POST /api/ops/:id/voice-participants/add` (body userId) + `POST /api/ops/:id/voice-participants/:userId/remove`
  (beide fleetoperator + CSRF). Prisma-Zugriff via `(prisma as any)` (Client lokal noch ohne Model).
- **web.ts** Op-Detail-GET: Participants laden, `commanderLinks` bauen (captains ∪ fleetoperators
  ∪ participants → `createMissionVoiceSession` → `rdoc://mission`-Link), an Page übergeben.
- **pages.ts** `opDetailPageV2`: Tab "commanders" zu `tabNames` + `shellLink` + `activePanel`.
  `commandersPanel`: assigned Captains (mit Link+Copy), hinzugefügte Commanders (Link+Copy+Remove),
  Add-Form (assignableUsers-select). Gated canManage + voiceEnabled + globalVoiceRoom.
  Copy-Button-Pattern wie zuvor (clipboard aus Sibling-Input).
- **Mission-Overview** (overviewPanel-Metriken): Anzahl Schiffe + besetzte/unbesetzte Plätze;
  Anzahl FPS-Teams + besetzte/unbesetzte Plätze.

Composition-Umbau (User-Wunsch, "unlogisch/nicht intuitiv") = separater Schritt, erst nach
Rückfrage was konkret stört.

## Queued / Planned Step - 2026-06-01: Companion Neuarchitektur (Mission-First, 2 PTT)

Plan: `docs/companion-app-opus.md`. Reduce companion (`apps/companion/`) from 6 audio paths /
4 hotkeys / 3 auth flows to **2 PTTs**: `localHotkey` (LOCAL: guild bridge w/o mission,
mission `commanderRoom` with mission) + `globalHotkey` (RELAY: Discord relay bots, always when
`canUseRelay`). Fleetplanner OAuth + voice polling loop removed. Deep link `dccc://fleet-voice`
→ `rdoc://mission` (both schemes parsed during transition).

- `lib/config.ts`: defaults unchanged (`DEFAULT_HOTKEY`=Mouse4 → localHotkey, `DEFAULT_RELAY_HOTKEY`=R → globalHotkey).
- `lib/store.ts`: Settings type drops `hotkey`/`relayHotkey`/`commanderHotkey`/`fleetplannerToken`,
  adds `localHotkey`. `loadSettings` fallback chain `localHotkey ?? hotkey`, `globalHotkey ?? relayHotkey`.
  New `saveLocalHotkey`; remove `saveHotkey`/`saveRelayHotkey`/`saveCommanderHotkey`/`saveFleetplannerToken`/`clearFleetplannerToken`.
- `App.tsx`: remove fleet-voice polling effect, onFleetOAuth/onFleetSignOut/onFleetPttEvent/
  onGlobalFleetPttEvent/onGlobalMissionPtt + global-mission-hotkey effect + commander-hotkey effect.
  `handlePttEvent` branches: mission-active → `missionCommanderRef.setPttActive`, else bridge path.
  Mission polling response reduced to `commanderRoom` only. Header Fleetplanner block removed.
- `components/MissionVoicePanel.tsx`: single-room (commander) only.
- `components/SettingsModal.tsx` + `MissionLinkModal.tsx`: hotkey fields 4→2, link placeholder rdoc://.
- `src-tauri/tauri.conf.json` + `src-tauri/src/lib.rs`: register both `rdoc` + `dccc` schemes.
- Backend `apps/fleetplanner/src/routes/api.ts`: `mission-voice` drops `globalRoom` (commanderRoom
  is authoritative); `/api/companion/voice` retired; link gen → `rdoc://mission`. `web.ts:424` same.
- **Hard ordering dep:** backend `globalRoom` drop must release together with frontend mission-poll
  change (old app reads `data.op.globalRoom.room`).

## Queued / Planned Step - 2026-06-01: Fleetplanner Discord event header image from opType

`createScheduledEvent` and `updateScheduledEvent` in `services/discord.ts` never sent an
`image` field — assets existed in `public/mission-images/` but were unused for Discord events.

- `discord.ts`: add `opTypeImageDataUri()` helper (reads PNG from `public/mission-images/`,
  returns base64 data URI); add `opType?` to both function signatures; spread `image` into
  both body variants (VOICE + EXTERNAL).
- `routes/web.ts`: pass `opType: updatedOp.opType` in the `updateScheduledEvent` call.

## Queued / Planned Step - 2026-06-01: Fleetplanner security review → docs/security-review.md

Static security audit of `apps/fleetplanner/src/`. No code changes — documentation only.
Findings: 0 critical, 3 medium (no rate limiting, bot token in diagnostics object, missing
guild membership check on fleetoperator voice-token), 4 low/info. SQL injection and XSS
vectors: none. Dependencies: no known CVEs.

## Queued / Planned Step - 2026-06-01: Per-guild timezone (default Europe/Berlin)

Fleetplanner previously parsed and displayed all operation dates in UTC. Operators
schedule ops in their local timezone; UTC dates were confusing.

- Schema: `Guild.timezone String @default("Europe/Berlin")` + migration
  `20260601000000_guild_timezone`.
- `apps/fleetplanner/src/lib/timezone.ts`: new IANA tz helpers —
  `TIMEZONE_OPTIONS` (18 common zones), `isValidTimezone`, `fmtDateTz` (display),
  `fmtDateLocalTz` (datetime-local input value), `parseDateLocalTz` (parse input
  as wall-clock in guild tz). Uses only `Intl.DateTimeFormat` — no extra deps.
- `web/pages.ts`: `fmtDate(d, tz?)` + `fmtDateLocal(d, tz?)` delegate to tz helpers
  (default Europe/Berlin). Op detail page + form use `opts.guildTimezone`. Guild
  settings form: timezone `<select>` with 18 options.
- `routes/guilds.ts`: read + save `timezone` in GET/POST `/guilds/settings`.
- `routes/web.ts`: fetch guild timezone for op-detail GET, new-op GET/POST,
  edit-op GET/POST; replace `parseUtcDateTimeLocal` with `parseDateLocalTz`.

## Queued / Planned Step - 2026-06-01: Raid Planer → op-native "Voice Control" (Option B)

Decision: the bridge Raid Planer (live Discord voice member control) is NOT ported as a
standalone `/admin/bridge` panel. Instead its core function (pull crew into voice channels)
is folded into the **operation detail page**, scoped to the op's units + their Discord voice
channels — because moving crew belongs to running an operation, not a generic admin tool.

- New `apps/fleetplanner/src/services/opVoice.ts`: `buildOpVoiceControl(op)` (per-unit crew +
  each member's live voice location from a bridge voice-states snapshot), `moveUnitCrewToChannel`,
  `moveOpMemberToUnit`. Crew = unit captain + seat-assigned users; mapped to Discord IDs via
  `UserIdentity(provider=discord)`. Moves go through the bridge move API (RDOC-RTC bot has
  MOVE_MEMBERS). Members not in any voice channel are skipped (Discord can't move them).
- `web/pages.ts` `opDetailPage`: new "Voice Control" section (per unit: crew list w/ location
  tags + "Pull all crew here" + per-member "Move here"). Gated: fleetoperator + voiceEnabled +
  bridgeConfigured + op open/in_progress + units have Discord voice channels.
- `routes/web.ts`: GET /ops/:id builds voiceControl when gated; POST /ops/:id/voice/move-unit/:unitId
  and /ops/:id/voice/move-member/:unitId/:userId (requireOpRole fleetoperator + CSRF).

The bridge `/admin/raid-planer` (arbitrary live drag-drop + strategy channels + channel reorder)
stays on the bridge admin UI for non-op voice shuffling; op-bound crew moves now live in fleetplanner.

## Queued / Planned Step - 2026-06-01: Fleetplanner absorbs bridge admin (Option B, Phase 4) — companion downloads, relay metrics, refresh

Ports the remaining medium/low items. Only **Raid Planer** (real-time drag-drop) now stays
on the bridge admin UI; everything else is covered in fleetplanner `/admin/bridge`.

Bridge `routes/fleetInternal.ts`:
- Companion download tokens (global): `GET/POST /internal/fleet/companion-downloads`,
  `DELETE .../companion-downloads/:id`, `GET /internal/fleet/companion-release` (diagnostic).
  Mint returns the absolute bridge `/download/companion/<token>` URL.
- `POST /internal/fleet/guilds/:g/members/:userId/dm-download-link` — mint + DM via bot.

Fleetplanner:
- `services/bridge.ts`: list/mint/revoke companion downloads, getCompanionRelease, dm link.
- `routes/bridgeAdmin.ts`: `/admin/bridge/:g/downloads` (+ /dm, /:id/revoke); relay-bots GET now
  also fetches metrics (best-effort).
- `web/pages.ts`: new `bridgeDownloadsPage` (release info + mint + DM + token list); relay-bots
  page renders a metrics snapshot block; "Downloads" link in guild header; "↻ Refresh" links on
  dashboard + discord-voice (server-rendered snapshots, no SSE).

Remaining: Raid Planer port (deferred), then sunset bridge `/admin/*` HTML.

## Queued / Planned Step - 2026-06-01: Fleetplanner absorbs bridge admin (Option B, Phase 3) — complete the Admins panel

Phase 1 only did add/remove admin. Phase 3 finishes the Admins panel: role change
(promote/demote, guarded) + admin invite links (mint/list/revoke). Companion-download
tokens, relay-bots live metrics, dashboard SSE refresh, and Raid Planer still NOT ported.

Bridge:
- `services/fleetAdmin.ts`: `setAdminRoleSystem(guildId, userId, role)` — mirrors setAdminRole
  guards (no protected target, never demote last admiral) without the caller-admiral check.
- `routes/fleetInternal.ts`: `POST .../admins/:userId/role`, `GET/POST .../invites`,
  `DELETE .../invites/:id`. Mint returns the absolute bridge `/admin/invite/<token>` URL
  (built from OAUTH_REDIRECT_URI origin) so fleetplanner needn't know the bridge public host.

Fleetplanner:
- `services/bridge.ts`: setBridgeAdminRole, listBridgeInvites, mintBridgeInvite, revokeBridgeInvite.
- `routes/bridgeAdmin.ts`: role/invite routes; guild-detail GET now fetches invites + shows
  fresh-invite banner via `?fresh_url=`.
- `web/pages.ts`: admin rows gain a role <select>; new "Admin invite links" panel (list + mint
  form + revoke). Invite link is consumed on the bridge (Discord OAuth), single-use.

## Queued / Planned Step - 2026-06-01: Fleetplanner absorbs bridge admin (Option B, Phase 2) — Dashboard, Sessions, Relay Bots, Discord Voice

Phase 1 only ported config+admins+monitoring+audit; the bridge `/admin/*` UI still has
more panels. Phase 2 ports four more into fleetplanner `/admin/bridge/:guildId` via the
same `/internal/fleet/*` M2M API pattern. Raid Planer (real-time drag-drop + SSE + 1735-line
admin.js) NOT ported — deferred (would duplicate a complex real-time UI; bridge admin keeps it).

Bridge:
- New `apps/bridge/src/services/fleetAdmin.ts`: `fleetDashboard(guildId)` (commander roster +
  health, focused subset of admin loadDashboardData WITHOUT channelMirror) +
  `stripCommanderRoles(guildId, userId)` (reuses fetchGuildMember + removeGuildMemberRole).
- `apps/bridge/src/routes/fleetInternal.ts`: add endpoints —
  - `GET  /internal/fleet/guilds/:g/dashboard`
  - `DELETE /internal/fleet/guilds/:g/commander-roles/:userId`
  - Sessions: `GET/POST .../sessions`, `GET .../sessions/:id`, `POST .../sessions/:id/end`,
    `POST .../sessions/:id/invites` (returns plaintext once), `POST .../sessions/:id/invites/:inviteId/revoke`
  - Relay bots (singleton, not guild-scoped): `GET/POST /internal/fleet/relay-bots/config`,
    `GET /internal/fleet/relay-bots/metrics`, `POST /internal/fleet/relay-bots/restart`
  - Discord voice: `GET .../discord/voice-states`, `GET .../discord/roles`,
    `PATCH .../discord/members/:userId/channel`, `PUT/DELETE .../discord/members/:userId/roles/:roleId`

Fleetplanner:
- `apps/fleetplanner/src/services/bridge.ts`: client methods + inline types for all of the above.
- `apps/fleetplanner/src/routes/bridgeAdmin.ts`: superadmin-gated routes + SSR pages. Discord
  Voice is server-rendered (form POST → redirect), NOT the live-polling JS the bridge uses.
- `apps/fleetplanner/src/web/pages.ts`: dashboard / sessions list+detail / relay-bots / discord-voice
  render fns + links on the guild detail page.

## Queued / Planned Step - 2026-06-01: Fleetplanner absorbs bridge admin config (Option B, Phase 1)

Two web UIs / two logins (bridge `/admin/*` on SQLite vs. fleetplanner `/fleetplanner`
on PostgreSQL) confuse operators. Decision: fleetplanner superadmin manages bridge guild
config without opening the bridge admin UI. Bridge exposes a machine-to-machine API; bridge
admin UI kept running (phased sunset later). Plan: `docs/handover.to.opus-model.md`.

Bridge side (Phase 1):
- `apps/bridge/src/config/env.ts`: add `BRIDGE_FLEET_SECRET` (min 32, optional). When set,
  enables `/internal/fleet/*`. Separate from `INTERNAL_BRIDGE_SECRET` (bot-only, min 16).
- New `apps/bridge/src/routes/fleetInternal.ts`: Bearer-auth (`BRIDGE_FLEET_SECRET`) M2M API.
  503 when secret unset, 401 on wrong secret. Endpoints: GET/POST guild config, GET/POST/DELETE
  guild admins, GET monitoring, GET audit. Zod-validated, snowflake regex `/^[0-9]{17,20}$/`.
  Admin DELETE bypasses the "byUserId must be admiral" check via direct `deleteMany`
  (guards `protected: false` so the seeded admiral can't be removed by fleetplanner).
- `apps/bridge/src/app.ts`: register `registerFleetInternalRoutes`.

Fleetplanner side (Phase 2):
- `apps/fleetplanner/src/config/env.ts`: add `BRIDGE_INTERNAL_URL` (default `http://bridge:8787`)
  + `BRIDGE_FLEET_SECRET` (min 32, optional; hides Bridge section when unset).
- New `apps/fleetplanner/src/services/bridge.ts`: fetch+bearer client (pattern from
  `services/relayBots.ts`). Types redeclared inline (no bridge package dep).
- New `apps/fleetplanner/src/routes/bridgeAdmin.ts`: superadmin-gated `/admin/bridge*` routes.
  Registered in `app.ts`.
- `apps/fleetplanner/src/web/pages.ts`: bridge overview/config/monitoring/audit render fns;
  "Bridge" nav link shown only when `bridgeConfigured()`.

Phase 3: `.env.example` / `.env.prod.template` (user must edit if permission-blocked),
CLAUDE.md admin section + Quirks (same secret in BOTH .env entries). Raid Planer + bridge
sessions NOT touched (deferred). Verification sequence in handover §8.

## Queued / Planned Step - 2026-06-01: Remove `/cc` bot command — bridge guild-enable via web UI + env admin seed

Bridge guild config (`guildConfig.enabled`, commander roles) was only settable via the
Discord `/cc` slash command. Companion login `guild_not_enabled` for Raumdock because no
`/cc enable` was run. Move management to the bridge admin web UI (which already does
enable + commander roles) and remove `/cc` entirely.

- Bridge env: add `BRIDGE_SUPERADMIN_DISCORD_ID` + `BRIDGE_SUPERADMIN_GUILD_ID`
  ([apps/bridge/src/config/env.ts](apps/bridge/src/config/env.ts)).
- `seedSuperadmin()` in [apps/bridge/src/services/admins.ts](apps/bridge/src/services/admins.ts):
  idempotent `addAdmin({role:"admiral",protected:true})` on boot — replaces `/cc admin add`
  bootstrap. Called from bridge startup.
- Delete `/cc`: remove [apps/bot/src/commands/cc.ts](apps/bot/src/commands/cc.ts) +
  [apps/bot/src/services/guildConfig.ts](apps/bot/src/services/guildConfig.ts) (only cc imported it);
  `registerSlashCommands` PUTs empty body (deregisters global cmd); drop InteractionCreate handler
  in [apps/bot/src/index.ts](apps/bot/src/index.ts).
- Docs: CLAUDE.md admin section, docs/admin-guide.md, .env.example, .env.prod.template.
- Operator flow: set the two env vars → log into `suite.raumdock.org/admin` → enable guild +
  set commander roles in web UI. Plan: `.claude/plans/snappy-drifting-phoenix.md`.

## Queued / Planned Step - 2026-05-31: Remaining Codex items (#2 token scope, #4 capabilities, #6/#7 deep link) + env doc

- **#2 voice-link token scope:** `POST /api/ops/:opId/voice-links` + `/api/companion/generate-voice-link/:userId`
  currently mint full `CompanionSession` tokens for other users (authenticate as that
  user against all companion endpoints). Replace with a dedicated, narrowly-scoped
  mission-voice token (only `/api/companion/mission-voice`), short-lived.
- **#4 `/suite/capabilities`:** VERIFIED INTENTIONAL — `canUseRelay: false` is marked
  "decision pending" and `canUseFleetTools: false` is "web-first, not a companion
  feature" in the route. Not a bug; left unchanged.
- **#6/#7 `dccc://fleet-voice`:** add real handler so clicking the link configures the
  Companion (token+url) instead of paste-only. Mirror existing `dccc://` webview
  interception / single-instance arg path; emit `fleet-voice-configured`.
- **env doc:** add `DISCORD_FLEETPLANNER_CLIENT_SECRET` to fleetplanner `.env.example`.

## Queued / Planned Step - 2026-05-31: Fleetplanner web-login must use Fleetplanner OAuth client (not Companion/RDOC-RTC)

Bug: `apps/fleetplanner/src/auth/providers.ts` `discordOAuthClientId()` falls back to
`DISCORD_COMPANION_BOT_ID` / `DISCORD_RDOCRTC_CLIENT_ID`, so the normal Fleetplanner
web-login emits authorize links with the Companion/RDOC-RTC client_id
(1507722962919227452). Wrong — that client is Companion-only.

Fix:
- `config/env.ts`: add `DISCORD_FLEETPLANNER_CLIENT_SECRET` (optional).
- `auth/providers.ts`: split client selection. Web login:
  `discordOAuthClientId()` = `DISCORD_FLEETPLANNER_CLIENT_ID ?? DISCORD_CLIENT_ID` (NO
  companion/rdocrtc fallback). New `discordOAuthClientSecret()` =
  `DISCORD_FLEETPLANNER_CLIENT_SECRET ?? DISCORD_CLIENT_SECRET`. `discordEnabled()` =
  both present. `discordExchange()` uses `discordOAuthClientSecret()` not raw
  `DISCORD_CLIENT_SECRET`.
- `auth/discord.ts`: same split if still used; no companion/rdocrtc fallback.
- Companion OAuth (`/auth/discord/companion/*`) keeps `DISCORD_COMPANION_BOT_ID`/`_KEY`.
- Tests: web `/auth/discord/start` → client_id = FLEETPLANNER_CLIENT_ID;
  `/auth/discord/companion/start` → client_id = COMPANION_BOT_ID; only-companion-set ⇒
  `discordEnabled()` false for web.

## Queued / Planned Step - 2026-05-31: Mission Voice flow fixes (Codex review)

Found via Codex review of the new Fleetcommander/Mission-Voice path. Fixing 3:

1. **Response-shape mismatch (critical).** `GET /api/companion/mission-voice` success
   branch in `apps/fleetplanner/src/routes/api.ts` returns flat `{ opId, opTitle, ... }`
   while every "no session" branch returns `{ op: null }` and the companion
   (`apps/companion/src/App.tsx`) reads `data.op`. So an ACTIVE mission was seen as
   "no mission". Fix: wrap success payload in `op: { ... }`.

2. **Mission mouse-hotkeys dead (#3).** Commander/Global mission PTT effects in App.tsx
   only attach window keyboard listeners and `return` early on `isMouseHotkey`. Default
   `commanderHotkey` is `Mouse5` → never fires unless the UI button is clicked. Fix:
   subscribe to the Rust `"hotkey"` events for mission commander/global, matching the
   stored accelerator (same mechanism bridge PTT uses via setupHotkey/rdev).

3. **Silent Discord role grant/revoke (#5).** `apps/fleetplanner/src/services/voiceSession.ts`
   swallows role grant/revoke errors, so fleetplanner can show "mission voice active"
   even though Discord roles were never set. Fix: surface/log failures instead of
   swallowing.

Not fixing now (logged for later): voice-link token scope too broad (#2), bridge
`/suite/capabilities` reports fleet/relay false (#4), `dccc://fleet-voice` is paste-only,
no OS deep-link handler (#6/#7).

## Queued / Planned Step - 2026-05-31: Companion Fleetcommander Mode + Mission Voice Integration

Fleetplanner:
- GET /api/companion/mission-voice (Bearer companionSession): returns globalRoom+commanderRoom tokens for active op
- POST /api/companion/generate-voice-link/:userId: SuperAdmin/fleetoperator creates per-user companion session; returns dccc://fleet-voice link
- Op detail page: "Fleet Voice Links" section (open/in_progress + rooms exist) — shows dccc:// link per accepted captain + per fleetoperator
- Rust lib.rs: add dccc://fleet-voice?token=...&url=... handler → emits fleet-voice-configured event

Companion:
- lib/missionVoice.ts: 2 FleetAudio instances (commanderRef, globalRef), polls /api/companion/mission-voice every 30s
- AppState: add missionActive, missionOpTitle, missionHasCommander, commanderStatus, globalStatus, commanderPttActive, globalPttActive, commanderHotkey, globalHotkey
- AppState: remove fleetStatus, globalFleetStatus, fleetPttActive, globalFleetPttActive, fleetRoomName (keep FLEET unit room button in bridge mode)
- components/MissionVoicePanel.tsx: COMMANDER + GLOBAL PTT buttons, op title, DISCONNECT
- Mode banner: top strip shows "MISSION MODE" (cyan) or "BRIDGE MODE" (dark) at all times
- Store + Settings: commanderHotkey (default Mouse5), globalHotkey (default F9)
- Auto-connect on boot via stored missionToken + fleetplannerUrl

## Queued / Planned Step - 2026-05-31: Fleetplanner Mission Voice Sessions + Voice Permission flag

Schema:
- `Guild.voiceEnabled Boolean @default(false)` — feature flag; only SuperAdmin can set
- `Guild.commanderVoiceRoleId String?` — Discord role granted to Command Net users when mission voice is live
- `Operation.globalVoiceRoom String?` — LiveKit room name (random, stored on first open/in_progress)
- `Operation.commanderVoiceRoom String?` — LiveKit room name (random, stored on first open/in_progress)
Migration: 20260531005000_voice_session

Env: `RAUMDOCK_GUILD_ID` — guild always permitted to use voice regardless of voiceEnabled flag.

New service `apps/fleetplanner/src/services/voiceSession.ts`:
- `hasVoicePermission(guildId)` → Guild.voiceEnabled OR guildId === RAUMDOCK_GUILD_ID
- `openMissionVoiceSession(operationId)` — stores random room names in DB, grants Global Radio Net and Command Net roles based on the mission voice matrix
- `closeMissionVoiceSession(operationId)` — deletes LiveKit rooms, revokes both roles, clears room names
- `cleanupStaleVoiceSessions(log)` — called from scheduler: revoke+close ops older than 24h that still have rooms

Wire api.ts:
- status → "open" or "in_progress": call openMissionVoiceSession (non-fatal) if hasVoicePermission
- status → "completed" or "cancelled": call closeMissionVoiceSession (non-fatal)

Guild settings:
- SuperAdmin: voiceEnabled toggle + commanderVoiceRoleId + globalVoiceRoleId fields
- Route: POST /guilds/settings/voice-permission (superadmin only)

UI gating via hasVoicePermission:
- Op detail: hide voice channel launch + relay bot sections if !hasVoicePermission
- Guild settings: hide voice bot section from non-superadmin if !hasVoicePermission

Scheduler: add cleanupStaleVoiceSessions to 60s tick in index.ts

## Queued / Planned Step - 2026-05-31: Fleetplanner VOICEBOT_ENCRYPTION_KEY (BYOK)

- `apps/fleetplanner/src/config/env.ts`: Add `VOICEBOT_ENCRYPTION_KEY` (optional, min 32).
- `apps/fleetplanner/src/services/secrets.ts`: `masterSecret()` uses `VOICEBOT_ENCRYPTION_KEY` if set; falls back to `SESSION_SECRET` with console.warn.
- `apps/fleetplanner/.env.example`: Document `VOICEBOT_ENCRYPTION_KEY` with generation instructions.
- CLAUDE.md: Document bot architecture, VOICEBOT_ENCRYPTION_KEY quirk, and "Unsupported state" error diagnosis.
- Server `.env`: `VOICEBOT_ENCRYPTION_KEY` added. After deploy, re-enter all 6 Funkrelais tokens in guild settings.

## Queued / Planned Step - 2026-05-31: Companion config.ts localhost removal + Fleetplanner Discord event voice channel

- `apps/companion/src/lib/config.ts`: Remove isDev localhost fallbacks. `DEFAULT_BRIDGE_URL` and `DEFAULT_FLEETPLANNER_URL` always point to prod.
- `apps/fleetplanner/prisma/schema.prisma`: Add `eventVoiceChannelId String?` to `Operation`.
- Migration: `20260531004000_event_voice_channel`.
- `services/discord.ts`: `createScheduledEvent` uses `op.eventVoiceChannelId ?? guild.eventChannelId` as voice channel location; after creation PATCHes the event to prepend `https://discord.com/events/{guildId}/{eventId}` as first line of description. Added `fetchGuildVoiceChannels` (type=2 filter, sorted).
- `services/operations.ts`: `CreateOperationInput` + `updateOperation` support `eventVoiceChannelId`.
- `routes/web.ts`: New-op GET fetches voice channels for selected/single guild; edit GET fetches for op's guild. Both POST handlers parse and forward `eventVoiceChannelId`.
- `web/pages.ts`: `opFormPage` shows voice channel `<select>` dropdown (optional) when channels are available.

## Queued / Planned Step - 2026-05-31: Fleetplanner Discord install diagnostics

- Add a Fleetplanner GUI test suite for the selected Discord guild that checks
  RDOC-RTC, RDOC-Fleetplanner, and configured VoiceBots for installation and
  required permissions.
- Show exact invite links and setup instructions when a bot is missing or has
  insufficient permissions.
- Link the Companion app to the Fleetplanner diagnostics page instead of
  duplicating bot setup logic in the desktop app.

Rule: before implementation changes, add a short entry under "Queued /
Planned Step" describing what will be changed. After the change, move or
copy the result into "Completed Steps" with commit id if committed.

## Current Baseline

- Repository: `RDOC-Suite`
- Created from: `RDOC-SC-Suite/RDCC`
- Initial commit: `5045813 Initial RDOC Suite shell from RDCC`
- Strategy: RDCC remains the suite shell, styling source, admin UX source,
  Discord guild authority, and deployment base.

## Source Projects

- `RDOC-SC-Suite/RDCC`: base shell, admin styling, Discord bot, guild config,
  raid planner, companion download flow, commander PTT.
- `RDOC/RDOC-RTC`: session lifecycle, Admiral/API-key auth, relay token route,
  relay-bots bridge config, monitoring, audit log, "Voice to All", richer
  companion session UX.
- `RDOC/RDOC-VoiceRelayBots`: worker service that relays LiveKit audio into
  Discord voice channels and exposes metrics/reload/voice-state APIs.

## Target Shape

```text
RDOC-Suite/
  apps/
    bridge/       # one backend for admin, auth, sessions, signaling, relay APIs
    bot/          # Discord slash commands + voice-state cache
    companion/    # RDCC-styled Tauri app with RTC features added
    relay-bots/   # imported VoiceRelayBots worker
  packages/
    shared/
    db/
  prisma/
  docs/
```

## Similar Functionality Map

| Function | RDCC | RDOC-RTC | Target |
| --- | --- | --- | --- |
| LiveKit PTT bridge | guild room per Discord guild | session room per invite | support both guild and session room modes |
| WebSocket signaling | `ptt:start/stop`, voice gating, status flags | `ptt:start/stop`, heartbeat RTT | merged protocol with guild/session context |
| Admin auth | guild-scoped Discord OAuth admins | global Discord OAuth admins + API keys | guild-scoped admins plus API credentials |
| Admin UI | RDCC styling, dashboard, raid planner, config, admins | sessions, relay bots, monitoring, audit | RDCC styling with added pages |
| Discord voice state | bot cache in DB | proxied from relay service | keep RDCC bot cache, use relay proxy as extra status source |
| Relay to Discord channels | planned bridge mode | implemented worker | import worker as `apps/relay-bots` |
| Companion | Discord OAuth, server picker, PTT roster | invite/session, Admiral mode, Voice to All | RDCC UI base with RTC features added |

## Recommended Order

1. Import RDOC-RTC schema concepts into RDCC Prisma without changing runtime code.
2. Add backend auth/API credential services needed by Admiral/API clients.
3. Add session lifecycle backend routes and tests.
4. Add RDCC-styled admin pages for Sessions and API Keys.
5. Import relay token and relay-bots config backend routes.
6. Move VoiceRelayBots into `apps/relay-bots` and convert it to pnpm workspace.
7. Add RDCC-styled Relay Bots and Discord Voice admin pages.
8. Merge monitoring and audit log.
9. Extend shared WebSocket protocol.
10. Merge companion RTC/Admiral/Voice-to-All functions into RDCC companion.
11. Update Docker Compose and deployment docs.
12. Run full build/test/smoke verification and commit stable milestones.

## Queued / Planned Step

- 2026-05-27: Create this merge log and project plan before any merge work, so
  future agents can resume from a repo-local source of truth.
- 2026-05-27: Check all source repositories (`RDOC-SC-Suite/RDCC`,
  `RDOC/RDOC-RTC`, `RDOC/RDOC-VoiceRelayBots`) for upstream changes with
  `git pull`, then bring relevant source changes into `RDOC-Suite` while
  preserving the suite repo as the independent target repository.
- 2026-05-27: Apply deployment naming decision: all web interfaces should use
  `suite.raumdock.org`; LiveKit URL should use `voice.raumdock.org`.
- 2026-05-27: Remove `/dccc` from public suite URLs. Web interfaces should be
  served from `https://suite.raumdock.org/` with empty `PUBLIC_BASE_PATH`.
- 2026-05-27: Configure new Git remote origin:
  `git@github.com:cccdemon/RDOC-Suite.git`.
- 2026-05-27: Rename Docker containers/images to the clear pattern
  `rdoc-suite-<part>` for parts like `livekit`, `bridge`, and `bot`.
- 2026-05-27: Move toward microservice architecture by adding dedicated
  Docker images/services for `monitoring` and `fleetplanner` instead of
  folding those concerns into the bridge image.
- 2026-05-27: Start one-binary Companion merge. Keep RDCC SquadLink UI as
  default, then add dormant RDOC-RTC/Suite capability plumbing for future
  role-unlocked Admiral tools and Voice-to-All without changing the normal
  Commander flow.

## Completed Steps

- 2026-05-27: Created fresh Git repository `RDOC-Suite` from RDCC shell.
  Commit: `5045813`.
- 2026-05-27: Added this merge log and initial integration plan.
  Commit: `7846263`.
- 2026-05-27: Attempted to pull source repositories before importing further
  changes.
  - `RDOC-SC-Suite/RDCC`: local branch `main`, HEAD
    `607f1fe99b7480ece952402c16ce4db4553fc418`. `git pull --ff-only`
    failed because remote is `git@github.com:head87x/rdcc.git` and GitHub SSH
    auth is unavailable in this environment (`Permission denied (publickey)`).
    HTTPS also requested credentials, so no upstream changes could be fetched.
  - `RDOC/RDOC-RTC`: local branch `better-architecture`, HEAD
    `056e7d7232a594426868726c13ee484e03fdf5a5`. `git pull --ff-only`
    failed because remote is `git@github.com:cccdemon/RDOC-RTC.git` and
    GitHub SSH auth is unavailable. HTTPS also requested credentials, so no
    upstream changes could be fetched.
  - `RDOC/RDOC-VoiceRelayBots`: local branch `main`, HEAD
    `1d32ceeb3ead7cc365e8116cc432e13ca82386a1`. HTTPS pull from
    `https://github.com/cccdemon/RDOC-VoiceRelayBots.git main` succeeded and
    reported `Already up to date`.
  - Result for `RDOC-Suite`: no source-code changes imported from upstream
    because the only reachable source repo had no new commits.
- 2026-05-27: Applied deployment naming decision.
  - Web interface / bridge public URL: `https://suite.raumdock.org`
  - Discord OAuth callback: `https://suite.raumdock.org/auth/callback`
  - LiveKit signaling URL: `wss://voice.raumdock.org`
  - Updated `.env.example`, `.env.prod.template`, `Caddyfile`,
    `docker-compose.prod.yml`, `STAND.md`, and relevant code comments.
  - Left historical `CHANGELOG.md` entries unchanged.
- 2026-05-27: Removed `/dccc` path prefix from active production config and
  docs. `PUBLIC_BASE_PATH` is now empty for production root-host routing.
- 2026-05-27: Configured Git remote `origin` as
  `git@github.com:cccdemon/RDOC-Suite.git`.
- 2026-05-27: Renamed active Docker container/image references to
  `rdoc-suite-<part>`.
  - `rdoc-suite-livekit`
  - `rdoc-suite-bridge`
  - `rdoc-suite-bot`
  - Updated compose files, production env comment, and deployment notes.
- 2026-05-27: Added first microservice split for Fleetplanner and Monitoring.
  - Imported RDOC-RTC `apps/fleetplanner` as `@rdoc-suite/fleetplanner`.
  - Added dedicated fleetplanner production image/service:
    `rdoc-suite-fleetplanner`.
  - Added dedicated Prometheus-based monitoring image/service:
    `rdoc-suite-monitoring`.
  - Routed fleetplanner via `https://suite.raumdock.org/fleetplanner`.
  - Routed monitoring via `https://suite.raumdock.org/monitoring`.
  - Added separate data volumes for fleetplanner and monitoring.
  - Ran `pnpm.cmd --filter @rdoc-suite/fleetplanner exec prisma generate
    --schema prisma/schema.prisma` and `pnpm.cmd --filter
    @rdoc-suite/fleetplanner build`; both passed.
  - Ran production compose config validation with a temporary `.env`; passed.
  - Docker image build for monitoring was not run successfully because Docker
    Desktop Linux engine was not available in this environment.
- 2026-05-27: Started one-binary Companion merge.
  - Kept `apps/companion` RDCC/SquadLink UI as the base.
  - Added `apps/companion/src/lib/suite.ts` capability lookup with
    Commander-only fallback.
  - Added dormant persisted `relayHotkey` setting for future Voice-to-All.
  - Added hidden future top-bar controls for Admiral and Voice-to-All; they
    only render if the bridge grants capabilities.
  - Added bridge route `/suite/capabilities`, authenticated by companion
    session JWT and returning conservative false capabilities for now.
  - Verified `pnpm.cmd --filter @dccc/companion build`: passed.
  - `@dccc/bridge` full build remains blocked by existing admin/db TypeScript
    issues unrelated to this route; re-check after schema/db package cleanup.
- 2026-05-27: Fixed `@dccc/bridge` TypeScript build (18 type errors resolved).
  Root cause: `packages/db/generated/client` did not exist (Prisma client
  was never generated in this repo clone). Without it, `getPrisma()` resolved
  to `any`, cascading implicit-any errors into every `.map()` callback that
  touched Phase B models. Fix: `pnpm db:generate`. No code changes required.
  `pnpm --filter @dccc/bridge build` exits 0.
- 2026-05-27: Wired `canManageSessions` in `/suite/capabilities` route.
  Route now reads `guildId` from `?guildId=` query param (companion already
  sends it), falls back to the optional JWT `guildId` claim, then calls
  `isAdmin({ guildId, userId })` against the `AdminUser` table. Returns
  `canManageSessions: true` for any user with an `AdminUser` row for that
  guild (both `admiral` and `vice_admiral` roles). `canUseRelay` and
  `canUseFleetTools` remain `false` pending their respective decisions.
  Build verified: `pnpm --filter @dccc/bridge build` exits 0.
  - Root cause: `packages/db/generated/client` did not exist (Prisma client
    was never generated in this repo clone). Without it, `getPrisma()` resolved
    to `any`, cascading implicit-any errors into every `.map()` callback that
    touched Phase B models (`AdminUser`, `AdminInviteLink`, `UserVoiceState`,
    `CompanionDownloadToken`) and producing one `{}` vs. `string` narrowing
    error at line 1370 of `admin/routes.ts`.
  - Fix: ran `pnpm db:generate` → Prisma client generated to
    `packages/db/generated/client`. No code changes required.
  - Verified: `pnpm --filter @dccc/bridge build` exits 0, no errors.
  - Note: `generated/client` is in `.gitignore`; every fresh clone needs
    `pnpm db:generate` before building. Added to the Queued-steps protocol.

## Open Decisions

- Package namespace: currently inherited as `@dccc/*`; recommended final
  namespace is `@rdoc-suite/*` or `@rdoc-sc/*`.
- Room model: support both persistent guild bridge rooms and invite-based
  session rooms, but keep one shared `RoomRegistry` implementation.
- Fleetplanner: defer until voice/session/relay consolidation is stable.
- Voice-to-All permission: not yet decided (Commander role vs. separate Discord role vs. admin-only).
- Session model: not yet decided (invite-based ops rooms vs. unified guild rooms with extra invite links).

## Decided

- **Admiral tools in Companion** (2026-05-27): `canManageSessions` is based on
  the existing RDCC `AdminUser` whitelist, guild-scoped. No separate API keys
  required for Companion Admiral tools. If a Discord user is in `AdminUser` for
  that guild, their session JWT will carry `canManageSessions: true` from the
  `/suite/capabilities` route.

## Queued / Planned Steps

- 2026-05-31: Add GitHub Actions workflow for automated companion Windows build + deploy to server.
  Primary: GH Actions Windows runner → tauri:build → SCP EXE to /opt/RDOC-Suite/downloads/ → bridge serves via updater.
  Fallback: local build script for manual upload.

- 2026-05-31: Rename all @dccc/* workspace packages to @rdoc-suite/* — package.json names, all imports, Dockerfiles, docker-compose, CLAUDE.md, pnpm-workspace.yaml.

- 2026-05-31: Mark Fleetplanner backlog item #4.2 (auto-create voice channels + assign bots) as done in FLEETPLANNER-BACKLOG.md; user confirmed it is already implemented.
- 2026-05-31: Implement Fleetplanner companion auth + global voice.
  Fleetplanner: CompanionSession DB model, Guild.globalVoiceRoleId, companion OAuth routes
  (/auth/discord/companion/start + /callback → dccc://fleet-auth?token=...),
  GET /api/companion/voice bearer-token endpoint (auto-resolves unit room + global voice gated by Discord role).
  Companion Rust: start_fleet_oauth_webview command (catches dccc://fleet-auth?token=...).
  Companion TS: fleetplannerAuth.ts, store/config fleetplannerUrl+token,
  SettingsModal fleetplannerUrl field, App.tsx: fleet OAuth flow, 20s polling,
  auto-connect FleetAudio (unit) + globalFleetRef (global voice), FLEET LOGIN/PTT/GLOBAL buttons.
- 2026-05-31: Implement Fleetplanner LiveKit voice + Companion integration.
  Fleetplanner: add livekit-server-sdk, new services/livekit.ts (issueUnitLivekitToken, per-unit rooms fleet-{opId}-unit-{unitId}),
  new GET /api/ops/:id/voice-token endpoint (auth required, auto-resolves unit from captain or crew seat).
  Companion: new lib/fleetAudio.ts (FleetAudio class wrapping LivekitAudio, direct url+token connect),
  new components/FleetVoiceModal.tsx (paste JSON token from fleetplanner op page),
  App.tsx wired: fleetStatus/fleetPttActive/fleetRoomName/fleetOpTitle state, fleetRef, FLEET button in modebar,
  mouse PTT from modebar button, disconnect on sign-out.
- 2026-05-31: Implement Fleetplanner backlog #3 — Discord reminder DMs before operation start.
  Schema: add `reminderSentAt DateTime?` to `Operation`, add `reminderOffsetMin Int @default(15)` to `Guild`.
  New migration: `20260531002000_reminder_scheduler`.
  New service: `apps/fleetplanner/src/services/reminderScheduler.ts` — 60s tick, queries ops due for reminder,
  sends DM via existing Fleetplanner Bot (`sendDiscordDm`), marks `reminderSentAt` to prevent re-send.
  Wire into `src/index.ts` alongside existing schedulers.

- 2026-05-30: Step 12 — Full build/test/smoke verification and stable commit.
  Scope: build all workspace packages, run full bridge test suite, verify compose config,
  commit all merge work, tag stable milestone.
  Results:
  - `@dccc/shared` build: exit 0
  - `@dccc/bridge` build: exit 0
  - `@dccc/companion` build (tsc + vite): exit 0
  - `@rdoc-suite/relay-bots` build: exit 0
  - `@rdoc-suite/fleetplanner` build: exit 0
  - `pnpm --filter @dccc/bridge test`: 80/80 passed (6 test files)
  - `prisma migrate status`: 11 migrations, all applied
  - `docker compose -f docker-compose.prod.yml config`: valid (exit 0)
  - Commit: `f9984e9` — 64 files, 8068 insertions, 618 deletions
  All 12 merge steps complete.

- 2026-05-30: Step 11 — Update Docker Compose and deployment docs.
  Deliverables:
  - `docker-compose.prod.yml`: add `relay-bots` service (build context `apps/relay-bots`,
    image `rdoc-suite-relay-bots:latest`, port 8788 localhost-only, config.json mounted
    from `./relay-bots.config.json` on host). monitoring `depends_on` adds relay-bots.
  - `.env.example`: add `LIVEKIT_PROMETHEUS_URL` optional var (bridge → monitoring scrape).
  - `STAND.md` (new): deployment status snapshot — what's live, what needs operator action,
    open config decisions, relay-bots config.json setup instructions.
  - Note `Caddyfile` as orphan/alternative config: prod uses Traefik (see compose comments).

- 2026-05-30: Step 10 — Companion RTC/Admiral/Voice-to-All + import RDCC mobile-PWA additions.
  Part A — RDCC import (bridge):
  - Schema: `EphemeralChannel` model added (GC'd strategy voice channels). Migration `add_ephemeral_channel`.
  - Service: `apps/bridge/src/services/bridgeEvents.ts` copied — debounced guild-state event bus.
  - Service: `apps/bridge/src/services/strategyChannels.ts` copied — on-demand voice channel create + 15-min GC.
  - Discord API: `createGuildVoiceChannel` + `bulkModifyChannelPositions` added to `auth/discord.ts`.
  - Static files copied from RDCC: `admin.mobile.css`, `manifest.webmanifest`, `sw.js`, `pwa-icons/` (5 icons).
  - `views.ts`: `layout()` gets `viewport-fit=cover`, mobile CSS link, manifest link, PWA meta tags, SW registration.
    `renderRaidPlaner` gets Strategy-Channel button (was `renderCommandPanel` in RDCC; RDOC-Suite name kept).
  - `routes.ts`: `/admin` → `/admin/` trailing-slash redirect; `GET /admin/api/live-stream` SSE (replaces
    5 s polling, backed by `bridgeEvents`); `POST /admin/api/channels/reorder`; `POST /admin/api/strategy-channel`.
    `startStrategyChannelGc()` called on app boot.
  - `admin.js`: replaced with RDCC version (optimistic moves, tap-to-move, EventSource live-stream,
    mobile guild-switcher bottom-sheet, strategy-channel dialog, channel reorder); relay-bots form/metrics
    functions (Steps 7-8) re-inserted.
  Part B — Companion Step 10:
  - New `apps/companion/src/lib/sessionApi.ts` — `joinSession(bridgeUrl, bearerToken, inviteToken)` → POST /sessions/join.
  - New `apps/companion/src/components/SessionJoinModal.tsx` — invite token entry UI (commander joins session by paste/type).
  - New `apps/companion/src/lib/relayAudio.ts` — `RelayAudio`: fetches `/relay/token` (bearer), connects second LiveKit
    room, exposes `setPttActive(bool)` to mute/unmute relay audio.
  - `App.tsx`:
    - ADMIRAL button enabled → `openUrl(${bridgeUrl}/admin/sessions)` via tauri plugin-opener.
    - VOICE TO ALL button enabled → relay PTT via `RelayAudio`; status chip on connected panel.
    - `relayHotkey` registered via setupHotkey-like listener for relay PTT (hold to talk in relay room).
    - "JOIN SESSION" button in signed-in panel → `SessionJoinModal` → on confirm: `joinSession()` +
      `ws.connectSession()` + LiveKit connect with session token.
    - Session-aware status: when in session room, shows session label instead of guild name.
    - "LEAVE SESSION" action (back to guild room).
    - AppState gains `sessionMode`, `sessionId`, `sessionLabel`, `relayConnected`, `relayPttActive`.

- 2026-05-29: Step 9 — Extend shared WebSocket protocol.
  Deliverables:
  - Protocol (`packages/shared/src/protocol.ts`):
    - Add `pong` to `ServerMessage`: `{ type: "pong"; timestamp: number; serverTime: number }`
    - Add `roomMode: "guild" | "session"` + `sessionId?: string` to `bridge:joined`
  - Validation (`packages/shared/src/validation.ts`):
    - Add `pong` schema to `serverMessageSchema`
    - Add `roomMode`, `sessionId` fields to `bridgeJoinedSchema`
  - Bridge WS (`apps/bridge/src/signaling/ws.ts`):
    - `attachLifecycle`: handle `heartbeat` by sending `pong { timestamp, serverTime }` reply
    - Add `handleSessionCommander(socket, token, sessionId)`:
      - Verify JWT → userId
      - Verify `SessionInvite.findFirst({ sessionId, usedBy: userId })` exists
      - Verify `Session.status === "active"`
      - Issue `issueSessionLivekitToken(userId, sessionId)`
      - Join `RoomRegistry` under `session-{sessionId}`
      - Send `bridge:joined` with `roomMode: "session"`, `sessionId`, LiveKit creds
      - Recheck: session still active (no Discord role check)
    - `registerWsRoute`: dispatch to `handleSessionCommander` when `sessionId` query param present
  - Companion WS (`apps/companion/src/lib/ws.ts`):
    - Track `lastHeartbeatTimestamp` per send
    - Handle `pong` message: compute RTT, expose `rtt: number | null` property
    - Notify listeners on RTT update (reuse existing `message` listener path)
    - Add `connectSession(token, sessionId)` method alongside `connect(token, guildId)`
  - Tests: extend `ws.test.ts` with session WS path + pong response

- 2026-05-29: Step 8 — Merge monitoring and audit log.
  Deliverables:
  - Prisma: `AdminAuditLog` model added to `prisma/schema.prisma`.
    New migration `add_admin_audit_log`.
  - Service: `apps/bridge/src/services/audit.ts` —
    `appendAudit` (best-effort, never throws), `listRecentAudit(guildId, limit, offset)`,
    `countAudit(guildId)`. Guild-scoped (adds `guildId?` field vs. RDOC-RTC global model).
  - Service: `apps/bridge/src/services/monitoring.ts` —
    `monitoringSnapshot()` with uptime, active rooms/commanders/speaking, system
    memory/CPU, LiveKit bandwidth scrape (optional `LIVEKIT_PROMETHEUS_URL` env var).
  - rooms.ts: `globalMetrics()` added to `RoomRegistry` — returns per-room and
    aggregate stats for the monitoring page without exposing sockets.
  - Route: `apps/bridge/src/routes/prometheusMetrics.ts` — `GET /metrics`
    Prometheus text format; exports `dccc_rooms_active`, `dccc_commanders_active`,
    `dccc_commanders_speaking`. Registered in `app.ts`.
  - Env: `LIVEKIT_PROMETHEUS_URL` optional var added to `baseEnvSchema`.
  - Admin routes (additions to `registerAdminRoutes`):
      GET  /admin/monitoring              — HTML monitoring page
      GET  /admin/monitoring/snapshot     — JSON snapshot (for page AJAX)
      GET  /admin/audit                   — HTML audit page (admiral-only)
      GET  /admin/discord-voice           — HTML Discord voice page (completing step 7)
      GET  /admin/discord/voice-states    — JSON voice-state data for Discord Voice page
      GET  /admin/discord/roles           — JSON guild roles (filtered to commanderRoleIds)
      PATCH /admin/discord/members/:userId/channel  — move guild member
      PUT   /admin/discord/members/:userId/roles/:roleId — add role
      DELETE /admin/discord/members/:userId/roles/:roleId — remove role
  - `appendAudit` wired into: invite mint, invite revoke, admin remove,
    admin role change, session create, session end.
  - Views: `renderMonitoring`, `renderAudit`, `renderDiscordVoice` added to
    `apps/bridge/src/admin/views.ts`; `renderNav` active union extended with
    `"monitoring" | "audit" | "discord-voice"` and three new nav items.
  - prometheus.yml: relay-bots scrape job uncommented.

## Completed Steps (continued)

- 2026-05-27: Session lifecycle backend — Option A (invite-based ops rooms).
  Decision: Admiral mints single-use invite tokens; Commanders redeem them
  for LiveKit credentials. No WS for session rooms (yet — step 9).
  Deliverables:
  - Prisma: `Session` + `SessionInvite` models added to schema.
    Migration `20260527213109_add_session_models` created and applied.
  - Service: `apps/bridge/src/services/sessions.ts` —
    createSession, endSession, listActiveSessions, mintSessionInvite,
    consumeSessionInvite, listSessionInvites, revokeSessionInvite.
  - LiveKit: `issueSessionLivekitToken` + `deleteSessionRoom` added to
    `apps/bridge/src/services/livekit.ts`.
  - Routes: `apps/bridge/src/routes/sessions.ts` registered in app.ts.
    POST /sessions, GET /sessions, GET /sessions/:id, DELETE /sessions/:id,
    POST /sessions/:id/invites, GET /sessions/:id/invites,
    DELETE /sessions/:id/invites/:inviteId, POST /sessions/join.
    All gated by isAdmin except POST /sessions/join (bearer JWT only).
  - Tests: `apps/bridge/src/__tests__/sessions.test.ts` — 18 tests.
    All 73 bridge tests pass.
  - Side-fix: `apps/bridge/src/__tests__/setup.ts` sets DATABASE_URL to
    the absolute path of dev.db so tests run without a shell-level env var.
  Note: DATABASE_URL="file:./prisma/dev.db" resolves to prisma/prisma/dev.db
  (Prisma resolves relative to schema dir). Use "file:./dev.db" in future
  to keep db at prisma/dev.db.
- 2026-05-27: Admin pages for Sessions (step 4 of recommended order).
  RDCC-styled admin web UI for Admirals to manage invite-based ops sessions.
  Deliverables:
  - Views: `renderSessions` + `renderSessionDetail` added to
    `apps/bridge/src/admin/views.ts`. Follow exact RDCC pattern (template
    literals, `esc()`, `html` tag, `dateFmt()`, German strings, ALL-CAPS).
  - Nav: "SESSIONS" item added to `renderNav` between RAID PLANER and KONFIG.
    `active` union extended with `"sessions"`.
  - Routes (6) added to `apps/bridge/src/admin/routes.ts` inside
    `registerAdminRoutes`, gated by `requireAdminSession()`:
      GET  /admin/sessions             — sessions list + "New session" form
      POST /admin/sessions             — create session, redirect with toast
      GET  /admin/sessions/:id         — detail + invites + fresh-invite banner
      POST /admin/sessions/:id/end     — end session, redirect to list
      POST /admin/sessions/:id/invites — mint invite, redirect with ?fresh_*
      POST /admin/sessions/:id/invites/:inviteId/revoke — revoke, redirect
  - Added `application/x-www-form-urlencoded` content-type parser in
    `registerAdminRoutes` (native form POSTs, no new npm dependency).
  - Fresh-invite banner reuses `id="fresh-url"` + `id="copy-fresh"` so
    existing admin.js copy-button handler works without changes.
  - Imports: `createSession`, `endSession`, `getSession`, `listActiveSessions`,
    `mintSessionInvite`, `listSessionInvites`, `revokeSessionInvite` from
    sessions service; `renderSessions`, `renderSessionDetail` from views.
  - Build: `pnpm --filter @dccc/bridge build` exits 0.
  - Tests: all 73 tests pass (no new tests added for HTML pages).
- 2026-05-27: Step 5 — Relay token + relay-bots config backend routes.
  Deliverables:
  - Schema: `RelayBotsConfig` model added to `prisma/schema.prisma`.
    Migration `20260527215503_add_relay_bots_config` created and applied to
    both `prisma/dev.db` and `prisma/prisma/dev.db`.
  - Env: 7 optional relay env vars added to `baseEnvSchema` in
    `apps/bridge/src/config/env.ts` and documented in `.env.example`:
    RELAY_GUILD_ID, RELAY_REQUIRED_ROLE_ID, RELAY_DISCORD_BOT_TOKEN,
    RELAY_LIVEKIT_ROOM (default "voice-relay"), RELAY_BOTS_ADMIN_URL,
    RELAY_BOTS_SECRET, RELAY_BOTS_ADMIN_SECRET.
  - Service: `apps/bridge/src/services/relayBotsConfig.ts` —
    getRelayBotsConfig, setRelayBotsConfig, getRelayLivekitCredentials,
    getRelayRoomName, notifyRelayBotsReload.
  - LiveKit: `issueRelayToken` added to `apps/bridge/src/services/livekit.ts`.
    Uses DB credentials with env fallback; publisher/subscriber grant split.
  - Routes: `apps/bridge/src/routes/relay.ts` registered in app.ts.
    GET /relay/token — bearer JWT auth; optional Discord role check for
    publisher; guildId from ?guildId= param or config or RELAY_GUILD_ID env.
  - Routes: `apps/bridge/src/routes/relayBots.ts` registered in app.ts.
    GET  /admin/relay-bots/config       — read config (cookie auth; tokens redacted for vice admiral)
    POST /admin/relay-bots/config       — write config + notify bots service
    GET  /admin/relay-bots/metrics      — proxy from RELAY_BOTS_ADMIN_URL/api/metrics
    POST /admin/relay-bots/restart      — proxy to RELAY_BOTS_ADMIN_URL/api/restart
    GET  /relay-bots/service-config     — relay bots service fetches config (Bearer RELAY_BOTS_SECRET)
  - Build: `pnpm --filter @dccc/bridge build` exits 0.
  - Tests: all 73 tests pass.
- 2026-05-28: Step 6 — `RDOC/RDOC-VoiceRelayBots` imported as `apps/relay-bots`.
  Package name: `@rdoc-suite/relay-bots`. Already covered by `pnpm-workspace.yaml`
  (`apps/*`). Source files copied verbatim from RDOC-VoiceRelayBots HEAD
  `1d32ceeb`; no code changes to the service itself.
  Deliverables:
  - `apps/relay-bots/package.json` — name `@rdoc-suite/relay-bots`, same deps
  - `apps/relay-bots/tsconfig.json` — NodeNext module, strict, same settings
  - `apps/relay-bots/Dockerfile` — pnpm-based multi-stage build (replaced npm)
  - `apps/relay-bots/config.example.json` — bridge URL updated to
    `https://suite.raumdock.org` (was `/dccc` path prefix)
  - `apps/relay-bots/src/` — config.ts, metrics.ts, index.ts, discord/bot.ts,
    discord/botManager.ts, livekit/subscriber.ts, web/adminServer.ts
  - `apps/relay-bots/.gitignore`
  Note: `@discordjs/opus` native addon requires `pnpm approve-builds` for the
  build script to run. This is a deploy-time concern; TypeScript build passes
  without it (`pnpm --filter @rdoc-suite/relay-bots build` exits 0).
  All 73 bridge tests still pass.
- 2026-05-28: Step 7 — RDCC-styled Relay Bots admin page.
  Deliverables:
  - Views: `renderRelayBots` + `RelayBotsPageData` added to
    `apps/bridge/src/admin/views.ts`. Config form (LiveKit URL/room/key/secret,
    guild ID, dynamic bot list with name/channelId/token) + live metrics section
    (`#relay-metrics-global`, `#relay-metrics-bots`).
    Bot token inputs disabled for vice admirals; `data-can-see-tokens` attribute
    on the card communicates role to admin.js without a second template variable.
  - Nav: "RELAY BOTS" item added to `renderNav` between SESSIONS and KONFIG.
    `active` union already included `"relay-bots"` (added in step 6 prep).
  - Route: `GET /admin/relay-bots` added to `apps/bridge/src/admin/routes.ts`.
    Calls `getRelayBotsConfig()` + `getAdminNavGuilds()`; sets `canSeeTokens`
    from session role; renders `renderRelayBots`.
    Import: `renderRelayBots` from views, `getRelayBotsConfig` from service.
  - JS: `wireRelayBotsForm()` + `wireRelayBotsMetrics()` added to
    `apps/bridge/src/admin/static/admin.js` and called from `boot()`.
    - Form: seeds bot array from server-rendered rows; add/remove bots client-
      side with re-render; Save → JSON POST to `${NAV}/relay-bots/config` →
      redirect with `?saved=1`; Restart → POST `${NAV}/relay-bots/restart`.
    - Metrics: 3-second poll of `${NAV}/relay-bots/metrics`; renders global
      uptime/frames/audio/watchdog chips in `#relay-metrics-global`;
      per-bot name/state/buffer-bar rows in `#relay-metrics-bots`.
      Gracefully shows "OFFLINE" when service is unreachable.
  - TypeScript: `tsc --noEmit` exits 0. All 73 bridge tests pass.
- 2026-05-30: Step 9 — Extend shared WebSocket protocol.
  Deliverables:
  - Protocol (`packages/shared/src/protocol.ts`):
    - `bridge:joined` gains `roomMode: "guild" | "session"` + `sessionId?: string`
    - New `pong` server message: `{ type: "pong"; timestamp: number; serverTime: number }`
  - Validation (`packages/shared/src/validation.ts`):
    - `bridgeJoinedSchema` updated with `roomMode` + `sessionId`
    - `pongSchema` added to `serverMessageSchema`
  - Bridge WS (`apps/bridge/src/signaling/ws.ts`):
    - `attachLifecycle`: `heartbeat` case now sends application-level `pong` reply
    - `handleOAuthCommander`: sends `roomMode: "guild"` in `bridge:joined`
    - New `handleSessionCommander(socket, token, sessionId)`:
      - Verifies JWT → userId
      - Checks `SessionInvite.findFirst({ sessionId, usedBy: userId })` → 4403 if absent
      - Checks `Session.status === "active"` → 4403 if ended/missing
      - Issues `issueSessionLivekitToken({ userId, livekitRoom: session.livekitRoom })`
      - Joins `RoomRegistry` under `session-{sessionId}`
      - Sends `bridge:joined` with `roomMode: "session"`, `sessionId`, LiveKit creds
      - Recheck: session still active (no Discord role check)
    - `registerWsRoute`: dispatches to `handleSessionCommander` when `?sessionId=` present
  - Companion WS (`apps/companion/src/lib/ws.ts`):
    - `teardownSocket()` helper extracted (was inline in `connect()`)
    - New `connectSession(token, sessionId)` method for session-room WS
    - `openSocket()` handles `guildId` vs `sessionId` routing, closes on 4403
    - `lastHeartbeatTimestamp` tracked; `rtt: number | null` property updated on `pong`
  - Tests (`apps/bridge/src/__tests__/ws.test.ts`): 7 new tests
    - pong reply to heartbeat
    - `bridge:joined` includes `roomMode: "guild"` for guild path
    - Session path: rejects invalid token (4401)
    - Session path: rejects non-member (4403)
    - Session path: rejects ended session (4403)
    - Session path: sends `bridge:joined` with `roomMode: "session"` + creds
    - Session path: ptt:start broadcasts commander:list
  - Build: `@dccc/shared`, `@dccc/bridge`, `@dccc/companion` all exit 0.
    All 80 bridge tests pass.
- 2026-05-30: Step 10 — Companion RTC/Admiral/Voice-to-All + RDCC mobile-PWA import.
  Part A — RDCC import (bridge):
  - Schema: `EphemeralChannel` model. Migration `20260529221549_add_ephemeral_channel`.
  - Service: `bridgeEvents.ts` (debounced guild-state event bus).
  - Service: `strategyChannels.ts` (on-demand voice channel + 15-min GC).
    `startStrategyChannelGc()` called from `app.ts` at boot.
  - Discord API: `createGuildVoiceChannel`, `bulkModifyChannelPositions`, `deleteChannel`
    added to `auth/discord.ts`.
  - Static files copied: `admin.mobile.css`, `manifest.webmanifest`, `sw.js`, `pwa-icons/`.
  - `views.ts`: PWA meta tags + mobile CSS link + SW registration in `layout()`;
    strategy-channel button in `renderRaidPlaner` channel-mirror header.
  - `routes.ts`: `/admin` redirect; SSE live-stream `GET /admin/api/live-stream`;
    `POST /admin/api/channels/reorder`; `POST /admin/api/strategy-channel`.
  - `admin.js`: replaced with RDCC version (optimistic moves, tap-to-move, EventSource,
    mobile guild-switcher bottom-sheet, strategy-channel, channel reorder) + relay-bots
    form/metrics (Steps 7-8) re-inserted.
  Part B — Companion Step 10:
  - New `src/lib/sessionApi.ts` — `joinSession()` → POST /sessions/join (bearer auth).
  - New `src/components/SessionJoinModal.tsx` — invite token entry UI.
  - New `src/lib/relayAudio.ts` — `RelayAudio`: fetches /relay/token, wraps second
    LivekitAudio, exposes `setPttActive(bool)` + status listener.
  - `App.tsx`:
    - ADMIRAL button → `openUrl(bridgeUrl/admin/sessions)` via tauri plugin-opener.
    - SESSION button → SessionJoinModal → `ws.connectSession()` + LiveKit on join.
    - SESSION VERLASSEN button when in session → disconnect + reconnect guild WS.
    - VOICE TO ALL button + relayHotkey → relay PTT via RelayAudio.
    - Status strip shows session label when in session mode.
    - AppState: `sessionId`, `sessionLabel`, `relayStatus`, `relayPttActive`.
  - Build: `@dccc/bridge`, `@dccc/companion` exit 0. All 80 bridge tests pass.
- 2026-05-30: Step 11 — Update Docker Compose and deployment docs.
  Deliverables:
  - `docker-compose.prod.yml`: `relay-bots` service added (build context `apps/relay-bots`,
    image `rdoc-suite-relay-bots:latest`, port 127.0.0.1:8788:8788, config.json mounted from
    `./relay-bots.config.json` on host). `monitoring` depends_on now includes `relay-bots`.
  - `.env.example`: `LIVEKIT_PROMETHEUS_URL` optional var documented.
  - `STAND.md` created: deployment topology, all services + status, Traefik/Caddyfile note,
    relay-bots.config.json setup instructions, build/deploy commands, open decisions.
- 2026-05-29: Step 8 — Merge monitoring and audit log.
  Deliverables:
  - Prisma: `AdminAuditLog` model added to `prisma/schema.prisma`.
    Migration `20260529214305_add_admin_audit_log` created and applied.
    Fields: id, guildId?, actorUserId?, actorLabel?, action, target?,
    metadata (JSON string, default "{}"), createdAt. Index on (guildId, createdAt).
  - Service: `apps/bridge/src/services/audit.ts` —
    `appendAudit` (best-effort, never throws), `listRecentAudit(guildId, limit, offset)`,
    `countAudit(guildId)`. Guild-scoped vs. RDOC-RTC's global model.
  - Service: `apps/bridge/src/services/monitoring.ts` —
    `monitoringSnapshot()` with uptime, active rooms/commanders/speaking, system
    memory/CPU, LiveKit bandwidth scrape (optional `LIVEKIT_PROMETHEUS_URL` env var).
  - rooms.ts: `globalMetrics()` added to `RoomRegistry` — returns per-room and
    aggregate stats without exposing sockets.
  - Route: `apps/bridge/src/routes/prometheusMetrics.ts` — `GET /metrics`
    Prometheus text format; exports `dccc_rooms_active`, `dccc_commanders_active`,
    `dccc_commanders_speaking`. Registered in `app.ts` before admin routes.
  - Env: `LIVEKIT_PROMETHEUS_URL` optional var added to `baseEnvSchema` in
    `apps/bridge/src/config/env.ts`.
  - Admin routes added to `registerAdminRoutes`:
      GET  /admin/monitoring              — HTML monitoring page
      GET  /admin/monitoring/snapshot     — JSON snapshot (30s poll by page JS)
      GET  /admin/audit                   — HTML audit log (admiral-only; 403 for vice_admiral)
      GET  /admin/discord-voice           — HTML Discord voice page (completing step 7)
      GET  /admin/discord/voice-states    — JSON voice-state data (15s poll by page JS)
      GET  /admin/discord/roles           — JSON guild roles
      PATCH /admin/discord/members/:userId/channel  — move guild member + audit
      PUT   /admin/discord/members/:userId/roles/:roleId — add role + audit
      DELETE /admin/discord/members/:userId/roles/:roleId — remove role + audit
  - `appendAudit` wired into 5 existing handlers: invite revoke, admin remove,
    admin role change, session create, session end.
  - Views: `renderMonitoring`, `renderAudit`, `renderDiscordVoice` added to
    `apps/bridge/src/admin/views.ts`. Nav extended with "DISCORD VOICE",
    "MONITORING", "AUDIT" items; `renderNav` active union extended with
    `"monitoring" | "audit" | "discord-voice"`.
  - prometheus.yml: relay-bots scrape job uncommented (was gated on step 11,
    moved to active now that relay-bots is imported).
  - Build: `pnpm --filter @dccc/bridge build` exits 0. All 73 tests pass.
---

## Queued — Post-merge review fixes (2026-05-30)

External code review of committed merge (07d0ac4) found bugs. Fixing in one pass:

- **#1 (High)** Voice-channel enforcement fallback missing. `internal.ts` docstring
  claims the 60s recheck loop catches voice-channel drift, but the `attachLifecycle`
  recheck in `ws.ts` only calls `recheckCommanderRole` (role only). Add
  `checkAllowedVoiceChannel` to the loop so a user who leaves an allowed channel
  loses audio even if the bot's internal push is unavailable.
- **#2 (Med)** `ptt:start` accepted regardless of audio-enabled state. Bridge will
  reject ptt:start when the socket is not currently audio-enabled, so a client
  cannot broadcast TALKING after `audio:disable`.
- **#3 (Med)** Shared test drift: `validation.test.ts` bridge:joined fixture missing
  required `roomMode` → `@dccc/shared` test fails. Add `roomMode`.
- **#4 (Med)** `registerUnit` creates fleetUnit before validating ship / creating
  seats → orphan unit on failure. Validate ship + compute specs first, then create
  unit + seats + captain assignment in one `$transaction`.
- **#5 (Med)** `claimSeat` check-then-update race. Wrap in `$transaction` with a
  conditional `updateMany` (where userId null) + re-check single-seat-per-op.
- **#6 (Med)** Relay subscriber tokens unprotected. `GET /relay/token?role=subscriber`
  required only a valid companion JWT; doc claimed a shared secret. Require
  `RELAY_BOTS_SECRET` bearer for subscriber role; companion JWT path = publisher only.
- **#7 (Med)** Updater token in request body + wildcard CORS. Move to Authorization
  bearer; restrict CORS to known origins.
- **#8 (Low)** Companion download tokens stored plaintext. Store SHA-256 hash, compare
  on redeem.
- **#9 (Low)** ESLint config: add browser/service-worker globals for static JS, ignore
  generated/static assets. Fix real unused-var findings.
- **Cosmetic** Fix mojibake in README + oauth.ts strings; self-host fleetplanner fonts;
  fleetplanner dev cookie `secure` conditional on NODE_ENV.

## Completed — Post-merge review fixes (2026-05-30)

All 11 review findings fixed. `pnpm build` ✓, `pnpm lint` ✓ (188 → 0 errors),
`pnpm test` ✓ (shared 13, bridge 87 — was 80, +7 new). Companion + fleetplanner
tsc/vite build ✓.

- **#1** `apps/bridge/src/signaling/ws.ts` — guild-path recheck loop now also runs
  `checkAllowedVoiceChannel` and reconciles the audio grant (pushAudioDisable /
  pushAudioEnable) so voice-channel drift is caught even if the bot's
  `/internal/voice-state-changed` push is unavailable.
- **#2** Audio gating made server-authoritative. `rooms.ts` tracks per-socket
  `audioEnabled`; `pushAudioEnable`/`pushAudioDisable` and both join paths set it;
  `ptt:start` now rejects with `audio_not_enabled` when audio isn't granted.
  Regression test added.
- **#3** `packages/shared/src/__tests__/validation.test.ts` — bridge:joined fixture
  gained `roomMode: "guild"`. Shared tests pass.
- **#4** `apps/fleetplanner/src/services/units.ts` — `registerUnit` validates ship +
  computes seat specs before any write, then creates unit + seats + captain
  assignment inside one `$transaction` (no orphan units).
- **#5** `claimSeat` wrapped in a `$transaction` with a conditional
  `updateMany(where userId:null)` — race-safe seat claiming.
- **#6** `apps/bridge/src/routes/relay.ts` — `role=subscriber` now requires the
  `RELAY_BOTS_SECRET` bearer (constant-time compare); companion JWT path is
  publisher-only. No HTTP consumer used subscriber (relay-bots mints its own token),
  so nothing breaks. 6 relay tests added (`relay.test.ts`).
- **#7** `apps/bridge/src/routes/updater.ts` + `apps/companion/src/lib/updater.ts` —
  token moved to `Authorization: Bearer` header (query/body kept as fallback for
  older EXEs); CORS echoes the request Origin instead of `*` and allows the
  `authorization` header.
- **#8** `apps/bridge/src/services/companionDownloads.ts` — raw download tokens are
  no longer persisted (only sha256). A DB read can't recover live links. Admin
  re-copy after mint is gone (re-mint instead).
- **#9** `eslint.config.mjs` — browser + service-worker globals for
  `apps/bridge/src/admin/static/**/*.js`; `_`-prefix ignore + `caughtErrors:none` +
  `allowEmptyCatch` for that vendored JS. Fixed 5 real unused-var/`prefer-const`
  findings in `views.ts`, `auth.ts`, `web.ts`, `routes.ts`, `livekit.ts`.
- **Cosmetic** Fixed mojibake `fÃ¼r`→`für` in `SettingsModal.tsx`; dropped the
  Google-Fonts `@import` from fleetplanner `render.ts` (system-font fallbacks already
  present); fleetplanner session cookie `secure` now gated on
  `NODE_ENV==="production"` so local HTTP dev login works.
  (README mojibake reported by the reviewer was a false positive — files are clean UTF-8.)

---

## Queued — Fleetplanner finalize (2026-05-30)

User directive "finalize my fleetmanager". Scope:

1. **DB → Postgres** (from SQLite). New `postgres` service in docker-compose.prod.yml,
   `DATABASE_URL` switched, fresh PG baseline migration (old SQLite migration dropped),
   `.env.example` + STAND.md updated. Assumption: fresh DB (ships re-sync; old SQLite
   ops/users not migrated).
2. **Ship catalog cache + weekly refresh**: ships fetched from SC wiki are cached
   (already are); add a configurable auto-refresh (default weekly) + manual admin
   trigger. New `ShipSyncState` singleton (intervalDays, lastRunAt, running, enabled,
   shipCount). Scheduler in boot; full-catalog paginated sync.
3. **Feature audit**: confirm seat-claim, captain-adds-ship-with-crew-count,
   admiral-creates-op→discord-event all work end-to-end; fix gaps.
   Found gaps: backgroundSync never scheduled; Discord event id never stored
   (re-open duplicates events, can't delete on cancel) → add `Operation.discordEventId`.
4. **Admin GUI**: ship-sync panel (status, interval, "Sync now"); general GUI polish.

---

## Queued — Fleetplanner multi-tenant (Option A) (2026-05-30)

Multiple Discords share one Fleetplanner instance. Decisions:
- Trennlinie: `Operation.guildId`. New `Guild` + `GuildMembership` (role per guild).
- Roles per guild: installer=Admiral + manual mgmt + optional Discord-role mapping
  (Guild stores admiralRoleId, synced on login via bot REST; captainRoleId was removed).
- Bot invite: self-service — any logged-in user can add the bot to a Discord they
  manage (`/guilds/add` → Discord bot-invite → `/guilds/added` ?guild_id).
- Access: must be a real Discord member (Discord OAuth gains `guilds` scope; on login
  user's guilds ∩ installed Guilds → GuildMembership upsert; role via mapping).
- `User.role` becomes instance-level (superadmin only); per-guild role via membership.
- Active guild via cookie `fp_guild`, validated against membership; header switcher.
- Events: `createScheduledEvent(op)` uses `op.guildId` + `Guild.eventChannelId` + the
  single bot token (bot is in the target guild because it was invited).
- Fresh PG DB → fold Guild/GuildMembership/Operation.guildId into the baseline migration.

## Completed — Fleetplanner multi-tenant (Option A) (2026-05-30)

Multiple Discords share one instance. `pnpm --filter @rdoc-suite/fleetplanner build` ✓.
NOTE: Codex was editing fleetplanner in parallel; per user decision Codex stopped
fleetplanner and this agent owns the implementation. Codex had stubbed multi-tenant
with a hardcoded `currentGuildId()="default"` — replaced with the real resolution.

- Schema: `Guild` + `GuildMembership` (role/guild) + `Operation.guildId`; folded into
  the PG baseline migration (fresh DB).
- `services/guilds.ts`: installGuild, syncUserGuildMemberships (Discord guilds ∩
  installed → role via mapping), resolveActiveGuild, effectiveOpRole, listUserGuilds.
- Auth: Discord OAuth gained `guilds` scope; `providers.ts` returns discordGuildIds;
  `identity.ts` syncs memberships on login + on Discord-link.
- `routes/guilds.ts`: `/guilds` (list/switch), `/guilds/add` + `/guilds/added`
  (self-service bot invite), `/guilds/switch`, `/guilds/none`, `/guilds/settings`
  (+ per-guild member role mgmt). `fp_guild` active-guild cookie.
- Middleware: `requireGuild` / `requireGuildRole` / `optionalGuild` / `requireOpRole`.
- web.ts: home/ops-new/detail scoped to active guild; op edit/delete via requireOpRole;
  global `/admin` (ship/location catalog + user mgmt) now instance-superadmin-only;
  assignable-users list scoped to the op's guild.
- api.ts: all op-management routes (accept/reject/discord-role/status/seats/leaders/
  groups/requirements) + inline checks converted from global role to per-op guild role.
- discord.ts: `createScheduledEvent(op)` posts to `op.guildId` + per-guild event
  channel; `deleteScheduledEvent(guildId, eventId)`; added fetchGuildBasic /
  fetchGuildMemberRoles bot REST helpers.
- Pages: noGuildPage, guildsListPage, guildSettingsPage; nav gained "Servers"; login
  link → /login (multi-provider).
- env/.env.example/STAND updated (guilds scope, bot-invite redirect, GitHub/Google,
  DISCORD_FLEETPLANNER_CLIENT_ID).

Follow-ups (not blocking): header inline guild-switcher dropdown (currently a /guilds
page); migrating any existing single-tenant data (fresh DB assumed).

---

## 2026-06-12 — fleetplanner API-only: Swagger UI → SPA (stage 2 of API-only)

Status: Queued → in progress.

API-only rule cleanup. Stage 3 (partnership auto-share/revoke/events `/api/v1`
endpoints) found ALREADY present in `routes/apiV1.ts` (lines 803/821/835) — no work
needed; memory note was stale.

Stage 2 — move Swagger UI out of the backend:
- DELETE backend HTML route `GET /api/v1/docs` (`routes/apiV1.ts`) + its openapi path
  entry + inject test → backend now renders zero HTML/JS.
- SPA `pages/ApiDocsPage.tsx` renders Swagger UI from the bundled `swagger-ui-dist`
  (same-origin, strict CSP — no more unpkg), pointed at `/fleetplanner/api/v1/openapi.json`.
- Route `/api-docs` + nav link; `nginx.conf`: allowlist `/api-docs` → @spa, drop the
  `location = /api/v1/docs` unpkg CSP relaxation.
- Backend keeps only `GET /api/v1/openapi.json` (spec as data).

---

## 2026-06-12 — fleetplanner API-only: cover management → SPA (stage 5, FINAL)

Status: Done. apps/fleetplanner now renders ZERO HTML.

- Deleted `web/coverPage.ts` (SSR cover editor) + dead `errorPage`/`loginRequiredPage`
  from `web/pages.ts` (+ unused `layout` import). `web/pages.ts` keeps only the 6
  info/legal `*Body` builders (consumed by `api/docContent.ts`) + shared helpers.
- `routes/cover.ts` stripped to the single redirect-only callback
  `GET /ops/:id/cover/saved` (verify result token → upsert OpCover → sync Discord
  event image → 302 back to SPA `/ops/:id/manage?tab=cover&flash=…`). No HTML imports.
- New `/api/v1/operations/:id/cover` endpoints in `routes/apiV1.ts`: GET state,
  POST generate, DELETE, POST edit-link (mint token → {editorUrl}). Gate =
  fleetoperator OR op leader (`requireCoverManager`).
- SPA `components/CoverPanel.tsx` → "Cover" tab on `OpManagePage`; legacy
  `/ops/:id/cover` redirects to the tab. `nginx.conf`: `/ops/:id/cover` → SPA,
  only `/ops/:id/cover/saved` stays on the backend.

This completes the API-only refactor. Remaining HTML-rendering routes in
apps/fleetplanner: NONE.
