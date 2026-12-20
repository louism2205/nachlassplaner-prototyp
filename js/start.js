/* Vermacht – Navigation und Ereignisse. Jede Ansicht hat eine eigene Adresse (#name). */
(function () {
  "use strict";
  var V = window.V, $ = V.$, letzte = null, gezeigt = null;

  function plattform(r) {
    var P = V.seiten, m, html;
    if (P[r]) html = P[r]();
    else if ((m = r.match(/^app-(vorsorge|dokumente)-(.+)$/))) html = P.dokDetail(m[2], m[1]);
    else if ((m = r.match(/^app-personen-(.+)$/))) html = P.person(m[1]);
    else if ((m = r.match(/^app-ratgeber-(.+)$/))) html = P.ratgeberThema(m[1]);
    else if ((m = r.match(/^app-rolle-(.+)$/))) { html = P.rolle(m[1]); if (html) return { titel: "Ansicht für Angehörige", html: html }; }
    else if (r === "app-einstellungen-erinnerungen") html = P["app-einstellungen"]();
    return V.rahmen(r, html || '<h1>Dieser Eintrag ist nicht mehr vorhanden.</h1><p><a href="#app">Zur Übersicht</a></p>');
  }

  /* bleiben = true: gleiche Ansicht nach einer Änderung neu zeichnen, Position und Fokus behalten */
  V.zeige = function (bleiben) {
    var r = location.hash.slice(1) || "start", app = /^app(-|$)/.test(r), fokus = document.activeElement && document.activeElement.id, y = window.scrollY, titel, ziel;
    $("#web").hidden = app; $("#app").hidden = !app;
    if (app) {
      var a = plattform(r); $("#app").innerHTML = a.html; titel = a.titel;
      ziel = r === "app-einstellungen-erinnerungen" ? document.getElementById(r) : null;
    } else {
      var v = null, el = document.getElementById(r);
      V.$$("[data-view]").forEach(function (x) { if (x.dataset.view === r) v = x; });
      if (!v && el && el.closest("[data-view]")) { v = el.closest("[data-view]"); ziel = el; }
      if (!v && /^ratgeber-/.test(r)) { var h = V.ratgeberDetail(r.slice(9)); if (h) { v = $('[data-view="ratgeber-detail"]'); v.innerHTML = h; } }
      if (!v) v = $('[data-view="start"]');
      V.$$("[data-view]").forEach(function (x) { x.hidden = x !== v; });
      var name = v.dataset.view.replace("ratgeber-detail", "ratgeber");
      if (name === "feedback" && !bleiben) V.fragebogen();
      V.$$("#webnav a").forEach(function (x) { if (x.getAttribute("href") === "#" + name) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); });
      $("#webnav").classList.remove("auf"); $(".kopf .menue").setAttribute("aria-expanded", "false");
      var t = $("h1", v); titel = t && name !== "start" ? t.textContent.replace(/\.$/, "") : "";
    }
    document.title = titel ? titel + " | Vermacht Prototyp" : "Vermacht Prototyp";
    if (bleiben) { window.scrollTo({ top: y, behavior: "instant" }); var f = fokus && document.getElementById(fokus); if (f) f.focus({ preventScroll: true }); if (V.UI.folge && V.UI.folge !== gezeigt && app) window.scrollTo({ top: 0, behavior: "instant" }); gezeigt = V.UI.folge; return; }
    if (ziel) ziel.scrollIntoView({ behavior: "instant", block: "start" }); else window.scrollTo({ top: 0, behavior: "instant" });
    if (letzte !== null && letzte !== r) { var p = app ? $("#pane") : $("#inhalt"); p.style.outline = "none"; p.focus({ preventScroll: true }); }
    letzte = r;
  };

  window.addEventListener("hashchange", function () { V.UI.folge = null; var d = $("#dialog"); if (d.open) d.close(); V.zeige(); });
  document.addEventListener("click", function (e) {
    var s = e.target.closest("[data-sprung]"); if (s) { e.preventDefault(); $("#inhalt").focus(); return; }
    var b = e.target.closest("[data-act]"); if (b && V.akt[b.dataset.act]) { V.akt[b.dataset.act](b); return; }
    var l = e.target.closest('a[href^="#"]'); if (l && l.getAttribute("href") === location.hash) { e.preventDefault(); V.zeige(); }
  });
  document.addEventListener("input", function (e) { if (e.target.id === "dokq") V.dokFilter(e.target); });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.dataset.status) V.setzeStatus(t.dataset.status, t.value);
    else if (t.dataset.person) V.setzeInfo(t.dataset.person, t.value);
    else if (t.dataset.anl) { V.S.anleitung[+t.dataset.anl] = t.checked ? 1 : 0; V.speichern(); }
    else if (t.dataset.ex) { (V.UI.export = V.UI.export || {})[t.dataset.ex] = t.checked; }
    else if (t.id === "hinweise") { V.S.hinweise = t.checked; V.speichern(); V.meldung(t.checked ? "Erinnerungen werden in der Übersicht angezeigt." : "Erinnerungen werden in der Übersicht ausgeblendet."); }
    else if (t.id === "dokkat" || t.id === "dokart") V.dokFilter(t);
    else if (t.closest("#rform")) $("#rhinweis").hidden = false;
  });
  document.addEventListener("toggle", function (e) { var i = e.target.dataset && e.target.dataset.auf; if (i) (V.UI.auf = V.UI.auf || {})[i] = e.target.open; }, true);
  document.addEventListener("submit", function (e) { if (e.target.id === "rform" || e.target.id === "exform") e.preventDefault(); });
  V.zeige();
})();
