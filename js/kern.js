/* Vermacht – gemeinsamer Kern: Demozustand, Helfer, Dialog */
(function () {
  "use strict";
  var D = window.D, V = window.V = { UI: {}, seiten: {}, akt: {} };
  var KEY = "vermacht-demo-v2";

  /* ---------- Zustand (nur lokal im Browser) ---------- */
  V.laden = function () {
    try { var r = JSON.parse(localStorage.getItem(KEY)); if (r && r.version === 2) { V.S = r; return; } } catch (e) { /* kein Speicher verfügbar */ }
    V.S = D.start();
  };
  V.speichern = function () { try { localStorage.setItem(KEY, JSON.stringify(V.S)); } catch (e) { /* läuft ohne Speicher weiter */ } };
  V.zuruecksetzen = function () { V.S = D.start(); V.UI = {}; try { localStorage.removeItem(KEY); } catch (e) { /* egal */ } };
  V.laden();

  /* ---------- Helfer ---------- */
  V.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  V.ic = function (n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (window.ICONS[n] || "") + "</svg>"; };
  V.symbole = function (root) { root.querySelectorAll("i[data-i]").forEach(function (i) { i.outerHTML = V.ic(i.dataset.i); }); };
  V.$ = function (s, r) { return (r || document).querySelector(s); };
  V.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  V.datum = function (iso) { return iso ? iso.split("-").reverse().join(".") : "Nicht erfasst"; };
  V.finde = function (liste, id) { return liste.filter(function (x) { return x.id === id; })[0]; };
  V.vorname = function (n) { return String(n).split(" ")[0]; };
  V.initialen = function (n) { return n.split(" ").map(function (x) { return x[0]; }).join("").slice(0, 2); };
  V.zust = function (p) { return [p.rolle].concat(p.aufgaben.map(function (a) { return a.replace(/^(Gemeinsame|Organisatorische|Finanzielle)/, function (x) { return x.toLowerCase(); }); })).join(", "); };
  V.neueId = function (p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1e3); };

  var mt;
  V.meldung = function (t) { var m = V.$("#meldung"); m.textContent = t; m.hidden = false; clearTimeout(mt); mt = setTimeout(function () { m.hidden = true; }, 4200); };

  V.drucken = function () {
    var eingebettet = true; try { eingebettet = window.self !== window.top; } catch (e) { /* eingebettet */ }
    if (eingebettet) { V.meldung("In dieser eingebetteten Vorschau ist Drucken gesperrt. Auf der Webseite selbst funktioniert es."); return; }
    window.print();
  };

  /* ---------- Aufgaben und Fortschritt ---------- */
  V.aufgabe = function (id) { var a = D.AUFGABEN.filter(function (x) { return x[0] === id; })[0]; return { id: a[0], titel: a[1], ziel: a[3], aktion: a[4], status: V.S.status[id] }; };
  V.aufgaben = function (bereich) { return D.AUFGABEN.filter(function (a) { return !bereich || a[0][0] === bereich; }).map(function (a) { return V.aufgabe(a[0]); }); };
  V.fortschritt = function (bereich) {
    var rel = V.aufgaben(bereich).filter(function (a) { return a.status !== "egal"; });
    var n = function (s) { return rel.filter(function (a) { return a.status === s; }).length; };
    return { rel: rel.length, ok: n("erledigt"), arbeit: n("arbeit"), offen: n("offen"), pct: rel.length ? Math.round(n("erledigt") / rel.length * 100) : null };
  };
  V.prozent = function (f) { return f.pct === null ? "Keine relevanten Aufgaben" : f.pct + " %"; };
  V.setzeStatus = function (id, st) {
    V.S.status[id] = st; delete V.S.pruefen[id];
    if (V.UI.folge && V.UI.folge.id === id) V.UI.folge = null;
    V.speichern(); V.zeige(true);
    V.meldung("«" + V.aufgabe(id).titel + "»: " + D.STATUS[st] + ". Gesamtfortschritt " + V.prozent(V.fortschritt()) + ".");
  };
  V.st = function (text, kl) { return '<span class="st ' + kl + '">' + V.esc(text) + "</span>"; };
  V.statusWahl = function (id) {
    var a = V.aufgabe(id);
    return '<select id="st-' + id + '" data-status="' + id + '" aria-label="Status: ' + V.esc(a.titel) + '">' + Object.keys(D.STATUS).map(function (k) { return '<option value="' + k + '"' + (k === a.status ? " selected" : "") + ">" + D.STATUS[k] + "</option>"; }).join("") + "</select>";
  };
  V.balken = function (pct) { return '<span class="balken"><span style="width:' + (pct || 0) + '%"></span></span>'; };

  /* ---------- Formularfelder ---------- */
  V.wahl = function (id, label, werte, wert, leer, breit) {
    var o = werte.map(function (w) { return Array.isArray(w) ? w : [w, w || "Keine Angabe"]; });
    if (leer) o.unshift(["", leer]);
    if (wert && !o.some(function (x) { return x[0] === wert; })) o.push([wert, wert]);
    return '<div class="feld' + (breit ? " breit" : "") + '" data-feld="' + id + '"><label for="' + id + '">' + V.esc(label) + '</label><select id="' + id + '" name="' + id + '">' + o.map(function (x) { return '<option value="' + V.esc(x[0]) + '"' + (x[0] === (wert || "") ? " selected" : "") + ">" + V.esc(x[1]) + "</option>"; }).join("") + "</select></div>";
  };
  V.mehrfach = function (name, label, werte, gewaehlt) {
    return '<div class="feld breit" role="group" aria-label="' + V.esc(label) + '"><span class="label">' + V.esc(label) + '</span><div class="wahl">' + werte.map(function (w) { return '<label><input type="checkbox" name="' + name + '" value="' + V.esc(w) + '"' + ((gewaehlt || []).indexOf(w) > -1 ? " checked" : "") + "><span>" + V.esc(w) + "</span></label>"; }).join("") + "</div></div>";
  };
  V.gewaehlt = function (form, name) { return V.$$('input[name="' + name + '"]:checked', form).map(function (x) { return x.value; }); };

  /* ---------- Dialog: knoepfe = [Text, Klasse, Funktion(form)]; «false» lässt ihn offen ---------- */
  V.dialog = function (titel, html, knoepfe, nach) {
    var d = V.$("#dialog"), f = V.$("#dform");
    f.innerHTML = '<div class="dk"><h2 id="dtitel">' + V.esc(titel) + '</h2><button type="button" data-zu aria-label="Schliessen">' + V.ic("x") + '</button></div><div class="di">' + html + '<p class="fehler" id="dfehler" role="alert" hidden></p></div><div class="df">' +
      knoepfe.map(function (k, i) { return '<button type="button" class="btn s ' + k[1] + '" data-k="' + i + '">' + V.esc(k[0]) + "</button>"; }).join("") + "</div>";
    f.onclick = function (e) {
      if (e.target.closest("[data-zu]")) return d.close();
      var b = e.target.closest("[data-k]"); if (!b) return;
      var k = knoepfe[+b.dataset.k];
      if (!k[2]) return d.close();
      if (k[2](f) !== false) d.close();
    };
    f.onsubmit = function (e) { e.preventDefault(); };
    f.onchange = nach ? function (e) { nach(f, e.target); } : null;
    if (nach) nach(f, null);
    if (!d.open) d.showModal();
  };
  V.dialogFehler = function (t) { var p = V.$("#dfehler"); p.textContent = t; p.hidden = false; p.scrollIntoView({ block: "nearest" }); return false; };
})();
