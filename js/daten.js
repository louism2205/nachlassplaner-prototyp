/* Vermacht – fiktive Demodaten und Inhalte
   Quelle: Detailkonzepte 1.4 und 2.1 bis 2.10. Alle Personen und Angaben sind erfunden. */
(function () {
  "use strict";
  var D = window.D = {};

  D.STATUS = { offen: "Offen", arbeit: "In Bearbeitung", erledigt: "Erledigt", egal: "Nicht relevant" };
  D.STATUS_KL = { offen: "offen", arbeit: "arbeit", erledigt: "ok", egal: "offen" };

  D.BEREICHE = [
    { id: "V", recht: "vorsorge", name: "Persönliche Vorsorge", ziel: "app-vorsorge" },
    { id: "F", recht: "finanzen", name: "Finanzen & Versicherungen", ziel: "app-finanzen" },
    { id: "D", recht: "digital", name: "Digitaler Nachlass", ziel: "app-digital" },
    { id: "W", recht: "wuensche", name: "Persönliche Wünsche", ziel: "app-wuensche" },
    { id: "T", recht: "", name: "Vertrauenspersonen", ziel: "app-personen" }
  ];
  /* Informationsbereiche für Berechtigungen. Dokumente folgen ihrer Kategorie, damit ein Bereich keine anderen Inhalte mitfreigibt. */
  D.RECHTE = [
    ["vorsorge", "Meine Vorsorge"], ["finanzen", "Finanzen & Versicherungen"], ["digital", "Digitaler Nachlass"],
    ["wuensche", "Persönliche Wünsche"], ["sonstiges", "Sonstige Dokumente"]
  ];
  D.KAT_RECHT = { "Vorsorge": "vorsorge", "Finanzen & Versicherungen": "finanzen", "Digitaler Nachlass": "digital", "Persönliche Wünsche": "wuensche", "Sonstiges": "sonstiges" };

  /* 24 Aufgaben: [ID, Titel, Startstatus, Ziel, Schaltfläche] */
  D.AUFGABEN = [
    ["V01", "Patientenverfügung überprüfen", "arbeit", "app-vorsorge-dok01", "Weiterarbeiten"],
    ["V02", "Vorsorgeauftrag prüfen", "erledigt", "app-vorsorge-dok02", "Details ansehen"],
    ["V03", "Testament prüfen", "erledigt", "app-vorsorge-dok03", "Details ansehen"],
    ["V04", "Ablageorte festhalten", "offen", "app-dokumente-dok03", "Ablageort ergänzen"],
    ["V05", "Zuständige Personen informieren", "erledigt", "app-personen", "Details ansehen"],
    ["F01", "Banken und Vorsorgeeinrichtungen erfassen", "erledigt", "app-finanzen", "Ansehen"],
    ["F02", "Versicherungen dokumentieren", "erledigt", "app-finanzen", "Ansehen"],
    ["F03", "Weitere Vermögenswerte erfassen", "erledigt", "app-finanzen", "Ansehen"],
    ["F04", "Verpflichtungen auflisten", "offen", "app-finanzen", "Ergänzen"],
    ["F05", "Ansprechpersonen festhalten", "erledigt", "app-finanzen", "Ansehen"],
    ["D01", "Onlinekonten erfassen", "arbeit", "app-digital", "Onlinekonten erfassen"],
    ["D02", "Sichere Ablage von Zugangsinformationen vermerken", "erledigt", "app-digital", "Ansehen"],
    ["D03", "Fotos und Dateien erfassen", "offen", "app-digital", "Ergänzen"],
    ["D04", "Abonnemente auflisten", "offen", "app-digital", "Ergänzen"],
    ["D05", "Wünsche zum Umgang mit Konten dokumentieren", "offen", "app-digital", "Ergänzen"],
    ["W01", "Bestattungswünsche festhalten", "arbeit", "app-wuensche", "Weiterarbeiten"],
    ["W02", "Trauerfeier planen", "offen", "app-wuensche", "Ergänzen"],
    ["W03", "Zu informierende Personen erfassen", "erledigt", "app-wuensche", "Ansehen"],
    ["W04", "Wünsche zu persönlichen Gegenständen und Erinnerungen dokumentieren", "offen", "app-wuensche", "Ergänzen"],
    ["T01", "Personen auswählen", "erledigt", "app-personen", "Ansehen"],
    ["T02", "Zuständigkeiten klären", "erledigt", "app-personen", "Ansehen"],
    ["T03", "Berechtigungen zu Lebzeiten festlegen", "arbeit", "app-personen", "Weiterarbeiten"],
    ["T04", "Vorgesehene Freigaben für den Todesfall bestimmen", "offen", "app-personen", "Festlegen"],
    ["T05", "Personen über ihre Plattformrollen informieren", "offen", "app-personen", "Festlegen"]
  ];
  /* Reihenfolge und Beschriftung der «nächsten Schritte» im Dashboard */
  D.PRIO = ["V01", "D01", "V04", "T03", "W01", "F04", "D03", "D04", "D05", "W02", "W04", "T04", "T05"];
  D.PRIO_TITEL = { D01: "Digitalen Nachlass ergänzen", V04: "Aufbewahrungsort des Testaments erfassen" };
  D.PRIO_AKTION = { V01: ["app-ratgeber-patientenverfuegung", "Anleitung öffnen"] };

  function keine() { return { vorsorge: "kein", finanzen: "kein", digital: "kein", wuensche: "kein", sonstiges: "kein" }; }
  function offen() { return { vorsorge: "offen", finanzen: "offen", digital: "offen", wuensche: "offen", sonstiges: "offen" }; }
  D.keineRechte = keine; D.offeneFreigaben = offen;

  D.start = function () {
    var status = {};
    D.AUFGABEN.forEach(function (a) { status[a[0]] = a[2]; });
    return {
      version: 2,
      profil: { name: "Marcel Mustermann", alter: "58 Jahre", mail: "demo@vermacht.example", sprache: "Deutsch (Schweiz)" },
      status: status, pruefen: {}, zuteilung: {}, anleitung: [0, 0, 0, 0, 0, 0], hinweise: true,
      dokumente: [
        { id: "dok01", name: "Patientenverfügung", kat: "Vorsorge", ort: "Vorsorgeordner zu Hause", kopie: "", geprueft: "2024-06-12", erinnerung: "r1", notiz: "" },
        { id: "dok02", name: "Vorsorgeauftrag", kat: "Vorsorge", ort: "Vorsorgeordner zu Hause", kopie: "", geprueft: "", erinnerung: "", notiz: "" },
        { id: "dok03", name: "Testament", kat: "Vorsorge", ort: "", kopie: "", geprueft: "", erinnerung: "", notiz: "" },
        { id: "dok04", name: "Hausratversicherung", kat: "Finanzen & Versicherungen", ort: "Versicherungsordner zu Hause", kopie: "", geprueft: "", erinnerung: "r2", notiz: "" },
        { id: "dok05", name: "Pensionskassenausweis", kat: "Finanzen & Versicherungen", ort: "Vorsorgeportal des Anbieters", kopie: "", geprueft: "", erinnerung: "", notiz: "" }
      ],
      finanzen: [
        { id: "fin01", kat: "Bankverbindung", name: "Privatkonto", inst: "Musterbank", stelle: "Kundenservice der Bank", dok: "", ort: "Finanzordner zu Hause", geprueft: "", erinnerung: "", notiz: "" },
        { id: "fin02", kat: "Vorsorge", name: "Pensionskasse", inst: "Pensionskasse Muster", stelle: "Vorsorgestelle", dok: "dok05", ort: "", geprueft: "", erinnerung: "", notiz: "" },
        { id: "fin03", kat: "Versicherung", name: "Hausratversicherung", inst: "Musterversicherung", stelle: "Versicherungsservice", dok: "dok04", ort: "", geprueft: "", erinnerung: "r2", notiz: "" },
        { id: "fin04", kat: "Weiterer Vermögenswert", name: "Wohneigentum", inst: "Selbst bewohnt", stelle: "Zuständige Verwaltung bzw. Notariat (Demo)", dok: "", ort: "Immobilienordner zu Hause", geprueft: "", erinnerung: "", notiz: "" }
      ],
      digital: [
        { id: "dig01", kat: "Onlinekonto", name: "Privates E-Mail-Konto", anbieter: "", ort: "", wunsch: "", erinnerung: "", notiz: "", person: "" },
        { id: "dig02", kat: "Passwortmanager", name: "Separater Passwortmanager", anbieter: "", ort: "Separate sichere Ablage", wunsch: "", erinnerung: "", notiz: "Zugangsinformationen verbleiben dort. Notfallregelung separat klären.", person: "" }
      ],
      wuensche: {
        W01: { entwurf: true, f: { art: "Urnenbestattung", ruhestaette: "Noch offen" } },
        W03: { entwurf: false, f: { gruppen: ["Claudia Mustermann", "Nina Mustermann", "Lukas Mustermann"] } }
      },
      personen: [
        { id: "vp01", name: "Claudia Mustermann", rolle: "Ehepartnerin", aufgaben: ["Gemeinsame Vorsorgeorganisation"], leben: keine(), bestaetigt: null, stand: "entwurf", tod: offen(), info: "nicht" },
        { id: "vp02", name: "Nina Mustermann", rolle: "Tochter", aufgaben: ["Mithilfe bei digitalen Themen"], leben: keine(), bestaetigt: null, stand: "offen", tod: offen(), info: "nicht" },
        { id: "vp03", name: "Lukas Mustermann", rolle: "Sohn", aufgaben: ["Organisatorische Aufgaben"], leben: keine(), bestaetigt: null, stand: "kein", tod: offen(), info: "nicht" }
      ],
      erinnerungen: [
        { id: "r1", datum: "2027-01-15", titel: "Patientenverfügung überprüfen", aktiv: true, wdh: "Keine", ziel: "app-vorsorge-dok01" },
        { id: "r2", datum: "2027-02-01", titel: "Versicherungsübersicht aktualisieren", aktiv: true, wdh: "Keine", ziel: "app-finanzen" },
        { id: "r3", datum: "2027-03-01", titel: "Zugriffsrechte überprüfen", aktiv: true, wdh: "Keine", ziel: "app-personen" }
      ]
    };
  };

  /* Vorbereitete Auswahlwerte: in der Demo gibt es bewusst keine freien Texteingaben */
  D.HEUTE = "2026-12-18";
  D.PRUEFDATEN = [["", "Nicht erfasst"], ["2024-06-12", "12.06.2024"], ["2026-12-18", "18.12.2026"]];
  D.KOPIEN = ["", "Demodokument: Beispiel_Kopie.pdf", "Demodokument: Beispiel_Scan.pdf"];
  D.ORTE = ["Vorsorgeordner zu Hause", "Versicherungsordner zu Hause", "Finanzordner zu Hause", "Immobilienordner zu Hause", "Notariat, Originaltestament", "Vorsorgeportal des Anbieters", "Bestehender digitaler Ablageort", "Bankschliessfach (Demo)"];
  D.DOKTYPEN = [["Versicherungspolice", "Finanzen & Versicherungen"], ["Patientenverfügung", "Vorsorge"], ["Vorsorgeauftrag", "Vorsorge"], ["Testament", "Vorsorge"], ["Hausratversicherung", "Finanzen & Versicherungen"], ["Pensionskassenausweis", "Finanzen & Versicherungen"], ["Hypothekarvertrag", "Finanzen & Versicherungen"], ["Bestattungsvorsorge-Vertrag", "Persönliche Wünsche"], ["Lebenslauf für die Trauerfeier", "Persönliche Wünsche"], ["Liste der Abonnemente", "Digitaler Nachlass"], ["Familienbüchlein", "Sonstiges"], ["Mietvertrag Ferienwohnung", "Sonstiges"]];
  D.DOKNOTIZ = ["", "Angehörige wissen, wo der Ordner steht.", "Beim nächsten Familientreffen besprechen.", "Kopie bei der Hausarztpraxis (Demo)."];
  D.DOK_AUFGABEN = { "Patientenverfügung": ["V01", "V04"], "Vorsorgeauftrag": ["V02", "V04"], "Testament": ["V03", "V04"], "Hausratversicherung": ["F02"], "Pensionskassenausweis": ["F01"] };

  D.FINKAT = [
    { k: "Bankverbindung", t: "Bankverbindungen", ic: "landmark", auf: "F01", bsp: ["Privatkonto", "Sparkonto", "Wertschriftendepot"] },
    { k: "Vorsorge", t: "Vorsorge", ic: "piggy-bank", auf: "F01", bsp: ["Pensionskasse", "Säule 3a", "Freizügigkeitskonto"] },
    { k: "Versicherung", t: "Versicherungen", ic: "umbrella", auf: "F02", bsp: ["Hausratversicherung", "Lebensversicherung", "Krankenversicherung", "Motorfahrzeugversicherung"] },
    { k: "Weiterer Vermögenswert", t: "Weitere Vermögenswerte", ic: "house", auf: "F03", bsp: ["Wohneigentum", "Fahrzeug", "Kunstgegenstand"] },
    { k: "Verpflichtung", t: "Verpflichtungen", ic: "receipt", auf: "F04", bsp: ["Hypothek", "Leasingvertrag", "Privatdarlehen"] }
  ];
  D.INST = ["", "Musterbank", "Pensionskasse Muster", "Musterversicherung", "Muster Leasing AG", "Selbst bewohnt"];
  D.STELLEN = ["", "Kundenservice der Bank", "Vorsorgestelle", "Versicherungsservice", "Zuständige Verwaltung bzw. Notariat (Demo)"];
  D.FINNOTIZ = ["", "Jährlich im Januar kontrollieren.", "Claudia kennt die Ansprechstelle.", "Vertragsende noch prüfen."];

  D.DIGKAT = [
    { k: "Onlinekonto", t: "Onlinekonten", ic: "at-sign", auf: "D01", opt: "Ergänzen", bsp: ["Privates E-Mail-Konto", "Profil in einem sozialen Netzwerk", "Konto bei einem Onlineshop", "Cloudkonto"], anb: ["Muster E-Mail-Dienst", "Muster Netzwerk", "Muster Onlineshop", "Muster Cloud"], w: ["Erhalten", "Weitergeben", "Löschen"] },
    { k: "Passwortmanager", t: "Passwortmanager", ic: "lock", auf: "D02", opt: "Ergänzen", bsp: ["Separater Passwortmanager"], anb: ["Muster Passwortmanager"], w: ["Erhalten", "Weitergeben", "Löschen"] },
    { k: "Fotos & Dateien", t: "Fotos & Dateien", ic: "image", auf: "D03", opt: "Ergänzen", bsp: ["Familienfotos", "Private Dokumente", "Videosammlung"], anb: ["Muster Cloud", "Externe Festplatte"], w: ["Erhalten", "Weitergeben", "Löschen"] },
    { k: "Abonnement", t: "Digitale Abonnemente", ic: "repeat", auf: "D04", opt: "Ergänzen", bsp: ["Streamingdienst mit laufendem Abonnement", "Digitales Zeitungsabonnement", "Musikdienst"], anb: ["Muster Streaming", "Muster Zeitung", "Muster Musik"], w: ["Kündigen", "Weitergeben"] },
    { k: "Digitaler Vermögenswert", t: "Digitale Vermögenswerte", ic: "coins", auf: "", opt: "Optional ergänzen", bsp: ["Kryptowährung (nur Existenz und Verwahrungsart)", "Domainname", "Guthaben bei einem Onlinedienst"], anb: ["Eigene Verwahrung", "Muster Verwahrungsanbieter"], w: ["Erhalten", "Weitergeben"] }
  ];
  D.DIGORTE = ["Separater Passwortmanager", "Separate sichere Ablage", "Separater Cloudspeicher", "Festplatte im Büro zu Hause", "Digitalordner zu Hause"];
  D.DIGNOTIZ = ["", "Zugangsinformationen verbleiben dort. Notfallregelung separat klären.", "Fotos vor einer Löschung sichern.", "Regeln des Anbieters noch prüfen."];

  var PERSONEN3 = ["Claudia Mustermann", "Nina Mustermann", "Lukas Mustermann"];
  /* Wünsche: Gruppen mit optionalen Feldern. [Schlüssel, Beschriftung, Auswahl, mehrfach?] */
  D.WUENSCHE = [
    { id: "W01", t: "Bestattung", ic: "flower-2", leer: "Bestattungsart, Ort und weitere Vorstellungen", g: [
      ["Bestattungsart", [["art", "Bestattungsart", ["Erdbestattung", "Urnenbestattung", "Andere Wünsche", "Noch unentschieden"]]]],
      ["Ort und letzte Ruhestätte", [["ruhestaette", "Gewünschter Ort", ["Noch offen", "Ort gemeinsam mit der Familie besprechen", "Friedhof der Wohngemeinde (Demo)", "Bestehende Familiengrabstätte (Demo)", "Beisetzung der Asche in der Natur"]], ["grabart", "Grabart", ["Gemeinschaftsgrab", "Urnengrab", "Familiengrab", "Noch offen"]]]],
      ["Organisation", [["zustaendig", "Zuständige Person", PERSONEN3], ["unternehmen", "Bestattungsunternehmen", ["Muster Bestattungen (Demo)", "Angehörige entscheiden"]], ["vertrag", "Bestehende Bestattungsvorsorge", ["Keine vorhanden", "Vertrag unter Dokumente & Ablageorte erfasst"]]]],
      ["Weitere Vorstellungen", [["urne", "Sarg oder Urne", ["Schlichtes Holz", "Schlichte Keramik", "Angehörige entscheiden"]], ["aufbahrung", "Aufbahrung", ["Gewünscht, im engsten Kreis", "Nicht gewünscht"]], ["kleidung", "Kleidung und Beigaben", ["Alltagskleidung", "Festliche Kleidung", "Persönliches Erinnerungsstück beilegen"]], ["grabpflege", "Grabgestaltung und Grabpflege", ["Pflegeleichte Bepflanzung", "Durch die Familie", "Durch eine Gärtnerei"]]]],
      ["Kosten und Rahmen", [["rahmen", "Gewünschter Rahmen", ["Einfach und schlicht", "Angehörige entscheiden", "Finanzielle Vorkehrungen bereits getroffen"]]]]
    ] },
    { id: "W02", t: "Trauerfeier & Abschied", ic: "music", leer: "Musik, Foto, Lebenslauf, Trauerrede und weitere Wünsche", g: [
      ["Art der Feier", [["form", "Art", ["Weltlich", "Religiös", "Keine Feier gewünscht", "Noch offen"]], ["kreis", "Rahmen und Gäste", ["Kleiner Familienkreis", "Familie und Freundeskreis", "Öffentlich"]]]],
      ["Ablauf und Mitwirkende", [["rede", "Trauerrede", ["Durch ein Familienmitglied", "Durch eine Trauerrednerin oder einen Trauerredner", "Durch eine Pfarrperson"]], ["beitraege", "Beiträge", PERSONEN3, true], ["rituale", "Lesungen und Rituale", ["Kerzen anzünden", "Gedicht vorlesen", "Gemeinsames Gebet"]]]],
      ["Musik und Lieder", [["musik", "Musikwunsch", ["Ruhige Instrumentalmusik", "Klavierstück live gespielt", "Lieblingslieder gemäss Playlist (Demo)"]], ["zeitpunkt", "Zeitpunkt im Ablauf", ["Zu Beginn", "Nach der Trauerrede", "Zum Abschluss"]]]],
      ["Foto für den Abschied", [["foto", "Gewünschtes Porträt", ["Porträt aus dem Familienalbum (Beispielbild)", "Ferienfoto am See (Beispielbild)"]], ["fotoort", "Verwendung", ["Trauerfeier", "Todesanzeige und Gedenkkarte", "Trauerfeier und Diashow"]]]],
      ["Lebenslauf & Trauerrede", [["lebenslauf", "Lebenslauf", ["Fiktiver Beispieltext", "Wird später ergänzt"]], ["privat", "Was privat bleiben soll", ["Gesundheitliche Themen", "Berufliche Einzelheiten", "Keine Einschränkung"]]]],
      ["Gestaltung und Zusammensein", [["blumen", "Blumen oder Spenden", ["Saisonale Blumen", "Spenden statt Blumen"]], ["leidmahl", "Gemeinsames Beisammensein", ["Einfaches Essen im kleinen Kreis", "Apéro mit Freunden", "Nicht gewünscht"]]]]
    ] },
    { id: "W03", t: "Zu informierende Personen", ic: "users", leer: "Familie, Freundeskreis, Vereine und weitere Kontakte", g: [
      ["Personen und Gruppen", [["gruppen", "Wer soll informiert werden?", PERSONEN3.concat(["Freundeskreis", "Nachbarschaft", "Arbeitskolleginnen und Arbeitskollegen", "Turnverein (Demo)"]), true]]],
      ["Benachrichtigung", [["kontaktweg", "Gewünschter Kontaktweg", ["Persönlich oder telefonisch", "Brief", "Angehörige entscheiden"]], ["reihenfolge", "Reihenfolge", ["Zuerst die Familie, danach weitere Kontakte", "Alle gleichzeitig"]], ["melder", "Zuständige Person", PERSONEN3]]],
      ["Todesanzeige & Danksagung", [["anzeige", "Todesanzeige", ["Regionale Zeitung", "Nur Karten an den engen Kreis", "Keine Todesanzeige"]], ["dank", "Danksagung", ["Karte an alle Teilnehmenden", "Angehörige entscheiden"]]]],
      ["Einladungen", [["einladung", "Einladung zur Trauerfeier", ["Nur Familie", "Familie und enge Freunde", "Alle informierten Personen"]]]]
    ] },
    { id: "W04", t: "Gegenstände & Erinnerungen", ic: "gift", leer: "Persönliche Gegenstände, Fotos und Botschaften", g: [
      ["Persönliche Gegenstände", [["gegenstand", "Gegenstand", ["Familienfotoalbum", "Armbanduhr", "Briefsammlung", "Schmuckstück"]], ["umgang", "Gewünschter Umgang", ["Erhalten und in der Familie weitergeben", "An eine bestimmte Person weitergeben", "Angehörige entscheiden"]], ["empfaenger", "Empfänger", PERSONEN3], ["lager", "Aufbewahrungsort", ["Wohnzimmerschrank zu Hause", "Büro zu Hause"]]]],
      ["Persönliche Botschaften", [["botschaft", "Art der Botschaft", ["Brief", "Audioaufnahme", "Video", "Fotos mit Notizen"]], ["bempf", "Gewünschte Empfänger", PERSONEN3, true], ["bort", "Ablageort", ["Vorsorgeordner zu Hause", "Separate sichere Ablage"]]]],
      ["Weitere Wünsche", [["weiteres", "Weiterer Wunsch", ["Betreuung der Katze durch Nina", "Jährliches gemeinsames Essen als Erinnerung", "Baum pflanzen"]]]]
    ] }
  ];
  D.LEBENSLAUF = "Marcel Mustermann wuchs mit zwei Geschwistern in der Schweiz auf. Nach der Lehre arbeitete er viele Jahre im gleichen Betrieb. Mit seiner Frau Claudia und den Kindern Nina und Lukas verbrachte er die Ferien am liebsten in den Bergen. (Fiktiver Beispieltext)";

  D.ZUSTAENDIG = ["Gemeinsame Vorsorgeorganisation", "Mithilfe bei digitalen Themen", "Organisatorische Aufgaben", "Finanzielle Angelegenheiten"];
  D.NEUEPERSONEN = [["Peter Beispiel", "Bruder"], ["Anna Muster", "Freundin der Familie"], ["Vera Beispiel", "Notarin (fiktiv)"]];
  D.INFO = { nicht: "Noch nicht informiert", eingeladen: "Simuliert eingeladen", informiert: "Simuliert informiert" };
  D.VORSCHLAG = [["V01", "vp01"], ["D01", "vp02"], ["W01", "vp03"]];
  D.PROFIL = { name: ["Marcel Mustermann", "Martin Mustermann", "Markus Mustermann"], alter: ["58 Jahre", "62 Jahre", "67 Jahre"], sprache: ["Deutsch (Schweiz)"] };

  /* ---------- Ratgeber ---------- */
  D.QUELLEN = {
    S1: ["ch.ch: Patientenverfügung", "https://www.ch.ch/de/gesundheit/patientenverfugung/"],
    S2: ["Bundesamt für Gesundheit: Patientenwillen stärken", "https://www.bag.admin.ch/de/patientenwillen-staerken-vorgehen"],
    S3: ["FMH: Patientenverfügung", "https://www.fmh.ch/dienstleistungen/recht/patientenverfuegung.cfm"],
    S4: ["Stadt Zürich: Eigene Vorsorge", "https://www.stadt-zuerich.ch/de/lebenslagen/kindes-und-erwachsenenschutz/eigene-vorsorge.html"],
    S5: ["ch.ch: Testament und Erbvertrag", "https://www.ch.ch/de/familie-und-partnerschaft/erbschaft/testament-und-erbvertrag/"],
    S6: ["Pro Senectute: Vorsorgedossier Docupass", "https://www.prosenectute.ch/de/dienstleistungen/docupass/vorsorgedokumente.html"],
    S7: ["Pro Senectute: Digitaler Nachlass", "https://www.prosenectute.ch/de/ratgeber/persoenliche-vorsorge/digitaler-nachlass.html"],
    S8: ["Bundesamt für Cybersicherheit: Geräteschutz, Passwörter und Zugriffsschutz", "https://www.bacs.admin.ch/de/geraeteschutz"],
    S9: ["Apple: Nachlasskontakt hinzufügen", "https://support.apple.com/de-ch/102631"],
    S10: ["Google: Kontoinaktivität-Manager", "https://support.google.com/accounts/answer/3036546?hl=de"],
    S11: ["ch.ch: Todesfall, Checkliste", "https://www.ch.ch/de/familie-und-partnerschaft/todesfall/todesfall-checkliste/"],
    S12: ["ch.ch: Ein Erbe ausschlagen", "https://www.ch.ch/de/familie-und-partnerschaft/erbschaft/erbe-ausschlagen/"]
  };
  /* Themen: [Titel, Handlungsschritte, Quellen, Ziel in der Plattform, Beschriftung] */
  D.WEGLEITER = [
    { id: "vorsorge", t: "Meine persönliche Vorsorge", ic: "file-text",
      kurz: "Verschaffen Sie sich einen Überblick über wichtige Vorsorgedokumente, persönliche Wünsche, Zuständigkeiten und Aufbewahrungsorte.",
      app: "Patientenverfügung, Vorsorgeauftrag, Testament, Bestattungswünsche, Vertrauenspersonen und Dokumente.",
      preis: "Vorsorgedokumente, persönliche Wünsche und Zuständigkeiten",
      themen: [
        ["Patientenverfügung", ["Medizinische Wünsche klären", "Vorlage wählen", "Dokument unterschreiben", "Auffindbarkeit und Aktualisierung sicherstellen"], "S1 S2 S3", "app-vorsorge-dok01", "Zur Patientenverfügung"],
        ["Vorsorgeauftrag", ["Vertretungsbedarf bei Urteilsunfähigkeit klären", "Geeignete Person anfragen", "Aufgaben und Formvorschriften prüfen", "Original auffindbar halten"], "S2 S4", "app-vorsorge-dok02", "Zum Vorsorgeauftrag"],
        ["Testament", ["Eigene Vorstellungen und bestehende Regelungen klären", "Passende Form und Pflichtteile prüfen", "Fachberatung einplanen", "Original sicher aufbewahren"], "S5", "app-dokumente-dok03", "Ablageort des Testaments ergänzen"],
        ["Bestattungswünsche und Abschied", ["Wünsche zu Bestattung, Trauerfeier und Musik festhalten", "Porträtfoto, Lebenslauf und zu informierende Personen bestimmen", "Zuständige Personen informieren und Gemeindeinformationen prüfen", "Wünsche separat vom Testament zugänglich machen"], "S5 S6 S11", "app-wuensche", "Zu den persönlichen Wünschen"],
        ["Vertrauenspersonen", ["Mögliche Personen und Aufgaben definieren", "Zustimmung einholen", "Rechtliche Vertretung und Plattformzugriff unterscheiden"], "S2 S4 S5", "app-personen", "Zu den Vertrauenspersonen"],
        ["Übersicht & Checkliste", ["Vorsorgedokumente und Vermögensübersicht zusammentragen", "Ansprechpersonen und Ablageorte festhalten", "Datum der letzten Überprüfung notieren"], "S6 S11", "app-aufgaben", "Zu den Aufgaben"]
      ] },
    { id: "digital", t: "Mein digitaler Nachlass", ic: "monitor",
      kurz: "Ordnen Sie Ihre digitalen Konten, Dateien und Abonnemente. Halten Sie fest, welche Informationen später wichtig sind und wo sie zu finden sind.",
      app: "Onlinekonten, Passwortmanager, Apple und Google, Cloudspeicher und digitale Vermögenswerte.",
      preis: "Onlinekonten, Dateien, Abonnemente und digitale Vermögenswerte",
      themen: [
        ["Onlinekonten", ["Dienste und Abonnemente erfassen", "Gewünschte Aufbewahrung oder Löschung festhalten", "Regeln der einzelnen Anbieter prüfen"], "S7", "app-digital", "Onlinekonten erfassen"],
        ["Passwortmanager", ["Sichere bestehende Lösung wählen", "Wiederherstellungsplanung überprüfen", "Keine Passwörter oder Wiederherstellungscodes in Vermacht eintragen"], "S7 S8", "app-digital", "Sichere Ablage vermerken"],
        ["Apple und Google", ["Nachlasskontakt bei Apple und Kontoinaktivität-Manager bei Google getrennt betrachten", "Kontaktpersonen und Datenumfang prüfen", "Beachten: Google reagiert auf Inaktivität, nicht auf eine Todesfallprüfung"], "S9 S10", "app-digital", "Zum digitalen Nachlass"],
        ["Cloudspeicher", ["Speicherorte und wichtige Dateien erfassen", "Sicherung und gewünschte Weitergabe planen", "Regeln der Anbieter beachten"], "S7 S9 S10", "app-digital", "Dateien erfassen"],
        ["Kryptowährungen", ["Existenz und Verwahrungsart erfassen", "Fachkundige Person bestimmen", "Rechtliche und technische Abwicklung separat klären", "Keine Seed Phrase und keine privaten Schlüssel hinterlegen"], "S7 S8", "app-digital", "Digitale Vermögenswerte erfassen"]
      ] },
    { id: "angehoerige", t: "Hilfe für Angehörige", ic: "hand-heart",
      kurz: "Finden Sie Orientierung bei organisatorischen Aufgaben vor und nach einem Todesfall. Behalten Sie offene Schritte und wichtige Anlaufstellen im Blick.",
      app: "Erste Schritte nach einem Todesfall, Behörden, Banken, Versicherungen, Verträge und Nachlassabwicklung.",
      preis: "Orientierung bei Aufgaben vor und nach einem Todesfall",
      themen: [
        ["Erste Schritte nach einem Todesfall", ["Vorgehen je nach Sterbeort klären", "Ärztliche Bescheinigung und Meldung veranlassen", "Bestattungsorganisation mit den zuständigen Stellen prüfen"], "S11"],
        ["Behörden informieren", ["Zuständige Gemeinde, Zivilstandsamt und weitere Stellen identifizieren", "Benötigte Unterlagen und Fristen klären"], "S11"],
        ["Banken & Versicherungen", ["Kontakte und Verträge zusammentragen", "Institute informieren", "Nachweise und mögliche Hinterlassenenleistungen abklären"], "S11"],
        ["Verträge kündigen", ["Laufende Verträge und Abonnemente erfassen", "Berechtigung, Fristen und Verfahren beim jeweiligen Anbieter prüfen"], "S7 S11"],
        ["Nachlassabwicklung", ["Vorhandene Dokumente und Vermögen erfassen", "Zuständige Erbschaftsbehörde kontaktieren", "Mögliche Schulden und Fristen früh klären, bevor über Nachlasswerte verfügt wird"], "S5 S11 S12"],
        ["Digitale Konten", ["Wünsche und Anbieterregeln prüfen", "Nur mit der erforderlichen Berechtigung Zugriff, Sicherung, Gedenkzustand oder Löschung beantragen"], "S7 S9 S10"]
      ] }
  ];
  D.ANLEITUNG = {
    intro: "Mit einer Patientenverfügung halten Sie fest, welche medizinischen Behandlungen Sie wünschen oder ablehnen, falls Sie nicht mehr urteilsfähig sind. Sie können auch eine Person bestimmen, die Sie in medizinischen Fragen vertritt. Die Erstellung ist freiwillig und setzt Urteilsfähigkeit voraus.",
    schritte: [
      ["Über die eigenen Wünsche nachdenken", "Überlegen Sie, welche Werte und Vorstellungen für Sie wichtig sind. Sprechen Sie bei medizinischen Fragen mit Ihrer Ärztin oder Ihrem Arzt und nehmen Sie sich Zeit für Ihre Entscheidungen."],
      ["Eine geeignete Vorlage auswählen", "Sie können beispielsweise die kurze oder ausführliche Vorlage der FMH nutzen. Wählen Sie die Fassung, die zu Ihrer Situation passt.", ["Vorlagen und Wegleitung der FMH öffnen", "https://www.fmh.ch/dienstleistungen/recht/patientenverfuegung.cfm"]],
      ["Wünsche festhalten und Vertretung klären", "Füllen Sie die Vorlage selbst aus oder formulieren Sie Ihren Willen schriftlich. Besprechen Sie eine mögliche medizinische Vertretung mit der betreffenden Person. Die Entscheidung muss von Ihnen selbst ausgehen."],
      ["Dokument datieren und unterschreiben", "Die Patientenverfügung muss schriftlich vorliegen, datiert und eigenhändig unterschrieben sein. Eine Vorlage kann am Computer ausgefüllt und anschliessend unterschrieben werden. Ein Upload bei Vermacht allein genügt nicht."],
      ["Auffindbarkeit im Ernstfall sicherstellen", "Bewahren Sie das Dokument an einem geeigneten Ort auf. Geben Sie Ihrer medizinischen Vertretung und Ihrer Hausarztpraxis eine Kopie. Eine Hinweiskarte kann helfen, den Aufbewahrungsort rasch zu finden."],
      ["Angaben regelmässig überprüfen", "Prüfen Sie Ihre Verfügung beispielsweise alle zwei Jahre oder bei Veränderungen Ihrer Lebenssituation. Datieren und unterschreiben Sie aktualisierte Fassungen erneut und informieren Sie die beteiligten Personen."]
    ],
    check: ["Eigene Wünsche reflektiert und offene medizinische Fragen geklärt", "Vorlage gewählt und persönliche Verfügung erstellt", "Medizinische Vertretung besprochen, sofern gewünscht", "Dokument datiert und eigenhändig unterschrieben", "Aufbewahrungsort und Kopien geklärt, Hinweiskarte vorbereitet", "Termin zur erneuten Überprüfung festgelegt"]
  };
})();
