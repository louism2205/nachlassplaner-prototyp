# Vermacht – Prototyp

Klickbarer Prototyp für die Gruppenarbeit im Modul **Entrepreneurship (HSLU, HS26)**.
Grundlage: Webseitenkonzept und Detailkonzepte 1.1 bis 2.10 (Stand 18.12.2026).

Alle Daten sind fiktiv und bleiben lokal im Browser. Anmeldung, Uploads, Einladungen, Freigaben und Käufe werden nur simuliert.

## Anschauen
- **Codespaces / lokal:** `git pull`, dann `npm start` und Port 3000 öffnen
- **Ohne Installation:** Ordner herunterladen und `index.html` im Browser öffnen
- **GitHub Pages:** Settings → Pages → Branch `main`, Ordner `/ (root)` (bei privaten Repositories nur mit bezahltem Konto)

## Seiten
| Öffentliche Webseite | Adresse | Persönlicher Bereich | Adresse |
|---|---|---|---|
| 1.1 Startseite | `#start` | 2.1 Übersicht | `#app` |
| 1.2 Funktionen | `#funktionen` | 2.2 Meine Vorsorge | `#app-vorsorge` |
| 1.3 Für Angehörige | `#angehoerige` | 2.3 Dokumente & Ablageorte | `#app-dokumente` |
| 1.4 Ratgeber & Hilfe | `#ratgeber` | 2.4 Finanzen & Versicherungen | `#app-finanzen` |
| 1.5 Sicherheit | `#sicherheit` | 2.5 Digitaler Nachlass | `#app-digital` |
| 1.6 Preise | `#preise` | 2.6 Persönliche Wünsche | `#app-wuensche` |
| 1.7 Über uns | `#ueber-uns` | 2.7 Vertrauenspersonen | `#app-personen` |
| 1.8 Anmelden | `#anmelden` | 2.8 Familienbereich | `#app-familie` |
| Fragebogen | `#feedback` | 2.9 Ratgeber & Hilfe | `#app-ratgeber` |
| | | 2.10 Einstellungen | `#app-einstellungen` |

## Wo ändere ich was?
| Datei | Inhalt |
|---|---|
| `index.html` | Texte der öffentlichen Seiten |
| `js/daten.js` | Demodaten (Marcel Mustermann), 24 Aufgaben, Auswahlwerte, Ratgeberinhalte und Quellen |
| `js/plattform.js` | Seiten des persönlichen Bereichs |
| `js/webseite.js` | Wegleiter, Vergleichstabelle, Fragebogen |
| `js/kern.js`, `js/start.js` | Speicherung, Fortschrittsberechnung, Dialoge, Navigation |
| `css/style.css` | Farben und Gestaltung |
| `img/` | Teamporträts |

## Vor einem Nutzertest
Unter **Einstellungen → Demo zurücksetzen** den Ausgangszustand herstellen (11 von 24 Aufgaben, 46 %).
Antworten aus dem Fragebogen bleiben dabei erhalten und lassen sich unter `#feedback` nach Excel kopieren.

Schrift: Inter (SIL Open Font License). Symbole: Lucide (ISC-Lizenz).
