/* Vermacht – persönlicher Bereich (Detailkonzepte 2.1 bis 2.10)
   Jede Seite ist eine Funktion in V.seiten und liefert HTML aus dem gemeinsamen Zustand V.S. */
(function () {
  "use strict";
  var D = window.D, V = window.V, esc = V.esc, ic = V.ic, st = V.st, P = V.seiten, A = V.akt;
  var DEMO = '<p class="demohinweis">Demo mit fiktiven Daten. ';

  /* ---------- Bausteine ---------- */
  function kopf(t, text, hinweis) { return '<div class="stapel"><h1>' + t + "</h1><p>" + text + "</p>" + DEMO + hinweis + "</p></div>"; }
  function zurueck(t, z) { return '<p class="nichtdruck"><a href="#' + z + '">Zurück: ' + t + "</a></p>"; }
  function checkliste(b, titel) {
    var f = V.fortschritt(b);
    return '<section class="block" id="aufgaben"><div class="reihe zwischen"><h2>' + titel + '</h2><b>' + (f.pct === null ? "Keine relevanten Aufgaben" : f.ok + " von " + f.rel + " Aufgaben erledigt, " + f.pct + " %") + "</b></div>" + (f.pct === null ? "" : V.balken(f.pct)) + aufgabenzeilen(V.aufgaben(b)) +
      '<p class="klein leise">Die Anzeige zeigt den Bearbeitungsstand Ihrer Aufgaben, nicht die rechtliche Gültigkeit oder Vollständigkeit Ihrer Vorsorge.</p></section>';
  }
  function aufgabenzeilen(liste) {
    var hier = location.hash.slice(1);
    return '<div class="zeilen">' + liste.map(function (a) {
      return '<div class="zeile"><div><p class="t">' + esc(a.titel) + '</p><p style="margin-top:5px" class="reihe">' + st(D.STATUS[a.status], D.STATUS_KL[a.status]) + (V.S.pruefen[a.id] ? st("Bitte überprüfen", "stopp") : "") + '</p></div><div class="akt">' + (a.ziel !== hier ? '<a class="btn still s" href="#' + a.ziel + '">' + a.aktion + "</a>" : "") + V.statusWahl(a.id) + "</div></div>";
    }).join("") + "</div>";
  }
  function offen(id) { return V.S.status[id] === "offen" || V.S.status[id] === "arbeit"; }
  /* Hinweis nach dem Speichern: Erfassen allein erledigt keine Aufgabe */
  function folge(text, id) { V.UI.folge = id && offen(id) ? { text: text, id: id } : null; if (!V.UI.folge) V.meldung(text); }
  function folgeHTML() {
    var f = V.UI.folge; if (!f) return "";
    return '<div class="hinweis folge" role="status"><p><b>' + esc(f.text) + "</b> Die Aufgabe «" + esc(V.aufgabe(f.id).titel) + "» ist noch " + (V.S.status[f.id] === "arbeit" ? "in Bearbeitung" : "offen") + '.</p><div class="reihe"><button class="btn haupt s" type="button" data-act="fertig" data-id="' + f.id + '">Als erledigt markieren</button><button class="link" type="button" data-act="spaeter">Später</button></div></div>';
  }
  A.fertig = function (b) { V.setzeStatus(b.dataset.id, "erledigt"); };
  A.spaeter = function () { V.UI.folge = null; V.zeige(true); };
  function sichern() { V.speichern(); V.zeige(true); }
  function loeschen(titel, text, fn) { V.dialog(titel, "<p>" + text + "</p>", [["Entfernen", "weg", fn], ["Abbrechen", "still"]]); }

  /* ---------- Erinnerungen ---------- */
  var TERMINE = ["2027-01-15", "2027-01-22", "2027-02-01", "2027-03-01", "2027-06-01", "2027-12-01"];
  function aktive() { return V.S.erinnerungen.filter(function (r) { return r.aktiv; }).sort(function (a, b) { return a.datum < b.datum ? -1 : 1; }); }
  function termin(o) { var r = o.erinnerung && V.finde(V.S.erinnerungen, o.erinnerung); return r && r.aktiv ? r.datum : ""; }
  function terminWahl(o) { return V.wahl("termin", "Erinnerung", TERMINE.map(function (t) { return [t, V.datum(t)]; }).concat(termin(o) && TERMINE.indexOf(termin(o)) < 0 ? [[termin(o), V.datum(termin(o))]] : []), termin(o), "Keine Erinnerung"); }
  function setzeTermin(o, datum, ziel) {
    var r = o.erinnerung && V.finde(V.S.erinnerungen, o.erinnerung);
    if (!datum) { if (r) r.aktiv = false; return; }
    if (r) { r.datum = datum; r.aktiv = true; return; }
    r = { id: V.neueId("r"), datum: datum, titel: o.name + " überprüfen", aktiv: true, wdh: "Keine", ziel: ziel };
    V.S.erinnerungen.push(r); o.erinnerung = r.id;
  }

  /* ==================== 2.1 ÜBERSICHT ==================== */
  P.app = function () {
    var f = V.fortschritt(), naechste = D.PRIO.filter(offen).concat(Object.keys(V.S.pruefen).filter(function (id) { return !offen(id); })).slice(0, 3), er = aktive();
    return '<div class="stapel"><h1>Willkommen, ' + esc(V.vorname(V.S.profil.name)) + '.</h1><p>Hier behalten Sie Ihre Nachlassorganisation im Blick. Gehen Sie in Ihrem eigenen Tempo vor und ergänzen Sie, was Ihnen wichtig ist.</p>' + DEMO + "Bitte keine echten persönlichen Informationen eingeben.</p></div>" +
      (V.S.hinweise && er[0] ? '<div class="hinweis"><p class="reihe" style="flex-wrap:nowrap">' + ic("bell") + "<span>Nächste Erinnerung am <b>" + V.datum(er[0].datum) + "</b>: " + esc(er[0].titel) + '</span></p><a href="#' + er[0].ziel + '">Jetzt ansehen</a></div>' : "") +
      '<section class="block"><h2>Meine Nachlassplanung</h2><div class="fortschritt"><div class="stapel">' + (f.pct === null ? "<p><b>Keine relevanten Aufgaben</b></p>" : '<p class="zahl">' + f.pct + ' %</p><p><b>Ihrer Checkliste bearbeitet</b></p><p>' + f.ok + " von " + f.rel + " relevanten Aufgaben erledigt. " + f.arbeit + " in Bearbeitung, " + f.offen + " offen.</p>") + "</div><div>" +
      D.BEREICHE.map(function (b) { var x = V.fortschritt(b.id); return '<a class="bereich" href="#' + b.ziel + '"><b>' + esc(b.name) + "</b><span>" + (x.pct === null ? "Keine relevanten Aufgaben" : x.ok + " von " + x.rel + ", " + x.pct + " %") + "</span>" + V.balken(x.pct) + "</a>"; }).join("") +
      '</div></div><p class="klein leise">Die Anzeige beschreibt den Bearbeitungsstand der Checkliste, nicht die rechtliche Vollständigkeit Ihrer Vorsorge.</p></section>' +
      '<section class="block"><h2>Ihre nächsten Schritte</h2>' + (naechste.length ? '<div class="zeilen">' + naechste.map(function (id) { var a = V.aufgabe(id), k = D.PRIO_AKTION[id] || [a.ziel, a.aktion]; return '<div class="zeile"><div><p class="t"><a href="#' + a.ziel + '" style="text-decoration:none;color:inherit">' + esc(D.PRIO_TITEL[id] || a.titel) + '</a></p><p style="margin-top:5px" class="reihe">' + st(D.STATUS[a.status], D.STATUS_KL[a.status]) + (V.S.pruefen[id] ? st("Bitte überprüfen", "stopp") : "") + '</p></div><div class="akt"><a class="btn neben s" href="#' + k[0] + '">' + k[1] + "</a></div></div>"; }).join("") + "</div>" : "<p>Sie haben alle relevanten Aufgaben bearbeitet.</p>") +
      '<div class="reihe"><a class="btn haupt s" href="#app-aufgaben">Alle Aufgaben anzeigen</a><a class="btn still s" href="#app-dokumente">Dokument oder Ablageort erfassen</a></div></section>' +
      '<div class="zwei"><section class="block"><h2>Meine Vertrauenspersonen</h2><div class="zeilen">' + V.S.personen.map(function (p) { return '<a class="zeile" style="grid-template-columns:46px minmax(0,1fr);color:inherit;text-decoration:none" href="#app-personen-' + p.id + '"><span class="initialen">' + V.initialen(p.name) + '</span><span><b class="t">' + esc(p.name) + '</b><br><span class="klein leise">' + esc(V.zust(p)) + "</span></span></a>"; }).join("") + '</div><a class="btn still s" style="justify-self:start" href="#app-personen">Vertrauenspersonen verwalten</a></section>' +
      '<section class="block"><h2>Meine Erinnerungen</h2>' + (er.length ? '<div class="zeilen">' + er.slice(0, 3).map(function (r) { return '<div class="zeile" style="grid-template-columns:100px minmax(0,1fr)"><b class="t">' + V.datum(r.datum) + "</b><span>" + esc(r.titel) + "</span></div>"; }).join("") + "</div>" : "<p>Keine aktiven Erinnerungen.</p>") + '<a class="btn still s" style="justify-self:start" href="#app-einstellungen-erinnerungen">Erinnerungen verwalten</a></section></div>';
  };
  P["app-aufgaben"] = function () {
    var w = V.UI.aufg || "alle", l = V.aufgaben().filter(function (a) { return w === "alle" || a.status === w; }), f = V.fortschritt();
    return zurueck("Übersicht", "app") + '<div class="stapel"><h1>Alle Aufgaben</h1><p>' + (f.pct === null ? "Keine relevanten Aufgaben." : f.ok + " von " + f.rel + " relevanten Aufgaben erledigt, " + f.pct + " %.") + '</p></div><div class="filter" role="group" aria-label="Aufgaben filtern">' + [["alle", "Alle"]].concat(Object.keys(D.STATUS).map(function (k) { return [k, D.STATUS[k]]; })).map(function (k) { return '<button type="button" id="f-' + k[0] + '" data-act="aufgfilter" data-w="' + k[0] + '" aria-pressed="' + (w === k[0]) + '">' + k[1] + " (" + V.aufgaben().filter(function (a) { return k[0] === "alle" || a.status === k[0]; }).length + ")</button>"; }).join("") + "</div>" +
      (l.length ? D.BEREICHE.map(function (b) { var t = l.filter(function (a) { return a.id[0] === b.id; }); return t.length ? '<section class="block"><h2>' + esc(b.name) + "</h2>" + aufgabenzeilen(t) + "</section>" : ""; }).join("") : '<section class="block"><p>Keine Aufgaben mit diesem Status.</p></section>');
  };
  A.aufgfilter = function (b) { V.UI.aufg = b.dataset.w; V.zeige(true); };

  /* ==================== 2.2 MEINE VORSORGE ==================== */
  var VORS = [["Patientenverfügung", "V01"], ["Vorsorgeauftrag", "V02"], ["Testament", "V03"]];
  function dokNach(name) { return V.S.dokumente.filter(function (d) { return d.name === name; })[0]; }
  function ablage(d) { return d.ort ? ["Ablageort erfasst", "ok"] : d.kopie ? ["Digitale Kopie hinterlegt", "ok"] : ["Ablageort offen", "arbeit"]; }
  P["app-vorsorge"] = function () {
    return kopf("Ihre Vorsorge. Schritt für Schritt.", "Behalten Sie Ihre Vorsorgedokumente im Blick. Prüfen Sie, was bereits geregelt ist, wo sich Ihre Unterlagen befinden und welche Aufgaben noch offen sind.", "Bitte keine echten Dokumente oder persönlichen Informationen eingeben.") +
      '<section class="stapel voll"><h2>Meine Vorsorgedokumente</h2><div class="drei">' + VORS.map(function (v) {
        var d = dokNach(v[0]), s = V.S.status[v[1]];
        if (!d) return '<div class="karte"><span class="zeichen">' + ic("file-text") + "</span><h3>" + v[0] + "</h3><p>" + st("Noch nicht erfasst", "arbeit") + '</p><button class="btn neben s" type="button" data-act="dokneu" data-name="' + v[0] + '">Erfassen</button></div>';
        var ohneOrt = !d.ort && !d.kopie;
        return '<div class="karte"><span class="zeichen">' + ic("file-text") + "</span><h3>" + v[0] + "</h3><p>Vorhanden. Überprüfung " + { erledigt: "erledigt", arbeit: "in Bearbeitung", offen: "offen", egal: "nicht relevant" }[s] + '.</p><p class="klein reihe" style="flex-wrap:nowrap;align-items:flex-start">' + ic("map-pin") + "<span>" + esc(d.ort || (d.kopie ? "Digitale Kopie hinterlegt" : "Ablageort offen")) + '</span></p><div class="stapel unten" style="gap:8px">' +
          (ohneOrt ? '<button class="btn haupt s" type="button" data-act="dokedit" data-id="' + d.id + '">Ablageort ergänzen</button><a class="btn still s" href="#app-vorsorge-' + d.id + '">Details ansehen</a>' : '<a class="btn ' + (s === "erledigt" ? "neben" : "haupt") + ' s" href="#app-vorsorge-' + d.id + '">' + (s === "erledigt" ? "Details ansehen" : "Überprüfen") + "</a>" + (v[1] === "V01" ? '<a class="btn still s" href="#app-ratgeber-patientenverfuegung">Anleitung lesen</a>' : "")) + "</div></div>";
      }).join("") + '</div><p><button class="link" type="button" data-act="vorsorgedoks">Alle Dokumente &amp; Ablageorte ansehen</button></p></section>' + checkliste("V", "Meine Vorsorgecheckliste") +
      '<div class="hinweis"><div><h2>Unterstützung bei Ihrer Vorsorge</h2><p>Sie wissen nicht, wie Sie ein Vorsorgedokument erstellen oder überprüfen sollen? Unsere Anleitungen helfen Ihnen, die nächsten Schritte zu planen.</p></div><div class="reihe"><a class="btn haupt s" href="#app-ratgeber-patientenverfuegung">Patientenverfügung erstellen</a><a class="btn neben s" href="#app-ratgeber">Weitere Anleitungen entdecken</a></div></div>';
  };
  A.vorsorgedoks = function () { V.UI.dok = { q: "", kat: "Vorsorge", art: "" }; location.hash = "app-dokumente"; };

  /* ==================== 2.3 DOKUMENTE & ABLAGEORTE ==================== */
  P["app-dokumente"] = function () {
    var u = V.UI.dok = V.UI.dok || { q: "", kat: "", art: "" }, a = V.S.dokumente, mit = a.filter(function (d) { return d.ort; }).length, ohne = a.filter(function (d) { return !d.ort && !d.kopie; }).length;
    return '<div class="reihe zwischen" style="align-items:flex-end">' + kopf("Alles Wichtige wiederfinden.", "Erfassen Sie Ihre wichtigen Dokumente oder halten Sie fest, wo sich die Originale befinden. So behalten Sie den Überblick, auch wenn Ihre Unterlagen an verschiedenen Orten liegen.", "Bitte keine echten Dokumente, Passwörter oder Zugangsdaten eingeben.") + '<button class="btn haupt" type="button" data-act="dokneu">' + ic("plus") + "Dokument oder Ablageort erfassen</button></div>" +
      '<section class="block"><div><h2>Meine Dokumente</h2><p>' + a.length + (a.length === 1 ? " erfasster Eintrag, " : " erfasste Einträge, ") + mit + " mit Ablageort, " + ohne + (ohne === 1 ? " Ablageort offen" : " Ablageorte offen") + '</p></div><div class="drei"><div class="feld"><label for="dokq">Dokument suchen</label><input id="dokq" type="search" value="' + esc(u.q) + '" autocomplete="off"></div>' + V.wahl("dokkat", "Kategorie", Object.keys(D.KAT_RECHT), u.kat, "Alle") + V.wahl("dokart", "Ablageart", [["ort", "Aufbewahrungsort"], ["kopie", "Digitale Kopie"], ["offen", "Noch offen"]], u.art, "Alle") + '</div><div id="dokliste">' + dokliste() + '</div><p class="klein leise">Der Status bezeichnet die Ablage, nicht die rechtliche Gültigkeit.</p></section>' +
      '<section class="stapel voll"><h2>Zwei Möglichkeiten zur Hinterlegung</h2><div class="zwei"><div class="karte"><span class="zeichen">' + ic("map-pin") + "</span><h3>Nur Aufbewahrungsort erfassen</h3><p>Sie behalten Ihr Original am bisherigen Ort und notieren, wo es zu finden ist.</p></div><div class=\"karte\"><span class=\"zeichen\">" + ic("file-text") + '</span><h3>Dokument hinterlegen</h3><p>Sie ergänzen eine digitale Kopie. In der Demo kann dafür nur ein vorbereitetes Beispieldokument ausgewählt werden.</p></div></div><p class="klein leise">Eine digitale Kopie ersetzt nicht zwingend das Original. Bestehende Ablagen können unverändert weitergenutzt werden.</p></section>';
  };
  function dokliste() {
    var u = V.UI.dok, l = V.S.dokumente.filter(function (d) { return (!u.q || d.name.toLowerCase().indexOf(u.q.toLowerCase().trim()) > -1) && (!u.kat || d.kat === u.kat) && (!u.art || (u.art === "ort" ? d.ort : u.art === "kopie" ? d.kopie : !d.ort && !d.kopie)); });
    if (!l.length) return '<p>Keine passenden Einträge gefunden. <button class="link" type="button" data-act="dokleer">Suche und Filter zurücksetzen</button></p>';
    return '<div class="zeilen">' + l.map(function (d) { var s = ablage(d); return '<a class="zeile" style="color:inherit;text-decoration:none" href="#app-dokumente-' + d.id + '"><span><b class="t">' + esc(d.name) + '</b><br><span class="klein leise">' + esc(d.kat) + '</span></span><span class="akt"><span class="klein">' + esc(d.ort || (d.kopie ? d.kopie : "Noch nicht erfasst")) + "</span>" + st(s[0], s[1]) + "</span></a>"; }).join("") + "</div>";
  }
  V.dokFilter = function (t) { var u = V.UI.dok; if (t.id === "dokq") u.q = t.value; if (t.id === "dokkat") u.kat = t.value; if (t.id === "dokart") u.art = t.value; V.$("#dokliste").innerHTML = dokliste(); };
  A.dokleer = function () { V.UI.dok = null; V.zeige(true); };

  function dokDetail(id, von) {
    var d = V.finde(V.S.dokumente, id); if (!d) return null;
    var auf = (D.DOK_AUFGABEN[d.name] || []).filter(function (a) { return a !== "V04" || d.name === "Testament"; }), v01 = d.name === "Patientenverfügung", vor = von === "vorsorge", s = ablage(d), r = termin(d);
    var fin = V.S.finanzen.filter(function (f) { return f.dok === d.id; });
    return zurueck(vor ? "Meine Vorsorge" : "Dokumente & Ablageorte", vor ? "app-vorsorge" : "app-dokumente") + '<div class="reihe zwischen"><h1>' + esc(d.name) + "</h1>" + st(s[0], s[1]) + '</div><section class="block"><dl class="angaben"><dt>Dokumentenstatus</dt><dd>Vorhanden</dd><dt>Kategorie</dt><dd>' + esc(d.kat) + "</dd><dt>Aufbewahrungsort</dt><dd><b>" + esc(d.ort || "Noch nicht erfasst") + "</b></dd><dt>Digitale Kopie</dt><dd>" + esc(d.kopie || "Keine Kopie vorhanden") + "</dd><dt>Letzte Überprüfung</dt><dd>" + V.datum(d.geprueft) + "</dd><dt>Nächste Erinnerung</dt><dd>" + V.datum(r) + "</dd>" + (d.notiz ? "<dt>Notiz</dt><dd>" + esc(d.notiz) + "</dd>" : "") + (fin.length ? '<dt>Verknüpft mit</dt><dd><a href="#app-finanzen">' + esc(fin.map(function (f) { return f.name; }).join(", ")) + " in Finanzen &amp; Versicherungen</a></dd>" : "") + '</dl><div class="reihe">' +
      '<button class="btn ' + (d.ort || d.kopie ? "neben" : "haupt") + ' s" type="button" data-act="dokedit" data-id="' + d.id + '">' + (d.ort || d.kopie ? "Ablageort bearbeiten" : "Ablageort ergänzen") + "</button>" + (v01 ? '<a class="btn still s" href="#app-ratgeber-patientenverfuegung">Anleitung lesen</a>' : d.kat === "Vorsorge" ? '<a class="btn still s" href="#app-ratgeber-vorsorge">Anleitung als Vorschau ansehen</a>' : "") + (d.erinnerung ? '<a class="btn still s" href="#app-einstellungen-erinnerungen">Erinnerung bearbeiten</a>' : "") + '<button class="btn weg s" type="button" data-act="dokweg" data-id="' + d.id + '">Eintrag entfernen</button></div></section>' +
      (auf.length ? '<section class="block"><h2>Aufgaben zu diesem Dokument</h2>' + aufgabenzeilen(auf.map(V.aufgabe)) + (v01 && V.S.status.V01 !== "erledigt" ? '<div class="hinweis"><p>Anleitung gelesen und Ablageort kontrolliert? Dann können Sie die Überprüfung abschliessen.</p><button class="btn haupt s" type="button" data-act="pvfertig" data-id="' + d.id + '">Überprüfung abschliessen</button></div>' : "") + '<p class="klein leise">Das Erfassen eines Dokuments sagt nichts über seine rechtliche Wirksamkeit aus.</p></section>' : "") +
      '<p class="klein leise">Ein Dokument wird durch seine Erfassung nicht automatisch für andere Personen sichtbar. <a href="#app-personen">Freigaben verwalten</a></p>';
  }
  P.dokDetail = dokDetail;
  A.pvfertig = function (b) {
    var d = V.finde(V.S.dokumente, b.dataset.id);
    V.dialog("Überprüfung abschliessen", "<p>Sie bestätigen, dass Sie Ihre Patientenverfügung durchgesehen und den Ablageort kontrolliert haben. Die Aufgabe wird als erledigt markiert.</p>" + (d.ort ? "<p>Original: <b>" + esc(d.ort) + "</b></p>" : "") + '<div class="felder">' + V.wahl("pdatum", "Datum der Überprüfung", D.PRUEFDATEN.slice(2), D.HEUTE) + terminWahl(d) + "</div>", [["Überprüfung abschliessen", "haupt", function (f) { d.geprueft = f.elements.pdatum.value; setzeTermin(d, f.elements.termin.value, "app-vorsorge-" + d.id); V.setzeStatus("V01", "erledigt"); }], ["Abbrechen", "still"]]);
  };
  function dokForm(d, name) {
    var neu = !d; d = d || { name: "", kat: "", ort: "", kopie: "", geprueft: "", erinnerung: "", notiz: "" };
    var da = V.S.dokumente.map(function (x) { return x.name; }), typen = D.DOKTYPEN.filter(function (t) { return da.indexOf(t[0]) < 0; }).map(function (t) { return t[0]; });
    if (neu && !typen.length) { V.meldung("Alle vorbereiteten Dokumenttypen sind bereits erfasst."); return; }
    if (neu) d.name = name || typen[0];
    var art = d.ort && d.kopie ? "beides" : d.kopie ? "kopie" : "ort", letzter = null;
    V.dialog(neu ? "Dokument oder Ablageort erfassen" : d.name + " bearbeiten", '<div class="felder">' + (neu ? V.wahl("dname", "Bezeichnung", typen, d.name) : "") + V.wahl("dkat", "Kategorie", Object.keys(D.KAT_RECHT), d.kat || D.DOKTYPEN.filter(function (t) { return t[0] === d.name; })[0][1]) + '<div class="feld breit" role="radiogroup" aria-label="Hinterlegung"><span class="label">Hinterlegung</span><div class="wahl">' + [["ort", "Aufbewahrungsort"], ["kopie", "Digitale Kopie"], ["beides", "Beides"]].map(function (x) { return '<label><input type="radio" name="dart" value="' + x[0] + '"' + (x[0] === art ? " checked" : "") + "><span>" + x[1] + "</span></label>"; }).join("") + "</div></div>" +
      V.wahl("dort", "Aufbewahrungsort", D.ORTE, d.ort, "Bitte wählen") + V.wahl("dkopie", "Beispieldokument auswählen", D.KOPIEN.slice(1), d.kopie, "Bitte wählen") + V.wahl("dgeprueft", "Letzte Überprüfung", D.PRUEFDATEN, d.geprueft) + terminWahl(d) + V.wahl("dnotiz", "Notiz", D.DOKNOTIZ, d.notiz, null, true) + '</div><p class="klein leise">In der Demo wählen Sie aus vorbereiteten Angaben. Es werden keine Dateien hochgeladen.</p>',
      [["Speichern", "haupt", function (f) {
        var e = f.elements, w = e.dart.value, ort = w !== "kopie" ? e.dort.value : "", kopie = w !== "ort" ? e.dkopie.value : "";
        if (w !== "kopie" && !ort) return V.dialogFehler("Bitte wählen Sie einen Aufbewahrungsort.");
        if (w !== "ort" && !kopie) return V.dialogFehler("Bitte wählen Sie ein Beispieldokument.");
        if (neu) { d.id = V.neueId("dok"); d.name = e.dname.value; V.S.dokumente.push(d); }
        d.kat = e.dkat.value; d.ort = ort; d.kopie = kopie; d.geprueft = e.dgeprueft.value; d.notiz = e.dnotiz.value; setzeTermin(d, e.termin.value, "app-dokumente-" + d.id);
        folge("«" + d.name + "» ist gespeichert.", d.name === "Testament" && ort ? "V04" : null);
        if (neu) V.UI.dok = null; sichern();
      }], ["Abbrechen", "still"]], function (f, t) {
        var w = f.elements.dart.value; V.$('[data-feld="dort"]', f).hidden = w === "kopie"; V.$('[data-feld="dkopie"]', f).hidden = w === "ort";
        if (neu && t && t.id === "dname" && letzter !== t.value) { letzter = t.value; f.elements.dkat.value = D.DOKTYPEN.filter(function (x) { return x[0] === t.value; })[0][1]; }
      });
  }
  A.dokneu = function (b) { dokForm(null, b.dataset.name); };
  A.dokedit = function (b) { dokForm(V.finde(V.S.dokumente, b.dataset.id)); };
  A.dokweg = function (b) {
    var d = V.finde(V.S.dokumente, b.dataset.id);
    loeschen("«" + esc(d.name) + "» entfernen?", "Der Eintrag verschwindet aus Ihrer Übersicht. Verknüpfte Aufgaben werden zur Überprüfung markiert.", function () {
      V.S.dokumente = V.S.dokumente.filter(function (x) { return x.id !== d.id; });
      V.S.finanzen.forEach(function (f) { if (f.dok === d.id) { f.dok = ""; f.ort = ""; } });
      V.S.erinnerungen = V.S.erinnerungen.filter(function (r) { return r.ziel !== "app-dokumente-" + d.id && r.ziel !== "app-vorsorge-" + d.id; });
      (D.DOK_AUFGABEN[d.name] || []).forEach(function (a) { V.S.pruefen[a] = true; });
      V.speichern(); V.meldung("«" + d.name + "» ist entfernt."); location.hash = location.hash.indexOf("vorsorge") > 0 ? "app-vorsorge" : "app-dokumente";
    });
  };

  /* ---------- Einträge als aufklappbare Zeilen (2.4 und 2.5) ---------- */
  function eintrag(e, status, dl, knoepfe, text) {
    return '<details class="auf" data-auf="' + e.id + '"' + ((V.UI.auf || {})[e.id] ? " open" : "") + '><summary><span class="reihe"><span>' + esc(e.name) + "</span>" + st(status[0], status[1]) + '</span>' + (text ? '<span class="klein leise" style="font-weight:400;display:block">' + esc(text) + "</span>" : "") + '</summary><div class="stapel voll"><dl class="angaben">' + dl.map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + esc(x[1] || "Nicht erfasst") + "</dd>"; }).join("") + '</dl><div class="reihe">' + knoepfe + "</div></div></details>";
  }

  /* ==================== 2.4 FINANZEN & VERSICHERUNGEN ==================== */
  function finDok(f) { return f.dok && V.finde(V.S.dokumente, f.dok); }
  P["app-finanzen"] = function () {
    var f = V.fortschritt("F"), rest = f.arbeit + f.offen, r = V.finde(V.S.erinnerungen, "r2");
    return '<div class="reihe zwischen" style="align-items:flex-end">' + kopf("Ihre finanziellen Angelegenheiten im Blick.", "Halten Sie fest, bei welchen Banken, Vorsorgeeinrichtungen und Versicherungen Sie Verträge oder Konten haben. Ergänzen Sie weitere Vermögenswerte und laufende Verpflichtungen. Sie entscheiden, welche Angaben Sie erfassen möchten.", "Bitte keine echten Bankdaten, Zugangsdaten oder vertraulichen Dokumente eingeben.") + '<button class="btn haupt" type="button" data-act="finneu">' + ic("plus") + "Finanziellen Eintrag hinzufügen</button></div>" +
      '<section class="stapel voll"><div><h2>Meine Finanzübersicht</h2><p>' + V.S.finanzen.length + " erfasste Einträge, " + rest + (rest === 1 ? " Aufgabenbereich" : " Aufgabenbereiche") + " noch offen</p></div>" + D.FINKAT.map(function (k) {
        var l = V.S.finanzen.filter(function (x) { return x.kat === k.k; });
        return '<div class="block" style="gap:8px"><div class="reihe zwischen"><h3 class="reihe">' + '<span class="zeichen">' + ic(k.ic) + "</span>" + k.t + '</h3><button class="btn ' + (l.length ? "still" : "neben") + ' s" type="button" data-act="finneu" data-kat="' + k.k + '">Ergänzen<span class="sr">: ' + k.t + "</span></button></div>" + (l.length ? "<div>" + l.map(function (x) {
          var d = finDok(x);
          return eintrag(x, ["Erfasst", "ok"], [["Institution", x.inst], ["Ansprechstelle", x.stelle], ["Unterlagen", d ? d.name + ": " + (d.ort || d.kopie || "Ablageort offen") : x.ort], ["Letzte Überprüfung", x.geprueft ? V.datum(x.geprueft) : ""], ["Erinnerung", termin(x) ? V.datum(termin(x)) : ""]].concat(x.notiz ? [["Notiz", x.notiz]] : []), '<button class="btn neben s" type="button" data-act="finedit" data-id="' + x.id + '">Bearbeiten</button>' + (d ? '<a class="btn still s" href="#app-dokumente-' + d.id + '">Dokument ansehen</a>' : "") + '<button class="btn weg s" type="button" data-act="finweg" data-id="' + x.id + '">Entfernen</button>', x.inst);
        }).join("") + "</div>" : '<p class="leise">Noch keine Angaben erfasst</p>') + "</div>";
      }).join("") + '<p class="klein leise">Die Übersicht zeigt keine aktuellen Kontostände. Fehlende Angaben zu Verpflichtungen bedeuten nicht, dass keine bestehen.</p></section>' + checkliste("F", "Meine Checkliste") +
      '<div class="hinweis"><p>' + (r && r.aktiv ? "Nächste Erinnerung: " + esc(r.titel) + ", " + V.datum(r.datum) : "Keine Erinnerung zur Versicherungsübersicht aktiv") + '</p><div class="reihe"><a class="btn neben s" href="#app-einstellungen-erinnerungen">Erinnerung bearbeiten</a><a class="btn still s" href="#app-dokumente">Dokumente &amp; Ablageorte ansehen</a></div></div>';
  };
  function finForm(x, kat) {
    var neu = !x; x = x || { kat: kat || "Verpflichtung", name: "", inst: "", stelle: "", dok: "", ort: "", geprueft: "", erinnerung: "", notiz: "" };
    var K = function (k) { return D.FINKAT.filter(function (y) { return y.k === k; })[0]; };
    var wert = x.dok ? "dok:" + x.dok : x.ort;
    V.dialog(neu ? "Finanziellen Eintrag hinzufügen" : x.name + " bearbeiten", '<div class="felder">' + (neu ? V.wahl("fkat", "Kategorie", D.FINKAT.map(function (k) { return k.k; }), x.kat) : "") + V.wahl("fname", "Bezeichnung", K(x.kat).bsp, x.name || K(x.kat).bsp[0]) + V.wahl("finst", "Institution", D.INST, x.inst) + V.wahl("fstelle", "Ansprechstelle", D.STELLEN, x.stelle) +
      V.wahl("funt", "Unterlagen oder Ablageort", V.S.dokumente.map(function (d) { return ["dok:" + d.id, "Dokument: " + d.name]; }).concat(D.ORTE.map(function (o) { return [o, o]; })), wert, "Keine Angabe") + V.wahl("fgeprueft", "Letzte Überprüfung", D.PRUEFDATEN, x.geprueft) + terminWahl(x) + V.wahl("fnotiz", "Notiz", D.FINNOTIZ, x.notiz) + '</div><p class="klein leise">Beträge, Kontonummern und Zugangsdaten werden nicht erfasst.</p>',
      [["Speichern", "haupt", function (f) {
        var e = f.elements, u = e.funt.value;
        if (neu) { x.id = V.neueId("fin"); x.kat = e.fkat.value; V.S.finanzen.push(x); (V.UI.auf = V.UI.auf || {})[x.id] = true; }
        x.name = e.fname.value; x.inst = e.finst.value; x.stelle = e.fstelle.value; x.dok = u.indexOf("dok:") === 0 ? u.slice(4) : ""; x.ort = x.dok ? "" : u; x.geprueft = e.fgeprueft.value; x.notiz = e.fnotiz.value; setzeTermin(x, e.termin.value, "app-finanzen");
        folge("«" + x.name + "» ist gespeichert.", K(x.kat).auf); sichern();
      }], ["Abbrechen", "still"]], function (f, t) { if (t && t.id === "fkat") f.elements.fname.innerHTML = K(t.value).bsp.map(function (b) { return "<option>" + esc(b) + "</option>"; }).join(""); });
  }
  A.finneu = function (b) { finForm(null, b.dataset.kat); };
  A.finedit = function (b) { finForm(V.finde(V.S.finanzen, b.dataset.id)); };
  A.finweg = function (b) {
    var x = V.finde(V.S.finanzen, b.dataset.id), k = D.FINKAT.filter(function (y) { return y.k === x.kat; })[0];
    loeschen("«" + x.name + "» entfernen?", "Verknüpfte Dokumente bleiben erhalten. Die zugehörige Aufgabe wird zur Überprüfung markiert.", function () { V.S.finanzen = V.S.finanzen.filter(function (y) { return y.id !== x.id; }); V.S.pruefen[k.auf] = true; sichern(); V.meldung("«" + x.name + "» ist entfernt."); });
  };

  /* ==================== 2.5 DIGITALER NACHLASS ==================== */
  function digEntwurf(x) { return x.kat === "Onlinekonto" ? !(x.anbieter && x.ort) : !x.ort; }
  P["app-digital"] = function () {
    var n = V.S.digital.length, e = V.S.digital.filter(digEntwurf).length;
    return '<div class="reihe zwischen" style="align-items:flex-end">' + kopf("Auch digital alles Wichtige im Blick.", "Halten Sie fest, welche digitalen Dienste Sie nutzen, wo sich wichtige Dateien befinden und was später mit Ihren Konten geschehen soll. Sie müssen Ihre bestehenden Ablagen dafür nicht verändern.", "Bitte keine echten Passwörter, Zugangscodes, privaten Schlüssel oder vertraulichen Dateien eingeben.") + '<button class="btn haupt" type="button" data-act="digneu">' + ic("plus") + "Digitalen Eintrag hinzufügen</button></div>" +
      '<section class="stapel voll"><div><h2>Meine digitale Übersicht</h2><p>' + n + " vorhandene Einträge, " + e + " davon als Entwurf</p></div>" + D.DIGKAT.map(function (k) {
        var l = V.S.digital.filter(function (x) { return x.kat === k.k; });
        return '<div class="block" style="gap:8px"><div class="reihe zwischen"><h3 class="reihe"><span class="zeichen">' + ic(k.ic) + "</span>" + k.t + '</h3><button class="btn ' + (l.length ? "still" : "neben") + ' s" type="button" data-act="digneu" data-kat="' + esc(k.k) + '">' + (l.length ? "Ergänzen" : k.opt) + '<span class="sr">: ' + k.t + "</span></button></div>" + (l.length ? "<div>" + l.map(function (x) {
          var p = x.person && V.finde(V.S.personen, x.person), en = digEntwurf(x);
          return eintrag(x, en ? ["Entwurf", "arbeit"] : ["Erfasst", "ok"], [["Anbieter oder Dienst", x.anbieter], ["Ablagehinweis", x.ort], ["Gewünschter Umgang", x.wunsch || "Noch offen"], ["Erinnerung", termin(x) ? V.datum(termin(x)) : ""], ["Vorgesehene Person", p ? p.name : ""]].concat(x.notiz ? [["Notiz", x.notiz]] : []), '<button class="btn ' + (en ? "haupt" : "neben") + ' s" type="button" data-act="digedit" data-id="' + x.id + '">' + (en ? "Entwurf vervollständigen" : "Bearbeiten") + '</button><button class="btn weg s" type="button" data-act="digweg" data-id="' + x.id + '">Entfernen</button>', x.ort || "Anbieter und Wünsche noch nicht erfasst");
        }).join("") + "</div>" : '<p class="leise">Noch keine Angaben erfasst</p>') + "</div>";
      }).join("") + '<p class="klein leise">Fehlende Angaben bedeuten nicht, dass keine weiteren Konten oder Vermögenswerte bestehen. Wünsche werden dokumentiert, nicht automatisch ausgeführt.</p></section>' + checkliste("D", "Meine Checkliste") +
      '<div class="hinweis"><p>Die Übersicht ersetzt keinen Passwortmanager.</p><a class="btn neben s" href="#app-ratgeber-digital">Wegleiter zum digitalen Nachlass ansehen</a></div>';
  };
  function digForm(x, kat) {
    var neu = !x; x = x || { kat: kat || "Onlinekonto", name: "", anbieter: "", ort: "", wunsch: "", erinnerung: "", notiz: "", person: "" };
    var K = function (k) { return D.DIGKAT.filter(function (y) { return y.k === k; })[0]; }, o = function (l, leer) { return (leer ? '<option value="">' + leer + "</option>" : "") + l.map(function (b) { return "<option>" + esc(b) + "</option>"; }).join(""); };
    V.dialog(neu ? "Digitalen Eintrag hinzufügen" : x.name + " bearbeiten", '<div class="felder">' + (neu ? V.wahl("gkat", "Kategorie", D.DIGKAT.map(function (k) { return k.k; }), x.kat) : "") + V.wahl("gname", "Bezeichnung", K(x.kat).bsp, x.name || K(x.kat).bsp[0]) + V.wahl("ganb", "Anbieter oder Dienst", K(x.kat).anb, x.anbieter, "Nicht erfasst") + V.wahl("gort", "Ablageort oder Hinweis", D.DIGORTE, x.ort, "Nicht erfasst") + V.wahl("gwunsch", "Gewünschter Umgang", K(x.kat).w, x.wunsch, "Noch offen") + V.wahl("gperson", "Vorgesehene Person", V.S.personen.map(function (p) { return [p.id, p.name]; }), x.person, "Keine Angabe") + terminWahl(x) + V.wahl("gnotiz", "Notiz", D.DIGNOTIZ, x.notiz) + '</div><p class="klein leise">Keine Passwörter, Codes oder Schlüssel erfassen. Eine vorgesehene Person erhält dadurch keine Berechtigung.</p>',
      [["Speichern", "haupt", function (f) {
        var e = f.elements, vorher = x.wunsch;
        if (neu) { x.id = V.neueId("dig"); x.kat = e.gkat.value; V.S.digital.push(x); (V.UI.auf = V.UI.auf || {})[x.id] = true; }
        x.name = e.gname.value; x.anbieter = e.ganb.value; x.ort = e.gort.value; x.wunsch = e.gwunsch.value; x.person = e.gperson.value; x.notiz = e.gnotiz.value; setzeTermin(x, e.termin.value, "app-digital");
        var a = K(x.kat).auf; if (digEntwurf(x)) a = null; else if ((!a || !offen(a)) && x.wunsch && x.wunsch !== vorher) a = "D05";
        folge("«" + x.name + "» ist " + (digEntwurf(x) ? "als Entwurf " : "") + "gespeichert.", a); sichern();
      }], ["Abbrechen", "still"]], function (f, t) { if (t && t.id === "gkat") { var k = K(t.value), e = f.elements; e.gname.innerHTML = o(k.bsp); e.ganb.innerHTML = o(k.anb, "Nicht erfasst"); e.gwunsch.innerHTML = o(k.w, "Noch offen"); } });
  }
  A.digneu = function (b) { digForm(null, b.dataset.kat); };
  A.digedit = function (b) { digForm(V.finde(V.S.digital, b.dataset.id)); };
  A.digweg = function (b) {
    var x = V.finde(V.S.digital, b.dataset.id), k = D.DIGKAT.filter(function (y) { return y.k === x.kat; })[0];
    loeschen("«" + x.name + "» entfernen?", "Nur der Eintrag in Vermacht wird entfernt. Am Konto selbst ändert sich nichts.", function () { V.S.digital = V.S.digital.filter(function (y) { return y.id !== x.id; }); if (k.auf) V.S.pruefen[k.auf] = true; sichern(); V.meldung("«" + x.name + "» ist entfernt."); });
  };

  /* ==================== 2.6 PERSÖNLICHE WÜNSCHE ==================== */
  function wunschZeilen(w) {
    var e = V.S.wuensche[w.id], z = []; if (!e) return z;
    w.g.forEach(function (g) { g[1].forEach(function (f) { var v = e.f[f[0]]; if (v && v.length) z.push([f[1], Array.isArray(v) ? v.join(", ") : v]); }); });
    return z;
  }
  P["app-wuensche"] = function () {
    var k = Object.keys(V.S.wuensche), en = k.filter(function (x) { return V.S.wuensche[x].entwurf; }).length;
    return kopf("Was Ihnen wichtig ist, soll nicht verloren gehen.", "Wie möchten Sie in Erinnerung bleiben? Welche Musik soll bei Ihrem Abschied gespielt werden? Wen möchten Sie informieren lassen? Halten Sie Ihre Wünsche in Ruhe fest und ergänzen Sie diese jederzeit. Sie müssen nicht alles auf einmal entscheiden.", "Bitte keine echten persönlichen Wünsche, Bilder, Kontaktdaten oder vertraulichen Unterlagen eingeben.") +
      '<div class="reihe"><button class="btn haupt" type="button" data-act="wunschneu">' + ic("plus") + 'Persönlichen Wunsch hinzufügen</button><a class="btn neben" href="#app-druck-abschied">Meine Abschiedswünsche ansehen</a></div>' +
      '<section class="stapel voll"><div><h2>Meine persönlichen Wünsche</h2><p>' + k.length + (k.length === 1 ? " vorhandener Eintrag, " : " vorhandene Einträge, ") + en + ' davon als Entwurf</p></div><div class="zwei">' + D.WUENSCHE.map(function (w) {
        var e = V.S.wuensche[w.id], z = wunschZeilen(w);
        return '<div class="karte"><div class="reihe zwischen" style="width:100%"><span class="zeichen">' + ic(w.ic) + "</span>" + (e ? st(e.entwurf ? "Entwurf" : "Erfasst", e.entwurf ? "arbeit" : "ok") : st("Noch nicht erfasst", "offen")) + "</div><h3>" + esc(w.t) + "</h3>" + (z.length ? '<dl class="angaben klein" style="width:100%">' + z.slice(0, 4).map(function (x) { return "<dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd>"; }).join("") + "</dl>" + (z.length > 4 ? '<p class="klein leise">und ' + (z.length - 4) + (z.length === 5 ? " weitere Angabe" : " weitere Angaben") + "</p>" : "") : "<p>" + esc(w.leer) + "</p>") + '<div class="reihe unten"><button class="btn ' + (e ? "neben" : "haupt") + ' s" type="button" data-act="wunsch" data-id="' + w.id + '">' + (e ? "Bearbeiten" : "Ergänzen") + '<span class="sr">: ' + esc(w.t) + "</span></button>" + (e ? '<button class="btn weg s" type="button" data-act="wunschweg" data-id="' + w.id + '">Löschen</button>' : "") + "</div></div>";
      }).join("") + "</div></section>" + checkliste("W", "Meine Checkliste") + '<div class="hinweis"><p>Die Angaben dokumentieren persönliche Wünsche. Sie ersetzen keine rechtsgültigen Verfügungen und lösen keine Bestattung oder Benachrichtigung aus.</p><a class="btn still s" href="#app-ratgeber-vorsorge">Ratgeber ansehen</a></div>';
  };
  A.wunschneu = function () { V.dialog("Welchen Bereich möchten Sie ergänzen?", '<div class="zeilen">' + D.WUENSCHE.map(function (w) { return '<div class="zeile"><div><p class="t">' + esc(w.t) + '</p><p class="klein leise">' + esc(w.leer) + '</p></div><button class="btn neben s" type="button" data-act="wunsch" data-id="' + w.id + '">Auswählen</button></div>'; }).join("") + "</div>", [["Abbrechen", "still"]]); };
  A.wunsch = function (b) {
    var w = V.finde(D.WUENSCHE, b.dataset.id), e = V.S.wuensche[w.id], f0 = e ? e.f : {};
    var speichern = function (entwurf) { return function (f) {
      var neu = {}; w.g.forEach(function (g) { g[1].forEach(function (x) { var v = x[3] ? V.gewaehlt(f, "w-" + x[0]) : f.elements["w-" + x[0]].value; if (v && v.length) neu[x[0]] = v; }); });
      if (!Object.keys(neu).length) return V.dialogFehler("Bitte wählen Sie mindestens eine Angabe aus.");
      V.S.wuensche[w.id] = { entwurf: entwurf, f: neu }; folge("«" + w.t + "» ist " + (entwurf ? "als Entwurf " : "") + "gespeichert.", entwurf ? null : w.id); sichern();
    }; };
    V.dialog(w.t, "<p>Alle Angaben sind freiwillig. Unentschiedenes darf offen bleiben.</p><div class=\"fragen\">" + w.g.map(function (g, i) { return "<details" + (i === 0 || g[1].some(function (x) { return f0[x[0]]; }) ? " open" : "") + "><summary>" + esc(g[0]) + '</summary><div class="felder">' + g[1].map(function (x) { return x[3] ? V.mehrfach("w-" + x[0], x[1], x[2], f0[x[0]]) : V.wahl("w-" + x[0], x[1], x[2], f0[x[0]], "Keine Angabe"); }).join("") + "</div></details>"; }).join("") + "</div>", [["Speichern", "haupt", speichern(false)], ["Entwurf speichern", "neben", speichern(true)], ["Abbrechen", "still"]]);
  };
  A.wunschweg = function (b) { var w = V.finde(D.WUENSCHE, b.dataset.id); loeschen("«" + w.t + "» löschen?", "Ihre Angaben in diesem Bereich werden entfernt. Die zugehörige Aufgabe wird zur Überprüfung markiert.", function () { delete V.S.wuensche[w.id]; V.S.pruefen[w.id] = true; sichern(); V.meldung("«" + w.t + "» ist gelöscht."); }); };

  /* ==================== 2.7 VERTRAUENSPERSONEN ==================== */
  var STUFE = { kein: "Kein Zugriff", ansehen: "Ansehen", bearbeiten: "Bearbeiten" }, TOD = { offen: "Noch offen", ja: "Vorgesehen", nein: "Nicht vorgesehen" };
  function rechte(p) { return D.RECHTE.filter(function (r) { return p.bestaetigt && p.bestaetigt[r[0]] && p.bestaetigt[r[0]] !== "kein"; }); }
  function lebenText(p, fam) {
    if (p.bestaetigt) { var r = rechte(p); return r.length ? ["Bestätigt: " + r.map(function (x) { return x[1] + " (" + STUFE[p.bestaetigt[x[0]]].toLowerCase() + ")"; }).join(", "), "ok"] : ["Kein Zugriff zu Lebzeiten, bestätigt", "offen"]; }
    return { entwurf: ["Berechtigungen in Bearbeitung", "arbeit"], offen: [fam ? "Noch nicht festgelegt" : "Berechtigungen offen", "offen"], kein: ["Kein Zugriff zu Lebzeiten", "offen"] }[p.stand];
  }
  function zugriffText() { var n = V.S.personen.filter(function (p) { return rechte(p).length; }).length; return V.S.personen.length + (V.S.personen.length === 1 ? " erfasste Person, " : " erfasste Personen, ") + (n ? n + (n === 1 ? " Person mit bestätigtem Zugriff" : " Personen mit bestätigtem Zugriff") : "noch keine Zugriffe freigegeben"); }
  function personenzeile(p, fam, knopf) { var t = lebenText(p, fam); return '<div class="zeile"><div class="reihe" style="flex-wrap:nowrap;align-items:flex-start"><span class="initialen">' + V.initialen(p.name) + '</span><div><p class="t">' + esc(p.name) + '</p><p class="klein leise">' + esc(V.zust(p)) + '</p><p style="margin-top:6px">' + st(t[0], t[1]) + '</p></div></div><div class="akt">' + knopf + "</div></div>"; }
  P["app-personen"] = function () {
    return '<div class="reihe zwischen" style="align-items:flex-end">' + kopf("Vertrauen ist eine persönliche Entscheidung.", "Bestimmen Sie, wer Sie bei Ihrer Nachlassorganisation unterstützen darf und wer später ausgewählte Informationen erhalten soll. Sie behalten die Kontrolle und können Ihre Entscheidungen jederzeit überprüfen.", "Keine echten Kontaktdaten oder Nachweise eingeben. Berechtigungen und Freigaben werden nur simuliert.") + '<button class="btn haupt" type="button" data-act="personneu">' + ic("plus") + "Vertrauensperson hinzufügen</button></div>" +
      '<section class="block"><div><h2>Meine Vertrauenspersonen</h2><p>' + zugriffText() + '</p></div><div class="zeilen">' + V.S.personen.map(function (p) { return personenzeile(p, false, '<a class="btn neben s" href="#app-personen-' + p.id + '">Berechtigungen verwalten</a>'); }).join("") + '</div><p class="klein leise">Die Benennung allein ermöglicht keinen Zugriff.</p></section>' + checkliste("T", "Meine Checkliste") +
      '<div class="hinweis"><p>Zuständigkeiten sind keine rechtlichen Vollmachten. Ein vorgesehener Zugriff nach einem Todesfall ist nur mit einer amtlichen Todesurkunde möglich, die vor der Freigabe geprüft wird.</p><div class="reihe"><a class="btn neben s" href="#app-familie">Familienbereich öffnen</a><a class="btn still s" href="#app-ratgeber-vorsorge">Ratgeber ansehen</a></div></div>';
  };
  P.person = function (id) {
    var p = V.finde(V.S.personen, id); if (!p) return null;
    var r = V.UI.reiter || "leben", t = lebenText(p), leben = r === "leben";
    return zurueck("Vertrauenspersonen", "app-personen") + '<div class="reihe" style="flex-wrap:nowrap"><span class="initialen" style="width:64px;height:64px;font-size:1.3rem">' + V.initialen(p.name) + "</span><div><h1>" + esc(p.name) + "</h1><p>" + esc(V.zust(p)) + "</p></div></div>" +
      '<section class="block"><div class="reihe zwischen"><div class="reihe">' + st(t[0], t[1]) + '</div><div class="reihe"><button class="btn still s" type="button" data-act="personrolle" data-id="' + p.id + '">Zuständigkeiten bearbeiten</button><button class="btn weg s" type="button" data-act="personweg" data-id="' + p.id + '">Person entfernen</button></div></div>' +
      '<div style="max-width:380px">' + V.wahl("pinfo", "Einladung und Information", Object.keys(D.INFO).map(function (k) { return [k, D.INFO[k]]; }), p.info).replace("<select", '<select data-person="' + p.id + '"') + '</div><p class="klein leise">Es werden keine echten Nachrichten versendet.</p></section>' +
      '<section><div class="reiter" role="tablist"><button type="button" role="tab" id="rt-leben" aria-selected="' + leben + '" data-act="reiter" data-w="leben">Zugriff zu Lebzeiten</button><button type="button" role="tab" id="rt-tod" aria-selected="' + !leben + '" data-act="reiter" data-w="tod">Freigabe nach Todesfall</button></div><div class="block" style="border-radius:0 0 var(--r) var(--r);border-top:0" role="tabpanel"><p>' +
      (leben ? "Legen Sie je Bereich fest, was " + esc(V.vorname(p.name)) + " bereits heute sehen oder bearbeiten darf. Wirksam wird die Auswahl erst, wenn Sie sie bestätigen." : "Legen Sie fest, welche Informationen " + esc(V.vorname(p.name)) + " nach einem Todesfall erhalten soll. Dies gewährt heute keinen Zugriff. Später erhält " + esc(V.vorname(p.name)) + " die Informationen nur, wenn eine amtliche Todesurkunde eingereicht und geprüft wurde.") + '</p><form id="rform" class="zeilen">' +
      D.RECHTE.map(function (x) { var w = leben ? p.leben : p.tod, o = leben ? STUFE : TOD; return '<div class="zeile"><label class="t" for="re-' + x[0] + '">' + x[1] + '</label><div class="akt"><select id="re-' + x[0] + '" name="' + x[0] + '">' + Object.keys(o).map(function (k) { return '<option value="' + k + '"' + (w[x[0]] === k ? " selected" : "") + ">" + o[k] + "</option>"; }).join("") + "</select></div></div>"; }).join("") + '</form><p class="fehler" id="rhinweis" hidden>Ihre Auswahl ist noch nicht gespeichert.</p><div class="reihe">' +
      (leben ? '<button class="btn haupt" type="button" data-act="rechteok" data-id="' + p.id + '">Berechtigungen bestätigen</button><button class="btn neben" type="button" data-act="rechteentwurf" data-id="' + p.id + '">Entwurf speichern</button>' + (rechte(p).length ? '<button class="btn weg" type="button" data-act="rechteweg" data-id="' + p.id + '">Zugriff entziehen</button>' : "") : '<button class="btn haupt" type="button" data-act="todok" data-id="' + p.id + '">Freigaben speichern</button>') + '<button class="btn still" type="button" data-act="rechteabbruch">Abbrechen</button></div></div></section>' +
      '<div class="hinweis"><p>Prüfen Sie, was ' + esc(V.vorname(p.name)) + ' mit den bestätigten Berechtigungen sieht.</p><a class="btn neben s" href="#app-rolle-' + p.id + '">Ansicht als ' + esc(V.vorname(p.name)) + " öffnen</a></div>";
  };
  function leseRechte() { var o = {}; D.RECHTE.forEach(function (r) { o[r[0]] = V.$("#re-" + r[0]).value; }); return o; }
  A.reiter = function (b) { V.UI.reiter = b.dataset.w; V.zeige(true); };
  A.rechteabbruch = function () { V.zeige(true); V.meldung("Nicht gespeicherte Änderungen sind verworfen."); };
  A.rechteentwurf = function (b) { var p = V.finde(V.S.personen, b.dataset.id); p.leben = leseRechte(); if (!p.bestaetigt) p.stand = "entwurf"; folge("Entwurf gespeichert. Er wird erst nach Ihrer Bestätigung wirksam."); sichern(); };
  A.rechteok = function (b) {
    var p = V.finde(V.S.personen, b.dataset.id); p.leben = leseRechte(); p.bestaetigt = leseRechte();
    var rest = V.S.personen.filter(function (x) { return !x.bestaetigt; }).map(function (x) { return V.vorname(x.name); });
    if (rest.length) folge("Berechtigungen für " + V.vorname(p.name) + " bestätigt. Noch nicht bestätigt: " + rest.join(", ") + "."); else folge("Berechtigungen für alle Personen bestätigt.", "T03");
    sichern();
  };
  A.rechteweg = function (b) {
    var p = V.finde(V.S.personen, b.dataset.id);
    V.dialog("Zugriff entziehen?", "<p>" + esc(V.vorname(p.name)) + " sieht danach keine Ihrer Informationen mehr. Die vorgesehenen Freigaben nach einem Todesfall bleiben unverändert.</p>", [["Zugriff entziehen", "weg", function () { p.leben = D.keineRechte(); p.bestaetigt = D.keineRechte(); if (V.S.status.T03 === "erledigt") V.S.pruefen.T03 = true; sichern(); V.meldung("Der Zugriff für " + V.vorname(p.name) + " ist entzogen."); }], ["Abbrechen", "still"]]);
  };
  A.todok = function (b) { var p = V.finde(V.S.personen, b.dataset.id); p.tod = leseRechte(); var fertig = V.S.personen.every(function (x) { return D.RECHTE.every(function (r) { return x.tod[r[0]] !== "offen"; }); }); folge("Vorgesehene Freigaben für " + V.vorname(p.name) + " gespeichert.", fertig ? "T04" : null); sichern(); };
  V.setzeInfo = function (id, w) { V.finde(V.S.personen, id).info = w; folge("Informationsstatus gespeichert.", V.S.personen.every(function (p) { return p.info === "informiert"; }) ? "T05" : null); sichern(); };
  A.personrolle = function (b) { var p = V.finde(V.S.personen, b.dataset.id); V.dialog("Zuständigkeiten von " + V.vorname(p.name), V.mehrfach("zust", "Vorgesehene Zuständigkeiten", D.ZUSTAENDIG, p.aufgaben) + '<p class="klein leise">Zuständigkeiten geben keine Informationen frei.</p>', [["Speichern", "haupt", function (f) { var z = V.gewaehlt(f, "zust"); if (!z.length) return V.dialogFehler("Bitte wählen Sie mindestens eine Zuständigkeit."); p.aufgaben = z; sichern(); V.meldung("Zuständigkeiten gespeichert."); }], ["Abbrechen", "still"]]); };
  A.personneu = function () {
    var da = V.S.personen.map(function (p) { return p.name; }), l = D.NEUEPERSONEN.filter(function (n) { return da.indexOf(n[0]) < 0; });
    ["Claudia Mustermann|Ehepartnerin", "Nina Mustermann|Tochter", "Lukas Mustermann|Sohn"].forEach(function (x) { x = x.split("|"); if (da.indexOf(x[0]) < 0) l.push(x); });
    if (!l.length) { V.meldung("Alle vorbereiteten Beispielpersonen sind bereits erfasst."); return; }
    V.dialog("Vertrauensperson hinzufügen", '<div class="felder">' + V.wahl("pneu", "Fiktive Beispielperson", l.map(function (n) { return [n[0], n[0] + ", " + n[1]]; }), l[0][0], null, true) + V.mehrfach("zust", "Vorgesehene Zuständigkeiten", D.ZUSTAENDIG, ["Organisatorische Aufgaben"]) + '</div><p class="klein leise">Die Person erhält zunächst keinen Zugriff. Es wird keine Einladung versendet.</p>', [["Hinzufügen", "haupt", function (f) {
      var n = f.elements.pneu.value, z = V.gewaehlt(f, "zust"); if (!z.length) return V.dialogFehler("Bitte wählen Sie mindestens eine Zuständigkeit.");
      V.S.personen.push({ id: V.neueId("vp"), name: n, rolle: l.filter(function (x) { return x[0] === n; })[0][1], aufgaben: z, leben: D.keineRechte(), bestaetigt: null, stand: "offen", tod: D.offeneFreigaben(), info: "nicht" }); sichern(); V.meldung(n + " ist hinzugefügt.");
    }], ["Abbrechen", "still"]]);
  };
  A.personweg = function (b) {
    var p = V.finde(V.S.personen, b.dataset.id);
    loeschen(p.name + " entfernen?", "Berechtigungen, vorgesehene Freigaben und zugeteilte Aufgaben dieser Person werden ebenfalls entfernt.", function () {
      V.S.personen = V.S.personen.filter(function (x) { return x.id !== p.id; }); Object.keys(V.S.zuteilung).forEach(function (k) { if (V.S.zuteilung[k] === p.id) delete V.S.zuteilung[k]; }); V.S.digital.forEach(function (d) { if (d.person === p.id) d.person = ""; });
      V.S.pruefen.T01 = true; V.speichern(); V.meldung(p.name + " ist entfernt."); location.hash = "app-personen";
    });
  };

  /* ==================== 2.8 FAMILIENBEREICH ==================== */
  function bereichVon(id) { return D.BEREICHE.filter(function (b) { return b.id === id[0]; })[0]; }
  function darf(p, id) { var r = bereichVon(id).recht; return (r && p.bestaetigt && p.bestaetigt[r]) || "kein"; }
  P["app-familie"] = function () {
    var vor = D.VORSCHLAG.filter(function (x) { return V.finde(V.S.personen, x[1]) && !V.S.zuteilung[x[0]] && offen(x[0]); }), zug = Object.keys(V.S.zuteilung), s0 = V.S.personen[0];
    return kopf("Gemeinsam vorsorgen. Füreinander da sein.", "Organisieren Sie Ihre Vorsorge auf Wunsch gemeinsam mit den Menschen, denen Sie vertrauen. Teilen Sie ausgewählte Informationen und entscheiden Sie selbst, wer Sie bei welchen Aufgaben unterstützen darf.", "Einladungen, Rollenwechsel und Zugriffe werden ausschliesslich simuliert.") +
      '<div class="reihe"><button class="btn haupt" type="button" data-act="personneu">' + ic("plus") + 'Person einbeziehen</button><a class="btn neben" href="#app-personen">Berechtigungen verwalten</a></div><section class="block"><div><h2>Meine Familie und Vertrauenspersonen</h2><p>' + zugriffText() + '</p></div><div class="zeilen">' + V.S.personen.map(function (p) { return personenzeile(p, true, '<a class="btn still s" href="#app-personen-' + p.id + '">Berechtigungen</a>'); }).join("") + "</div></section>" +
      '<section class="block"><div><h2>Gemeinsam Aufgaben organisieren</h2><p>Wählen Sie eine offene Aufgabe aus und legen Sie fest, wer Sie dabei unterstützen soll. Die Zuteilung allein gibt keine Informationen frei.</p></div>' +
      (zug.length ? "<h3>Zugeteilt</h3><div class=\"zeilen\">" + zug.map(function (id) { var p = V.finde(V.S.personen, V.S.zuteilung[id]), d = darf(p, id); return '<div class="zeile"><div><p class="t">' + esc(V.aufgabe(id).titel) + '</p><p class="klein leise">' + esc(p.name) + ", " + D.INFO[p.info].toLowerCase() + "</p>" + (d === "kein" ? '<p class="klein" style="margin-top:6px">' + esc(V.vorname(p.name)) + ' hat noch keinen Zugriff auf «' + esc(bereichVon(id).name) + '» und sieht die Aufgabe nicht. <a href="#app-personen-' + p.id + '">Berechtigung festlegen</a></p>' : '<p style="margin-top:6px">' + st("Für " + V.vorname(p.name) + " sichtbar (" + STUFE[d].toLowerCase() + ")", "ok") + "</p>") + '</div><div class="akt"><button class="btn weg s" type="button" data-act="zutweg" data-id="' + id + '">Zuteilung aufheben</button></div></div>'; }).join("") + "</div>" : "") +
      (vor.length ? "<h3>Vorschläge</h3><div class=\"zeilen\">" + vor.map(function (x) { var p = V.finde(V.S.personen, x[1]); return '<div class="zeile"><div><p class="t">' + esc(V.aufgabe(x[0]).titel) + '</p><p class="klein leise">Vorgesehene Person: ' + esc(V.vorname(p.name)) + '</p></div><div class="akt"><button class="btn neben s" type="button" data-act="zuteilen" data-id="' + x[0] + '" data-p="' + p.id + '">Unterstützung anfragen</button></div></div>'; }).join("") + "</div>" : "") +
      '<div><button class="btn still s" type="button" data-act="zuteilen">Andere Aufgabe zuteilen</button></div></section>' +
      '<section class="block"><div><h2>Perspektive wechseln</h2><p>Erleben Sie, welche Informationen eine angehörige Person in der Demo sehen würde.</p></div><div class="reihe">' + V.S.personen.map(function (p) { return '<a class="btn ' + (p === s0 ? "haupt" : "neben") + ' s" href="#app-rolle-' + p.id + '">' + ic("eye") + "Ansicht als " + esc(V.vorname(p.name)) + " öffnen</a>"; }).join("") + '</div><div class="reihe"><a href="#app-freigabe">Freigabe nach Todesfall kennenlernen</a><a href="#app-ratgeber-angehoerige">Ratgeber für Angehörige</a></div></section>';
  };
  A.zuteilen = function (b) {
    var moeglich = V.aufgaben().filter(function (a) { return a.id[0] !== "T" && offen(a.id) && !V.S.zuteilung[a.id]; });
    if (!moeglich.length || !V.S.personen.length) { V.meldung("Es gibt keine offene Aufgabe, die Sie zuteilen können."); return; }
    V.dialog("Unterstützung anfragen", '<div class="felder">' + V.wahl("zauf", "Aufgabe", moeglich.map(function (a) { return [a.id, a.titel]; }), b.dataset.id || moeglich[0].id) + V.wahl("zper", "Person", V.S.personen.map(function (p) { return [p.id, p.name]; }), b.dataset.p || V.S.personen[0].id) + '</div><p class="klein leise">Die Einladung wird simuliert. Der Status der Aufgabe und die Berechtigungen ändern sich dadurch nicht.</p>', [["Unterstützung anfragen", "haupt", function (f) {
      var p = V.finde(V.S.personen, f.elements.zper.value), id = f.elements.zauf.value; V.S.zuteilung[id] = p.id; if (p.info === "nicht") p.info = "eingeladen"; sichern(); V.meldung("Aufgabe an " + V.vorname(p.name) + " zugeteilt (Einladung simuliert).");
    }], ["Abbrechen", "still"]]);
  };
  A.zutweg = function (b) { delete V.S.zuteilung[b.dataset.id]; sichern(); V.meldung("Die Zuteilung ist aufgehoben."); };

  /* Inhalte eines Bereichs, so wie sie eine berechtigte Person sieht */
  function geteilt(recht) {
    var z = [], dok = V.S.dokumente.filter(function (d) { return D.KAT_RECHT[d.kat] === recht; }).map(function (d) { return [d.name, (d.ort || d.kopie || "Ablageort noch offen") + (d.geprueft ? ". Zuletzt überprüft am " + V.datum(d.geprueft) : "")]; });
    if (recht === "finanzen") z = V.S.finanzen.map(function (f) { var d = finDok(f); return [f.name, [f.inst, f.stelle, d ? d.ort : f.ort].filter(Boolean).join(", ")]; });
    if (recht === "digital") z = V.S.digital.map(function (g) { return [g.name, [g.anbieter, g.ort, "Wunsch: " + (g.wunsch || "noch offen")].filter(Boolean).join(", ")]; });
    if (recht === "wuensche") D.WUENSCHE.forEach(function (w) { var l = wunschZeilen(w); if (l.length) z.push([w.t + (V.S.wuensche[w.id].entwurf ? " (Entwurf)" : ""), l.map(function (x) { return x[0] + ": " + x[1]; }).join(". ")]); });
    if (recht === "finanzen") dok = dok.filter(function (d) { return !V.S.finanzen.some(function (f) { var x = finDok(f); return x && x.name === d[0]; }); });
    return z.concat(dok);
  }
  function geteiltHTML(recht) { var z = geteilt(recht); return z.length ? '<dl class="angaben">' + z.map(function (x) { return "<dt><b>" + esc(x[0]) + "</b></dt><dd>" + esc(x[1]) + "</dd>"; }).join("") + "</dl>" : "<p>In diesem Bereich sind noch keine Angaben erfasst.</p>"; }
  P.rolle = function (id) {
    var p = V.finde(V.S.personen, id); if (!p) return null;
    var r = rechte(p), inhaber = V.vorname(V.S.profil.name), vn = V.vorname(p.name), auf = Object.keys(V.S.zuteilung).filter(function (a) { return V.S.zuteilung[a] === p.id && darf(p, a) !== "kein"; });
    return '<div class="rollenband"><div class="huelle reihe zwischen"><p class="reihe">' + ic("eye") + "<span><b>Demosteuerung:</b> Sie sehen die Ansicht von " + esc(p.name) + '</span></p><a class="btn haupt s" href="#app-familie">Zurück zur Ansicht von ' + esc(inhaber) + '</a></div></div><main class="huelle pane" id="pane" tabindex="-1"><div class="stapel"><h1>Willkommen, ' + esc(vn) + ".</h1><p>Hier finden Sie die Informationen und Aufgaben, die " + esc(inhaber) + " mit Ihnen geteilt hat. Weitere Inhalte bleiben für Sie nicht zugänglich.</p>" + DEMO + "Dieser Rollenwechsel ist eine Simulation.</p></div>" +
      (r.length ? r.map(function (x) { var b = D.BEREICHE.filter(function (y) { return y.recht === x[0]; })[0]; return '<section class="block"><div class="reihe zwischen"><h2>' + esc(x[1]) + "</h2>" + st(STUFE[p.bestaetigt[x[0]]], "ok") + "</div>" + geteiltHTML(x[0]) + (b ? '<details class="auf"><summary>Bearbeitungsstand der Aufgaben</summary><ul>' + V.aufgaben(b.id).map(function (a) { return "<li>" + esc(a.titel) + ": " + D.STATUS[a.status] + "</li>"; }).join("") + "</ul></details>" : "") + "</section>"; }).join("") : '<section class="block"><div class="reihe" style="flex-wrap:nowrap"><span class="zeichen">' + ic("lock") + "</span><div><h2>Noch keine Informationen freigegeben.</h2><p>" + esc(inhaber) + " entscheidet, welche Bereiche für Sie sichtbar werden.</p></div></div></section>") +
      '<section class="block"><h2>Gemeinsame Aufgaben</h2>' + (auf.length ? '<div class="zeilen">' + auf.map(function (a) { var t = V.aufgabe(a); return '<div class="zeile"><div><p class="t">' + esc(t.titel) + '</p><p style="margin-top:5px">' + st(D.STATUS[t.status], D.STATUS_KL[t.status]) + '</p></div><div class="akt">' + (darf(p, a) === "bearbeiten" ? V.statusWahl(a) : '<span class="klein leise">Nur Leserecht</span>') + "</div></div>"; }).join("") + "</div>" : "<p>Keine gemeinsamen Aufgaben verfügbar.</p>") + '</section><section class="block"><h2>Allgemeine Hilfe für Angehörige</h2><p>Diese Inhalte sind unabhängig von Ihren Berechtigungen zugänglich.</p>' + V.themen(D.WEGLEITER[2]) + "</section></main>";
  };

  /* Getrennte Demo: Freigabe nach einem Todesfall (verändert den Zustand nicht) */
  P["app-freigabe"] = function () {
    var F = V.UI.frei = V.UI.frei || { s: 0 }, p = V.S.personen[0];
    if (!p) return zurueck("Familienbereich", "app-familie") + "<h1>Freigabe nach einem Todesfall</h1><p>Für diese Demo braucht es mindestens eine Vertrauensperson.</p>";
    var vn = V.vorname(p.name), inh = V.vorname(V.S.profil.name), vorges = D.RECHTE.filter(function (r) { return p.tod[r[0]] === "ja"; }), t;
    var knopf = function (txt, s, kl) { return '<button class="btn ' + (kl || "haupt") + ' s" type="button" data-act="frei" data-s="' + s + '">' + txt + "</button>"; };
    if (F.s === 0) t = "<h2>Ausgangslage</h2><p>" + esc(p.name) + " möchte in diesem Beispielszenario auf ausgewählte Vorsorgeinformationen zugreifen und meldet den Todesfall.</p><div class='hinweis'><p><b>Todesurkunde erforderlich:</b> Der Zugriff auf die Daten einer verstorbenen Person ist nur mit einer amtlichen Todesurkunde möglich. Ohne Todesurkunde wird kein Antrag geprüft und es bleiben alle Inhalte gesperrt.</p></div>" + (vorges.length ? "" : "<p>Im Profil von " + esc(inh) + ' sind für ' + esc(vn) + ' noch keine Freigaben nach einem Todesfall vorgesehen. <a href="#app-personen-' + p.id + '">Freigaben festlegen</a></p>') + "<div>" + knopf("Todesurkunde hochladen und Freigabe beantragen (Simulation)", 1) + "</div>";
    if (F.s === 1) t = "<h2>Antrag eingegangen</h2><p>Der Antrag von " + esc(vn) + " ist zusammen mit der Todesurkunde eingegangen. In der Demo wird kein echtes Dokument hochgeladen. Geschützte Inhalte bleiben gesperrt, bis die Todesurkunde geprüft ist.</p><div>" + knopf("Prüfung starten", 2) + "</div>";
    if (F.s === 2) t = '<h2>In Prüfung</h2><p>Geprüft werden:</p><ul class="haken"><li>' + ic("search-check") + "Amtliche Todesurkunde der verstorbenen Person</li><li>" + ic("search-check") + "Identität der antragstellenden Person</li><li>" + ic("search-check") + 'Rechtliche Berechtigung</li></ul><p>Bis zum Abschluss sind keine geschützten Inhalte sichtbar.</p><div class="reihe">' + knopf("Erfolgreiche Prüfung simulieren", 3) + knopf("Ablehnung simulieren", 4, "neben") + "</div>";
    if (F.s === 3) t = '<div class="reihe">' + st("Simulation", "arbeit") + (F.bsp || vorges.length ? st("Freigegeben", "ok") : st("Kein Zugriff", "stopp")) + "</div>" + (vorges.length && !F.bsp ? "<h2>Freigegebene Informationen</h2><p>" + esc(vn) + " sieht ausschliesslich die Bereiche, die " + esc(inh) + " dafür vorgesehen hat.</p>" + vorges.map(function (r) { return "<h3>" + esc(r[1]) + "</h3>" + geteiltHTML(r[0]); }).join("") : F.bsp ? "<h2>Beispielszenario: Meine Vorsorge</h2><p>So könnte die Ansicht aussehen, wenn " + esc(inh) + " den Bereich «Meine Vorsorge» vorgesehen hätte.</p>" + geteiltHTML("vorsorge") : "<h2>Prüfung erfolgreich, aber keine Freigabe vorgesehen</h2><p>" + esc(inh) + " hat für " + esc(vn) + ' keine Freigabe nach einem Todesfall festgelegt. Deshalb bleiben alle Inhalte gesperrt.</p><div class="reihe"><button class="btn haupt s" type="button" data-act="freibsp">Beispielszenario mit Freigabe ansehen</button><a class="btn neben s" href="#app-personen-' + p.id + '">Freigaben festlegen</a></div>') + "<div>" + knopf("Ablauf neu starten", 0, "still") + "</div>";
    if (F.s === 4) t = '<div class="reihe">' + st("Simulation", "arbeit") + st("Abgelehnt", "stopp") + "</div><h2>Antrag abgelehnt</h2><p>Die Prüfung konnte nicht erfolgreich abgeschlossen werden, zum Beispiel weil die Todesurkunde fehlt, unvollständig oder nicht gültig ist. Der Zugriff bleibt gesperrt.</p><div>" + knopf("Ablauf neu starten", 0, "still") + "</div>";
    return zurueck("Familienbereich", "app-familie") + '<div class="stapel"><h1>Freigabe nach einem Todesfall</h1><p>Getrennte Simulation. Sie verändert ' + esc(inh) + "s laufende Vorsorge nicht. Berechtigungen zu Lebzeiten werden nicht automatisch zu Freigaben nach dem Tod. Zugriff auf die Daten der verstorbenen Person gibt es nur mit einer amtlichen Todesurkunde.</p>" + DEMO + "Es findet keine echte Prüfung statt.</p></div>" +
      '<ol class="ablauf"><li class="' + (F.s > 0 ? "da" : "") + '">Antrag mit Todesurkunde eingegangen</li><li class="' + (F.s > 1 ? "da" : "") + '">In Prüfung</li><li class="' + (F.s === 3 ? (F.bsp || vorges.length ? "da" : "nein") : F.s === 4 ? "nein" : "") + '">' + (F.s === 4 ? "Abgelehnt" : F.s === 3 && !F.bsp && !vorges.length ? "Keine Freigabe vorgesehen" : "Freigegeben") + '</li></ol><section class="block" aria-live="polite">' + t + '</section><p class="klein leise">Eine Freigabe über Vermacht ersetzt weder eine gesetzliche Berechtigung noch die Verfahren von Banken, Behörden oder anderen Anbietern.</p>';
  };
  A.frei = function (b) { V.UI.frei = { s: +b.dataset.s }; V.zeige(true); };
  A.freibsp = function () { V.UI.frei.bsp = true; V.zeige(true); };

  /* ==================== 2.9 RATGEBER & HILFE ==================== */
  P["app-ratgeber"] = function () {
    return kopf("Wissen, was wichtig ist. Schritt für Schritt.", "Hier finden Sie Anleitungen und Checklisten für Ihre Vorsorge, Ihren digitalen Nachlass und die Unterstützung Ihrer Angehörigen. Wählen Sie ein Thema oder arbeiten Sie direkt an einer offenen Aufgabe weiter.", "Eine Anleitung ist vollständig ausgearbeitet. Weitere Inhalte sind als Vorschau gekennzeichnet.") +
      '<section class="block"><div><h2>Passend zu Ihrer Nachlassplanung</h2><p>Für Sie ausgewählt, ' + esc(V.vorname(V.S.profil.name)) + '.</p></div><div class="zeilen">' + [["Patientenverfügung erstellen", "V01", "app-ratgeber-patientenverfuegung", "Anleitung lesen", "haupt"], ["Onlinekonten organisieren", "D01", "app-ratgeber-digital", "Inhaltsvorschau öffnen", "neben"], ["Testament vorbereiten", "V04", "app-dokumente-dok03", "Zur Aufgabe", "neben"]].map(function (x) { var a = V.aufgabe(x[1]); return '<div class="zeile"><div><p class="t">' + x[0] + '</p><p class="klein leise">Ihre Aufgabe: ' + esc(D.PRIO_TITEL[x[1]] && x[1] === "V04" ? D.PRIO_TITEL.V04 : a.titel) + " (" + D.STATUS[a.status].toLowerCase().replace("bearbeitung", "Bearbeitung") + ')</p></div><div class="akt"><a class="btn ' + x[4] + ' s" href="#' + x[2] + '">' + x[3] + "</a></div></div>"; }).join("") + '</div><a class="btn still s" style="justify-self:start" href="#app-aufgaben">Meine Aufgaben ansehen</a></section>' +
      '<section class="stapel voll"><h2>Unsere Themenbereiche</h2><div class="drei">' + D.WEGLEITER.map(function (w) { return '<a class="karte" href="#app-ratgeber-' + w.id + '">' + V.cover(w) + "<h3>" + esc(w.t) + "</h3><p>" + esc(w.app) + '</p><span class="link unten">Themen ansehen</span></a>'; }).join("") + '</div></section><div class="hinweis"><p>Alle drei Wegleiter inklusive Checklisten sind auch als Gesamtpaket für CHF 15 vorgesehen. Ob das Paket in der Plattform enthalten ist, ist noch offen.</p><div class="reihe"><a class="btn neben s" href="#app-druck-checkliste">Druckbare Checkliste ansehen</a><a class="btn still s" href="#ratgeber-paket">Wegleiterpaket ansehen</a></div></div>';
  };
  P.ratgeberThema = function (id) {
    var w = V.finde(D.WEGLEITER, id);
    if (w) return zurueck("Ratgeber & Hilfe", "app-ratgeber") + '<div class="filter" role="group" aria-label="Themenbereich">' + D.WEGLEITER.map(function (x) { return '<a class="btn s ' + (x === w ? "haupt" : "still") + '" href="#app-ratgeber-' + x.id + '"' + (x === w ? ' aria-current="true"' : "") + ">" + esc(x.t) + "</a>"; }).join("") + '</div><div class="stapel"><h1>' + esc(w.t) + "</h1><p>" + esc(w.kurz) + '</p></div><section class="block">' + V.themen(w, true) + "</section>";
    if (id !== "patientenverfuegung") return null;
    var d = dokNach("Patientenverfügung"), z = d ? "app-vorsorge-" + d.id : "app-vorsorge";
    return zurueck("Ratgeber & Hilfe", "app-ratgeber") + '<div class="stapel"><h1>Patientenverfügung erstellen</h1><p>' + esc(D.ANLEITUNG.intro) + '</p></div><section class="block" style="background:var(--salbei-soft)"><h2>Ihre Ausgangslage</h2>' + (d ? "<p>Vorhanden, zuletzt überprüft: <b>" + V.datum(d.geprueft) + "</b>. Original: <b>" + esc(d.ort || "Ablageort offen") + "</b>. Aufgabe: " + D.STATUS[V.S.status.V01] + ".</p><p>Da Ihr Dokument bereits besteht, konzentrieren Sie sich auf die Überprüfung und Aktualisierung.</p>" : "<p>Es ist noch keine Patientenverfügung erfasst.</p>") + '<div class="reihe"><a class="btn haupt s" href="#' + z + '">Zur Patientenverfügung</a>' + (d ? '<a class="btn neben s" href="#app-dokumente-' + d.id + '">Ablageort ansehen</a>' : "") + "</div></section>" + V.anleitung("Checkliste zur Anleitung") +
      '<div class="reihe">' + (d && V.S.status.V01 !== "erledigt" ? '<button class="btn haupt" type="button" data-act="pvfertig" data-id="' + d.id + '">Überprüfung abschliessen</button>' : "") + '<a class="btn neben" href="#' + z + '">Zurück zur Aufgabe</a><a class="btn still" href="#app-einstellungen-erinnerungen">Erinnerung anpassen</a><a class="btn still" href="#app-druck-checkliste">Druckansicht</a></div><p class="klein leise">Das Lesen der Anleitung und das Abhaken der sechs Schritte verändern Ihren Gesamtfortschritt nicht.</p>';
  };

  /* ==================== 2.10 EINSTELLUNGEN ==================== */
  P["app-einstellungen"] = function () {
    var p = V.S.profil, l = V.S.erinnerungen.slice().sort(function (a, b) { return a.datum < b.datum ? -1 : 1; }), ex = V.UI.export || {};
    return kopf("Ihre Einstellungen. Ihre Kontrolle.", "Passen Sie Vermacht an Ihre Bedürfnisse an. Verwalten Sie Ihre Angaben, planen Sie Erinnerungen und entscheiden Sie, welche Informationen Sie exportieren möchten.", "Keine echten Zugangsdaten, Zahlungsinformationen oder persönlichen Dokumente eingeben.") +
      '<section class="block"><h2>Mein Profil</h2><dl class="angaben"><dt>Name</dt><dd>' + esc(p.name) + "</dd><dt>Alter</dt><dd>" + esc(p.alter) + "</dd><dt>E-Mail-Adresse</dt><dd>" + esc(p.mail) + "</dd><dt>Sprache</dt><dd>" + esc(p.sprache) + '</dd></dl><div><button class="btn neben s" type="button" data-act="profil">Beispielangaben bearbeiten</button></div></section>' +
      '<section class="block"><div><h2>Sicherheit und Datenschutz</h2><p>Behalten Sie den Überblick über Ihre Zugriffsrechte und den vorgesehenen Schutz Ihrer Daten. Die Sicherheitsfunktionen werden in dieser Demo veranschaulicht.</p></div><dl class="angaben"><dt>Anmeldeschutz</dt><dd>Mehrfaktoranmeldung und Passwortänderung sind für die spätere Plattform vorgesehen. ' + st("In der Demo nicht verfügbar", "offen") + "</dd><dt>Zugriffsrechte</dt><dd>" + esc(zugriffText()) + '</dd><dt>Datenschutz</dt><dd>Informationen zum geplanten Umgang mit persönlichen Daten finden Sie im Sicherheitskonzept.</dd></dl><div class="reihe"><a class="btn neben s" href="#app-personen">Zugriffsrechte verwalten</a><a class="btn still s" href="#sicherheit">Sicherheitskonzept ansehen</a></div></section>' +
      '<section class="block" id="app-einstellungen-erinnerungen"><div><h2>Meine Erinnerungen</h2><p>Legen Sie fest, wann Sie Ihre Angaben erneut überprüfen möchten. So behalten Sie Ihre Vorsorge auch langfristig im Blick.</p></div><div class="zeilen">' + (l.map(function (r) { return '<div class="zeile"><div><p class="t">' + V.datum(r.datum) + "</p><p>" + esc(r.titel) + (r.wdh !== "Keine" ? ' <span class="leise">(' + esc(r.wdh) + ")</span>" : "") + '</p><p style="margin-top:5px">' + st(r.aktiv ? "Aktiv" : "Inaktiv", r.aktiv ? "ok" : "offen") + '</p></div><div class="akt"><button class="btn neben s" type="button" data-act="erin" data-id="' + r.id + '">Bearbeiten</button></div></div>'; }).join("") || "<p>Keine Erinnerungen vorhanden.</p>") + '</div><div><button class="btn neben s" type="button" data-act="erin">' + ic("plus") + 'Erinnerung hinzufügen</button></div><h3>Benachrichtigungen</h3><div class="pruef"><label><input type="checkbox" id="hinweise"' + (V.S.hinweise ? " checked" : "") + "><span>Nächste Erinnerung in der Übersicht anzeigen</span></label></div><p class=\"reihe klein\">E-Mail und Push-Nachrichten " + st("Geplant", "offen") + "</p></section>" +
      '<section class="block"><div><h2>Meine Informationen exportieren</h2><p>Ihre Übersicht soll auch ausserhalb von Vermacht nutzbar bleiben. Wählen Sie die Informationen aus, die Sie zusammenstellen und ausdrucken möchten.</p></div><form id="exform" class="stapel voll"><h3>Persönliche Übersicht</h3><div class="pruef">' + [["vorsorge", "Meine Vorsorge"], ["finanzen", "Finanzen & Versicherungen"], ["digital", "Digitaler Nachlass"], ["sonstiges", "Sonstige Dokumente"], ["personen", "Vertrauenspersonen"], ["aufgaben", "Aufgabenstatus"]].map(function (x) { return '<label><input type="checkbox" data-ex="' + x[0] + '"' + (ex[x[0]] ? " checked" : "") + "><span>" + esc(x[1]) + "</span></label>"; }).join("") + '</div><h3>Meine Abschiedswünsche</h3><div class="pruef"><label><input type="checkbox" data-ex="wuensche"' + (ex.wuensche ? " checked" : "") + '><span>Bestattungswünsche, Trauerfeier, Musik, Porträtfoto, Lebenslauf und zu informierende Personen</span></label></div></form><div><button class="btn haupt s" type="button" data-act="vorschau">Vorschau öffnen</button></div></section>' +
      '<section class="block"><h2>Mein Angebot und Konto</h2><p><b>Persönliche Plattform (Demo).</b> Einzelabonnement für CHF 39 pro Jahr oder Familienabonnement für CHF 59 pro Jahr. Alternativ lebenslange Nutzung gegen eine Einmalzahlung von CHF 199 bis CHF 599, je nach Alter. Es besteht keine aktive Mitgliedschaft oder Rechnung.</p><div class="reihe"><a class="btn neben s" href="#preise">Angebote vergleichen</a><button class="btn still s" type="button" data-act="aufloesen">Informationen zur Kontoauflösung</button></div></section>' +
      '<section class="block"><h2>Demo und Abmelden</h2><p>Sie möchten neu beginnen? Setzen Sie die Demo zurück oder kehren Sie zur öffentlichen Webseite zurück.</p><div class="reihe"><button class="btn haupt s" type="button" data-act="reset">' + ic("rotate-ccw") + 'Demo zurücksetzen</button><button class="btn still s" type="button" data-act="abmelden">Abmelden</button></div><p class="klein leise">Beides verwirft Ihre Änderungen in dieser Demo.</p></section>';
  };
  A.profil = function () { var p = V.S.profil; V.dialog("Beispielangaben bearbeiten", '<div class="felder">' + V.wahl("prname", "Name", D.PROFIL.name, p.name) + V.wahl("pralter", "Alter", D.PROFIL.alter, p.alter) + V.wahl("prsprache", "Sprache", D.PROFIL.sprache, p.sprache) + '</div><p class="klein leise">Weitere Sprachen sind in der Demo nicht verfügbar.</p>', [["Speichern", "haupt", function (f) { p.name = f.elements.prname.value; p.alter = f.elements.pralter.value; sichern(); V.meldung("Ihr Profil ist gespeichert."); }], ["Abbrechen", "still"]]); };
  A.erin = function (b) {
    var r = b.dataset.id && V.finde(V.S.erinnerungen, b.dataset.id), neu = !r;
    V.dialog(neu ? "Erinnerung hinzufügen" : r.titel, '<div class="felder">' + (neu ? V.wahl("eauf", "Aufgabe", V.aufgaben().map(function (a) { return [a.id, a.titel]; }), "V02", null, true) : "") + '<div class="feld"><label for="edatum">Datum</label><input type="date" id="edatum" name="edatum" min="' + D.HEUTE + '" max="2030-12-31" value="' + (neu ? "2027-01-22" : r.datum) + '"></div>' + V.wahl("ewdh", "Wiederholung", ["Keine", "Jährlich", "Alle zwei Jahre"], neu ? "Keine" : r.wdh) + (neu ? "" : V.wahl("eaktiv", "Status", [["1", "Aktiv"], ["0", "Inaktiv"]], r.aktiv ? "1" : "0")) + "</div>", [["Speichern", "haupt", function (f) {
      var e = f.elements, d = e.edatum.value; if (!d || d < D.HEUTE || d > "2030-12-31") return V.dialogFehler("Bitte wählen Sie ein Datum zwischen dem 18.12.2026 und dem 31.12.2030.");
      if (neu) { var a = V.aufgabe(e.eauf.value); V.S.erinnerungen.push({ id: V.neueId("r"), datum: d, titel: a.titel, aktiv: true, wdh: e.ewdh.value, ziel: a.ziel }); } else { r.datum = d; r.wdh = e.ewdh.value; r.aktiv = e.eaktiv.value === "1"; }
      sichern(); V.meldung("Erinnerung am " + V.datum(d) + " gespeichert.");
    }]].concat(neu ? [] : [["Löschen", "weg", function () { V.S.erinnerungen = V.S.erinnerungen.filter(function (x) { return x.id !== r.id; }); sichern(); V.meldung("Die Erinnerung ist gelöscht."); }]], [["Abbrechen", "still"]]));
  };
  A.vorschau = function () { if (!Object.keys(V.UI.export || {}).some(function (k) { return V.UI.export[k]; })) { V.meldung("Bitte wählen Sie zuerst mindestens eine Kategorie aus."); return; } location.hash = "app-druck-uebersicht"; };
  A.aufloesen = function () { V.dialog("Informationen zur Kontoauflösung", "<p>Für die spätere Plattform ist folgender Ablauf vorgesehen:</p><ol><li>Sie exportieren Ihre Informationen.</li><li>Sie bestätigen die Auflösung Ihres Kontos.</li><li>Ihre Daten werden nach einem noch festzulegenden Verfahren gelöscht.</li></ol><p>In der Demo wird kein Konto aufgelöst und keine Löschung beantragt.</p>", [["Schliessen", "still"]]); };
  A.reset = function () { V.dialog("Alle Änderungen dieser Demo verwerfen?", "<p>Profil, Aufgaben, Dokumente, Wünsche, Rollen, Berechtigungen und Termine werden auf den Ausgangszustand zurückgesetzt.</p>", [["Demo zurücksetzen", "haupt", function () { V.zuruecksetzen(); V.meldung("Die Demo ist zurückgesetzt."); if (location.hash === "#app") V.zeige(); else location.hash = "app"; }], ["Abbrechen", "still"]]); };
  A.abmelden = function () { V.zuruecksetzen(); location.hash = "start"; V.meldung("Sie sind abgemeldet. Die Demoänderungen sind verworfen."); };

  /* ---------- Druckansichten ---------- */
  function druckseite(zur, z, html) { return zurueck(zur, z) + '<div class="nichtdruck"><button class="btn haupt s" type="button" data-act="drucken">' + ic("printer") + "Drucken / PDF speichern</button></div>" + html; }
  function abschied() {
    var f = (V.S.wuensche.W02 || { f: {} }).f;
    return D.WUENSCHE.map(function (w) { var z = wunschZeilen(w); return "<section><h2>" + esc(w.t) + (V.S.wuensche[w.id] && V.S.wuensche[w.id].entwurf ? " (Entwurf)" : "") + "</h2>" + (z.length ? '<dl class="angaben">' + z.map(function (x) { return "<dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd>"; }).join("") + "</dl>" : '<p class="leise" style="padding-top:12px">Noch keine Angaben erfasst</p>') +
      (w.id === "W02" && f.foto ? '<figure style="margin:16px 0"><svg class="beispielbild" viewBox="0 0 120 150" role="img" aria-label="Gezeichnetes Beispielporträt"><use href="#portrait"/></svg><figcaption class="klein leise">Beispielbild</figcaption></figure>' : "") + (w.id === "W02" && f.lebenslauf === "Fiktiver Beispieltext" ? "<h3>Lebenslauf</h3><p>" + esc(D.LEBENSLAUF) + "</p>" : "") + "</section>"; }).join("");
  }
  var FUSS = '<p class="klein leise">Vermacht, Prototyp mit fiktiven Daten. Die Angaben ersetzen keine rechtsgültigen Verfügungen und enthalten keine Zugangsdaten.</p>';
  P["app-druck-checkliste"] = function () { return druckseite("Patientenverfügung erstellen", "app-ratgeber-patientenverfuegung", V.checklisteDruck()); };
  P["app-druck-abschied"] = function () { return druckseite("Persönliche Wünsche", "app-wuensche", '<article class="druck"><div><h1 style="font-size:1.8rem">Meine Abschiedswünsche</h1><p>' + esc(V.S.profil.name) + ", Stand " + V.datum(D.HEUTE) + " (Demo)</p></div>" + abschied() + FUSS + "</article>"); };
  P["app-druck-uebersicht"] = function () {
    var x = V.UI.export || {}, t = "";
    [["vorsorge", "Meine Vorsorge"], ["finanzen", "Finanzen & Versicherungen"], ["digital", "Digitaler Nachlass"], ["sonstiges", "Sonstige Dokumente"]].forEach(function (r) { if (x[r[0]]) t += "<section><h2>" + esc(r[1]) + "</h2>" + geteiltHTML(r[0]) + "</section>"; });
    if (x.personen) t += '<section><h2>Vertrauenspersonen</h2><dl class="angaben">' + V.S.personen.map(function (p) { return "<dt><b>" + esc(p.name) + "</b></dt><dd>" + esc(V.zust(p)) + ". " + esc(lebenText(p)[0]) + "</dd>"; }).join("") + "</dl></section>";
    if (x.aufgaben) t += "<section><h2>Aufgabenstatus</h2>" + D.BEREICHE.map(function (b) { return "<h3 style=\"margin-top:14px\">" + esc(b.name) + "</h3><ul>" + V.aufgaben(b.id).map(function (a) { return "<li>" + esc(a.titel) + ": " + D.STATUS[a.status] + "</li>"; }).join("") + "</ul>"; }).join("") + "</section>";
    if (x.wuensche) t += abschied();
    return druckseite("Einstellungen", "app-einstellungen", '<article class="druck"><div><h1 style="font-size:1.8rem">Meine Übersicht</h1><p>' + esc(V.S.profil.name) + ", Stand " + V.datum(D.HEUTE) + " (Demo)</p></div>" + (t || "<p>Es ist noch keine Kategorie ausgewählt.</p>") + FUSS + "</article>");
  };

  /* ---------- Rahmen mit Seitennavigation ---------- */
  var NAV = [["app", "Übersicht", "layout-dashboard"], ["app-vorsorge", "Meine Vorsorge", "clipboard-check"], ["app-dokumente", "Dokumente & Ablageorte", "folder-open"], ["app-finanzen", "Finanzen & Versicherungen", "wallet"], ["app-digital", "Digitaler Nachlass", "monitor"], ["app-wuensche", "Persönliche Wünsche", "heart"], ["app-personen", "Vertrauenspersonen", "users"], ["app-familie", "Familienbereich", "hand-heart"], ["app-ratgeber", "Ratgeber & Hilfe", "book-open"], ["app-einstellungen", "Einstellungen", "settings"]];
  var ELTERN = { "app-aufgaben": "app", "app-freigabe": "app-familie", "app-druck-checkliste": "app-ratgeber", "app-druck-abschied": "app-wuensche", "app-druck-uebersicht": "app-einstellungen" };
  V.rahmen = function (route, html) {
    var akt = ELTERN[route] || (NAV.filter(function (n) { return n[0] !== "app" && route.indexOf(n[0]) === 0; })[0] || NAV[0])[0], titel = NAV.filter(function (n) { return n[0] === akt; })[0][1];
    return { titel: titel, html: '<div class="plattform"><nav class="seite" id="appnav" aria-label="Persönlicher Bereich"><div class="reihe zwischen" style="flex-wrap:nowrap;align-items:flex-start"><a class="marke" href="#app"><svg aria-hidden="true"><use href="#logo"/></svg>Vermacht</a><button class="zu" type="button" data-act="appmenue" style="width:auto" aria-label="Menü schliessen">' + ic("x") + "</button></div>" +
      NAV.map(function (n) { return '<a href="#' + n[0] + '"' + (n[0] === akt ? ' aria-current="page"' : "") + ">" + ic(n[2]) + esc(n[1]) + "</a>"; }).join("") + '<hr><a href="#feedback">' + ic("message-circle") + 'Feedback geben</a><button type="button" data-act="abmelden">' + ic("log-out") + 'Abmelden</button></nav><div class="inhalt"><div class="leiste"><button class="btn still s menue" type="button" data-act="appmenue" aria-controls="appnav">' + ic("menu") + "Menü</button><b>" + esc(titel) + '</b><span class="demo">Demo</span><a class="profil" href="#app-einstellungen"><b>' + esc(V.S.profil.name) + '</b><span class="initialen k">' + V.initialen(V.S.profil.name) + '</span><span class="sr">Zu den Einstellungen</span></a></div><main class="pane" id="pane" tabindex="-1">' + folgeHTML() + html + "</main></div></div>" };
  };
  A.appmenue = function () { V.$("#appnav").classList.toggle("auf"); };
})();
