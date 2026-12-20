/* Vermacht – öffentliche Webseite: dynamische Teile und Ratgeberinhalte */
(function () {
  "use strict";
  var D = window.D, V = window.V, esc = V.esc, ic = V.ic;
  V.symbole(document.getElementById("web"));

  /* ---------- Ordner auf der Startseite ---------- */
  var REG = [
    ["Vorsorge", [["Patientenverfügung", "Vorsorgeordner zu Hause"], ["Vorsorgeauftrag", "Vorsorgeordner zu Hause"], ["Testament", ""]]],
    ["Finanzen", [["Privatkonto", "Finanzordner zu Hause"], ["Hausratversicherung", "Versicherungsordner zu Hause"], ["Pensionskasse", "Vorsorgeportal des Anbieters"]]],
    ["Digital", [["Passwörter", "Separater Passwortmanager"], ["E-Mail-Konto", ""], ["Familienfotos", "Separater Cloudspeicher"]]],
    ["Wünsche", [["Bestattung", "Urnenbestattung, Ort noch offen", 1], ["Musik", "Ruhige Instrumentalmusik", 1], ["Fotoalbum", "Soll in der Familie bleiben", 1]]]
  ];
  var reg = 0;
  function ordner(fokus) {
    var el = V.$("#ordner");
    el.innerHTML = '<div class="ordner"><div class="register" role="tablist" aria-label="Beispielordner">' + REG.map(function (r, i) { return '<button type="button" role="tab" id="reg' + i + '" aria-controls="blatt" aria-selected="' + (i === reg) + '" tabindex="' + (i === reg ? 0 : -1) + '" data-reg="' + i + '">' + r[0] + "</button>"; }).join("") + '</div><div class="blatt" id="blatt" role="tabpanel" aria-labelledby="reg' + reg + '">' +
      REG[reg][1].map(function (z) { return '<div class="fund"><b>' + z[0] + "</b>" + (z[1] ? "<span>" + ic(z[2] ? "heart" : "map-pin") + z[1] + "</span>" : '<span class="fehlt">' + ic("pencil") + "Noch nicht erfasst</span>") + "</div>"; }).join("") + '<p class="klein leise" style="margin-top:12px">Beispiel mit fiktiven Angaben</p></div></div>';
    if (fokus) V.$("#reg" + reg).focus();
  }
  ordner();
  V.$("#ordner").addEventListener("click", function (e) { var b = e.target.closest("[data-reg]"); if (b) { reg = +b.dataset.reg; ordner(true); } });
  V.$("#ordner").addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && e.target.dataset.reg) { reg = (reg + d + REG.length) % REG.length; ordner(true); } });

  /* ---------- Ausschnitte der Demo ---------- */
  var DEMO = {
    familie: "<h3>Marcels Familienbereich</h3><div class=\"zeilen\" style=\"width:100%\">" + D.start().personen.map(function (p) {
      var t = { entwurf: ["Berechtigungen in Bearbeitung", "arbeit"], offen: ["Noch nicht festgelegt", "offen"], kein: ["Kein Zugriff zu Lebzeiten", "offen"] }[p.stand];
      return '<div class="zeile" style="grid-template-columns:46px minmax(0,1fr)"><span class="initialen">' + V.initialen(p.name) + '</span><div><p class="t">' + p.name + '</p><p class="klein leise">' + esc(V.zust(p)) + '</p><p style="margin-top:6px">' + V.st(t[0], t[1]) + "</p></div></div>"; }).join("") + '</div><p class="klein leise">Ausschnitt aus der Demo mit fiktiven Personen</p>',
    fortschritt: '<div class="reihe zwischen" style="width:100%"><h3>Willkommen, Marcel.</h3><span class="demo">Demo</span></div><p class="zahl">46 %</p><p>Ihrer Checkliste bearbeitet: 11 von 24 relevanten Aufgaben</p><div style="width:100%">' + [["Persönliche Vorsorge", 60], ["Finanzen & Versicherungen", 80], ["Digitaler Nachlass", 20], ["Persönliche Wünsche", 25], ["Vertrauenspersonen", 40]].map(function (b) { return '<div class="bereich" style="padding-inline:0"><b>' + esc(b[0]) + "</b><span>" + b[1] + " %</span>" + V.balken(b[1]) + "</div>"; }).join("") + '</div><p class="klein leise">Ausschnitt aus der Demo mit fiktiven Daten</p>'
  };
  V.$$("[data-demo]").forEach(function (x) { x.innerHTML = DEMO[x.dataset.demo]; });

  /* ---------- Wegleiter ---------- */
  V.cover = function (w) { return '<div class="cover c-' + w.id + '"><span>' + esc(w.t) + "</span>" + ic(w.ic) + "</div>"; };
  V.$("#wegleiterkarten").innerHTML = D.WEGLEITER.map(function (w) { return '<a class="karte" href="#ratgeber-' + w.id + '">' + V.cover(w) + "<h3>" + esc(w.t) + "</h3><p>" + esc(w.kurz) + '</p><span class="link unten">Inhaltsvorschau ansehen</span></a>'; }).join("");
  V.$("#paketliste").innerHTML = D.WEGLEITER.map(function (w) { return "<li>" + ic("check") + "<span><b>" + esc(w.t) + "</b><br>" + esc(w.preis) + "</span></li>"; }).join("");

  V.quellen = function (codes) { return '<p class="klein leise">Weiterführende Quellen: ' + codes.split(" ").map(function (c) { var q = D.QUELLEN[c]; return '<a href="' + esc(q[1]) + '" target="_blank" rel="noopener">' + esc(q[0]) + "</a>"; }).join(", ") + "</p>"; };
  V.themen = function (w, app) {
    return '<div class="fragen">' + w.themen.map(function (t) {
      var pv = t[0] === "Patientenverfügung", basis = app ? "app-ratgeber-patientenverfuegung" : "ratgeber-patientenverfuegung";
      return "<details><summary>" + esc(t[0]) + "</summary><div class=\"stapel\"><div>" + V.st(pv ? "Vollständige Anleitung verfügbar" : "Inhaltsvorschau", pv ? "ok" : "offen") + "</div><ul>" + t[1].map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" + V.quellen(t[2]) +
        '<div class="reihe">' + (pv ? '<a class="btn neben s" href="#' + basis + '">Anleitung lesen</a>' : "") + (app && t[3] ? '<a class="btn still s" href="#' + t[3] + '">' + esc(t[4]) + "</a>" : "") + "</div></div></details>";
    }).join("") + "</div>";
  };
  V.anleitung = function (kopf) {
    var A = D.ANLEITUNG;
    return '<ol class="anleitung">' + A.schritte.map(function (s) { return "<li><h3>" + esc(s[0]) + "</h3><p>" + esc(s[1]) + "</p>" + (s[2] ? '<p><a href="' + s[2][1] + '" target="_blank" rel="noopener">' + esc(s[2][0]) + "</a></p>" : "") + "</li>"; }).join("") + "</ol>" +
      '<div class="block" style="max-width:760px"><h2>' + (kopf || "Meine Checkliste") + '</h2><div class="pruef">' + A.check.map(function (c, i) { return '<label><input type="checkbox" id="al' + i + '" data-anl="' + i + '"' + (V.S.anleitung[i] ? " checked" : "") + "><span>" + esc(c) + "</span></label>"; }).join("") + '</div><p class="klein leise">Die sechs Schritte dienen der Orientierung. Das Abhaken bestätigt keine rechtliche Gültigkeit.</p></div>' +
      V.quellen("S1 S2 S3") + '<p class="klein leise">Diese Anleitung dient der Orientierung und ersetzt keine individuelle medizinische oder rechtliche Beratung. In der Demo ausschliesslich fiktive Daten verwenden.</p>';
  };
  V.checklisteDruck = function () {
    return '<article class="druck"><h1 style="font-size:1.8rem">Checkliste Patientenverfügung</h1><ul class="haken">' + D.ANLEITUNG.check.map(function (c) { return '<li><svg class="ic" viewBox="0 0 24 24" style="color:var(--petrol)"><rect x="3" y="3" width="18" height="18" rx="2"/></svg><span>' + esc(c) + "</span></li>"; }).join("") + '</ul><section class="stapel"><h3>Ablageort des Originals</h3><p style="border-bottom:1px solid;width:100%;height:1.6em"></p><h3>Nächste Überprüfung</h3><p style="border-bottom:1px solid;width:100%;height:1.6em"></p></section><p class="klein leise">Vermacht, Prototyp. Dient der Orientierung und ersetzt keine medizinische oder rechtliche Beratung.</p></article>';
  };

  function zurueck(t, z) { return '<p class="nichtdruck"><a href="#' + z + '">Zurück: ' + t + "</a></p>"; }
  /* Detailseiten unter «Ratgeber & Hilfe»; liefert null, wenn es die Seite nicht gibt */
  V.ratgeberDetail = function (id) {
    var w = V.finde(D.WEGLEITER, id);
    if (w) return '<section class="held klein-held"><div class="huelle teilen schmal"><div style="max-width:380px">' + V.cover(w) + '</div><div class="stapel">' + zurueck("Ratgeber & Hilfe", "ratgeber") + "<h1>" + esc(w.t) + '</h1><p class="gross">' + esc(w.kurz) + '</p></div></div></section><section class="band weiss"><div class="huelle stapel voll" style="max-width:900px"><h2>Inhalt des Wegleiters</h2><p>Die Vorschau zeigt Ziel und Handlungsschritte pro Thema.</p>' + V.themen(w) + '<div class="reihe abstand"><a class="btn haupt" href="#ratgeber-paket">Wegleiterpaket ansehen</a><a class="btn neben" href="#ratgeber-patientenverfuegung">Beispielanleitung lesen</a></div></div></section>';
    if (id === "patientenverfuegung") return '<section class="held klein-held"><div class="huelle stapel">' + zurueck("Ratgeber & Hilfe", "ratgeber") + '<h1>Patientenverfügung erstellen</h1><p class="gross">' + esc(D.ANLEITUNG.intro) + '</p></div></section><section class="band weiss"><div class="huelle stapel voll" style="gap:34px">' + V.anleitung() + '<div class="reihe"><a class="btn haupt" href="#ratgeber-checkliste">Druckbare Checkliste ansehen</a><a class="btn neben" href="#ratgeber-paket">Alle drei Wegleiter ansehen</a></div></div></section>';
    if (id === "checkliste") return '<section class="band"><div class="huelle stapel voll">' + zurueck("Patientenverfügung erstellen", "ratgeber-patientenverfuegung") + '<div class="nichtdruck"><button class="btn haupt s" type="button" data-act="drucken">' + ic("printer") + "Drucken / PDF speichern</button></div>" + V.checklisteDruck() + "</div></section>";
    if (id === "paket") return '<section class="held klein-held"><div class="huelle teilen"><div class="stapel">' + zurueck("Ratgeber & Hilfe", "ratgeber") + '<h1>Wegleiterpaket</h1><p class="gross">Alle drei digitalen Wegleiter inklusive sämtlicher Checklisten. Einmaliger Kauf, ohne Abonnement und ohne persönliches Plattformkonto.</p></div><div class="karte frei"><p class="preis">CHF 15 <small>einmalig</small></p><button class="btn haupt" type="button" data-act="kauf">Wegleiterpaket kaufen (Simulation)</button><p class="klein leise">Im Prototyp findet kein Kauf statt. Es werden keine Zahlungsdaten erfasst.</p><a href="#preise">Angebote vergleichen</a></div></div></section><section class="band weiss"><div class="huelle drei">' + D.WEGLEITER.map(function (x) { return '<a class="karte" href="#ratgeber-' + x.id + '">' + V.cover(x) + "<h2 style=\"font-size:1.2rem\">" + esc(x.t) + "</h2><ul>" + x.themen.map(function (t) { return "<li>" + esc(t[0]) + "</li>"; }).join("") + "</ul></a>"; }).join("") + "</div></section>";
    return null;
  };

  V.$("#vergleich").innerHTML = [["Preis", "CHF 15 einmalig", "CHF 39 oder CHF 59 pro Jahr, lebenslang CHF 199 bis CHF 599"], ["Anzahl Personen", "Nicht kontogebunden", "Einzelabo: 1 Person, Familienabo: 2 bis 4 Personen"], ["Drei digitale Wegleiter", "Ja", "Vorgesehen"], ["Druckbare Checklisten", "Ja", "Vorgesehen"], ["Persönliches Plattformkonto", "Nein", "Ja"], ["Interaktive Checkliste und Fortschritt", "Nein", "Ja"], ["Dokumente und Ablageorte", "Nein", "Ja"], ["Vertrauenspersonen und Zugriffsrechte", "Nein", "Ja"], ["Gemeinsame Organisation", "Nein", "Ja"], ["Erinnerungen", "Nein", "Ja"], ["Datenexport und Ausdruck der persönlichen Übersicht", "Nein", "Ja"]]
    .map(function (z) { return '<tr><th scope="row">' + z[0] + '</th><td data-l="Wegleiterpaket">' + z[1] + '</td><td data-l="Persönliche Plattform">' + z[2] + "</td></tr>"; }).join("");

  V.akt.webmenue = function (b) { var n = V.$("#webnav"), auf = n.classList.toggle("auf"); b.setAttribute("aria-expanded", auf); };
  V.akt.login = function () { location.hash = "app"; };
  V.$("#loginform").addEventListener("submit", function (e) { e.preventDefault(); location.hash = "app"; });
  V.akt.drucken = V.drucken;
  V.akt.kontakt = function () { V.dialog("Kontakt aufnehmen", "<p>Die Kontaktdaten von Vermacht werden noch festgelegt. Im Prototyp werden keine Nachrichten versendet.</p><p>Das Team erreichen Sie über die LinkedIn-Profile auf dieser Seite. Rückmeldungen zum Prototyp nimmt der Fragebogen auf.</p>", [["Feedback zum Prototyp geben", "haupt", function () { location.hash = "feedback"; }], ["Schliessen", "still"]]); };
  V.akt.kauf = function () { V.dialog("Kauf simuliert", "<p>In der fertigen Version würden Sie hier das Wegleiterpaket für CHF 15 bezahlen und danach alle drei Wegleiter inklusive Checklisten herunterladen.</p><p>Im Prototyp wurde nichts bestellt und nichts bezahlt. Als Beispiel steht Ihnen die kostenlose Leseprobe offen.</p>", [["Leseprobe öffnen", "haupt", function () { location.hash = "ratgeber-patientenverfuegung"; }], ["Schliessen", "still"]]); };

  /* ---------- Fragebogen (Antworten aus der ersten Version bleiben erhalten) ---------- */
  var FB = "vermacht-feedback-v1";
  function fbLaden() { try { return JSON.parse(localStorage.getItem(FB)) || []; } catch (e) { return V.fb || []; } }
  function fbSpeichern(l) { V.fb = l; try { localStorage.setItem(FB, JSON.stringify(l)); } catch (e) { /* nur in dieser Sitzung */ } }
  var SK = [["problem", "Wie gross ist das Problem für Sie, dass wichtige Informationen im Todesfall schwer auffindbar sind?", "1 = gar kein Problem, 5 = sehr grosses Problem"], ["verstaendlich", "Wie verständlich war der Prototyp?", "1 = gar nicht, 5 = sehr verständlich"], ["vertrauen", "Wie sehr würden Sie Vermacht Ihre Daten anvertrauen?", "1 = gar nicht, 5 = voll und ganz"]];
  var SP = [["date", "Datum"], ["problem", "Problem"], ["verstaendlich", "Verständlichkeit"], ["vertrauen", "Vertrauen"], ["feature", "Wertvollste Funktion"], ["pay", "Angebot"], ["age", "Alter"], ["text", "Kommentar"]];
  V.fragebogen = function () {
    var l = fbLaden();
    V.$("#fragebogen").innerHTML = '<form class="block" id="fbform" novalidate style="gap:30px">' +
      SK.map(function (s, i) { return '<div class="feld" role="radiogroup" aria-labelledby="fl' + i + '"><span class="label" id="fl' + i + '">' + (i + 1) + ". " + s[1] + '</span><div class="skala">' + [1, 2, 3, 4, 5].map(function (n) { return '<label><input type="radio" name="' + s[0] + '" value="' + n + '"><span>' + n + "</span></label>"; }).join("") + '</div><span class="klein leise">' + s[2] + "</span></div>"; }).join("") +
      V.wahl("feature", "4. Welche Funktion ist für Sie am wertvollsten?", ["Zentrale Übersicht und Fortschritt", "Nur den Ablageort statt das Dokument erfassen", "Checklisten und Anleitungen", "Digitaler Nachlass", "Persönliche Wünsche", "Vertrauenspersonen und Zugriffsrechte", "Familienbereich", "Erinnerungen und Export"], "", "Bitte wählen") +
      V.wahl("pay", "5. Welches Angebot würden Sie am ehesten wählen?", ["Keines, nur kostenlose Inhalte", "Wegleiterpaket für CHF 15 einmalig", "Einzelabonnement für CHF 39 pro Jahr", "Familienabonnement für CHF 59 pro Jahr", "Lebenslang, einmalig CHF 199 bis CHF 599 je nach Alter"], "", "Bitte wählen") +
      V.wahl("age", "6. Altersgruppe", ["unter 30", "30–44", "45–59", "60–74", "75+"], "", "Bitte wählen") +
      '<div class="feld"><label for="fbtext">7. Was fehlt Ihnen, was würden Sie ändern, was hat Sie überzeugt?</label><textarea id="fbtext" name="text"></textarea></div><p class="fehler" id="fbfehler" role="alert" hidden></p><div><button class="btn haupt" type="submit">Antwort speichern</button></div></form>' +
      '<div class="block" style="margin-top:28px"><h2 style="font-size:1.3rem">Für das Projektteam: ' + l.length + (l.length === 1 ? " Antwort" : " Antworten") + " auf diesem Gerät</h2>" +
      (l.length ? '<p>Durchschnitt: ' + SK.map(function (s, i) { var w = l.map(function (a) { return +a[s[0]]; }).filter(Boolean); return ["Problem", "Verständlichkeit", "Vertrauen"][i] + " " + (w.length ? (w.reduce(function (a, b) { return a + b; }, 0) / w.length).toFixed(1) : "keine Angabe"); }).join(", ") + '</p><div class="scroll"><table class="tabelle klein"><thead><tr>' + SP.map(function (s) { return "<th>" + s[1] + "</th>"; }).join("") + "</tr></thead><tbody>" + l.map(function (a) { return "<tr>" + SP.map(function (s) { return "<td>" + esc(a[s[0]]) + "</td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table></div><div class="reihe"><button class="btn neben s" type="button" data-act="fbkopie">Als Tabelle für Excel kopieren</button><button class="btn weg s" type="button" data-act="fbweg">Alle Antworten löschen</button></div>' : '<p class="leise">Gespeicherte Antworten erscheinen hier und lassen sich nach Excel kopieren.</p>') + "</div>";
    V.$("#fbform").onsubmit = function (e) {
      e.preventDefault(); var f = e.target, a = { date: new Date().toLocaleDateString("de-CH") };
      SK.forEach(function (s) { var r = V.$('input[name="' + s[0] + '"]:checked', f); a[s[0]] = r ? r.value : ""; });
      a.feature = f.elements.feature.value; a.pay = f.elements.pay.value; a.age = f.elements.age.value; a.text = f.elements.text.value.trim();
      if (!a.problem || !a.verstaendlich || !a.vertrauen) { var p = V.$("#fbfehler"); p.textContent = "Bitte beantworten Sie die Fragen 1 bis 3."; p.hidden = false; return; }
      var n = fbLaden(); n.push(a); fbSpeichern(n); V.fragebogen(); V.meldung("Vielen Dank. Ihre Antwort ist gespeichert.");
    };
  };
  V.akt.fbkopie = function () {
    var t = [SP.map(function (s) { return s[1]; })].concat(fbLaden().map(function (a) { return SP.map(function (s) { return String(a[s[0]] || "").replace(/[\t\r\n]+/g, " ").replace(/^([=+@-])/, "'$1"); }); })).map(function (z) { return z.join("\t"); }).join("\n");
    var ok = function () { V.meldung("Kopiert. In Excel mit Ctrl+V einfügen."); };
    var nein = function () { V.dialog("Antworten kopieren", "<p>Text markieren und kopieren:</p><textarea readonly rows=\"8\">" + esc(t) + "</textarea>", [["Schliessen", "still"]]); };
    try { navigator.clipboard.writeText(t).then(ok, nein); } catch (e) { nein(); }
  };
  V.akt.fbweg = function () { V.dialog("Alle Antworten löschen?", "<p>Die gespeicherten Antworten auf diesem Gerät werden endgültig entfernt.</p>", [["Antworten löschen", "weg", function () { fbSpeichern([]); V.fragebogen(); }], ["Abbrechen", "still"]]); };
})();
