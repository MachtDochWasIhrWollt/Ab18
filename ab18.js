/* Ecke ab 18 – wird in jeder Seite ganz oben im Kopf geladen.
   1) Eigenes Fach für die Spielstände: Beide Ecken liegen auf einem Gerät im selben Speicher. Damit sich Kind und Erwachsener nicht
      gegenseitig überschreiben, legt diese Ecke alles unter „ab18:…“ ab. Die Spiele selbst merken davon nichts. Beim allerersten Mal
      werden die Stände der normalen Ecke mitgenommen; danach holt man sie sich auf Wunsch (Startseite, mitnehmen.js).
   2) Der Hinweis „ab 18“ bei jedem Start (Wunsch 24.12.2026), kein Passwort. Er steht auf der Startseite; wer ein Spiel direkt öffnet,
      kommt erst hierher und danach gleich weiter zum Spiel. Innerhalb der Ecke wird nicht noch einmal gefragt. */
(function () {
  'use strict';
  var P = Storage.prototype, hol = P.getItem, setz = P.setItem, weg = P.removeItem, LS = null, VOR = 'ab18:';
  try { LS = window.localStorage; } catch (e) { /* gesperrt: dann eben ohne */ }
  function platz(s, k) { k = String(k); return s === LS && k.indexOf('spiele-ecke-') === 0 && k !== 'spiele-ecke-sprache' ? VOR + k : k; }
  P.getItem = function (k) { return hol.call(this, platz(this, k)); };
  P.setItem = function (k, v) { return setz.call(this, platz(this, k), v); };
  P.removeItem = function (k) { return weg.call(this, platz(this, k)); };
  window.__roh = { hol: function (k) { return LS ? hol.call(LS, k) : null; } };

  var OK = 'ab18-gesehen', wurzel = document.documentElement, seite = location.pathname.split('/').pop() || '';
  var START = !seite || /^index(\.(en|es))?\.html?$/.test(seite);
  function ordner(a) { return String(a || '').split(/[?#]/)[0].replace(/[^/]*$/, ''); }
  function art() { try { return performance.getEntriesByType('navigation')[0].type; } catch (e) { return ''; } }
  function gesehen() {
    if (window.__ab18ok) return true;
    try { return sessionStorage.getItem(OK) === '1' && (ordner(document.referrer) === ordner(location.href) || /reload|back_forward/.test(art())); } catch (e) { return false; }
  }
  /* Das allererste Mal hier: alle Spielstände, Lieblinge und die Reihenfolge aus der normalen Ecke mitnehmen */
  function einzug() {
    try {
      if (!LS || hol.call(LS, 'ab18-da')) return;
      var alle = [], ref = {}, i, k;
      for (i = 0; i < LS.length; i++) { k = LS.key(i) || ''; if (k.indexOf('spiele-ecke-') === 0 && !/-(sprache|start|farbe|vorrat|installhinweis|apfel|gespielt|geholt|nichtfragen)$/.test(k)) alle.push(k); }
      alle.forEach(function (k) {
        try { if (hol.call(LS, VOR + k) == null) setz.call(LS, VOR + k, hol.call(LS, k)); var g = k.slice(12).split(/[-_]/)[0]; ref[g === 'meile' ? 'imbiss' : g] = Date.now(); } catch (e) { /* kein Platz: dieses Spiel lässt sich später holen */ }
      });
      var start = hol.call(LS, 'spiele-ecke-start'); if (start) setz.call(LS, 'ab18-start', start);   /* was hinter dem Hinweis schon angelegt wurde, ist nur die leere Vorgabe */
      setz.call(LS, VOR + 'spiele-ecke-geholt', JSON.stringify(ref));
      setz.call(LS, 'ab18-da', String(Date.now()));
    } catch (e) { /* ohne geht es auch */ }
  }

  if (gesehen()) { einzug(); return; }
  if (!START) {   /* von außen direkt auf ein Spiel: erst der Hinweis, danach geht es gleich ins Spiel */
    try { sessionStorage.removeItem(OK); } catch (e) { /* egal */ }
    location.replace('./#zu=' + seite); return;
  }

  wurzel.classList.add('ab18-zu');
  function el(t, k, x) { var e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; }
  function zeige() {
    var t = el('div', 'tor'), k = el('div', 'tor-karte'), z = el('div', 'tor-zahl'), kn = el('div', 'tor-kn');
    var ja = el('button', 'tor-knopf', 'Ich bin 18 oder älter'), nein = el('button', 'tor-knopf leise', 'Nein, ich gehe wieder');
    t.setAttribute('role', 'dialog'); t.setAttribute('aria-modal', 'true'); t.setAttribute('aria-label', 'Achtung: ab 18, nur für Erwachsene');
    ja.type = nein.type = 'button';
    z.appendChild(el('b', '', '18+')); kn.appendChild(ja); kn.appendChild(nein);
    [z, el('h1', '', 'Achtung: Ab 18'), el('h2', '', 'Nur für Erwachsene'),
      el('p', '', 'Hier gibt es auch Spiele mit blutiger Gewalt, Krieg, Drogen und derben Sprüchen. Alles ist erfunden, aber nichts davon gehört in Kinderhände.'),
      kn, el('p', 'klein', 'Bitte gib den Link nicht an Kinder oder Jugendliche weiter.')].forEach(function (e) { k.appendChild(e); });
    t.appendChild(k); document.body.appendChild(t);
    try { ja.focus({ preventScroll: true }); } catch (e) { /* egal */ }
    ja.addEventListener('click', function () {
      try { sessionStorage.setItem(OK, '1'); } catch (e) { /* dann fragt die nächste Seite eben noch mal */ }
      var neu = false; try { neu = LS && !hol.call(LS, 'ab18-da'); } catch (e) { /* egal */ }
      einzug();
      var m = /^#zu=([a-z0-9-]+(?:\.(?:en|es))?\.html)$/.exec(location.hash);
      if (m) { location.replace(m[1]); return; }
      if (neu) { location.reload(); return; }   /* die mitgenommenen Stände gleich auf der Startseite zeigen */
      wurzel.classList.remove('ab18-zu'); t.parentNode.removeChild(t);
    });
    nein.addEventListener('click', function () {
      k.textContent = ''; k.appendChild(z); k.appendChild(el('h1', '', 'Alles klar, tschüss!'));
      k.appendChild(el('p', '', 'Du kannst diese Seite jetzt einfach schließen.'));
    });
  }
  if (document.body) zeige(); else document.addEventListener('DOMContentLoaded', zeige);
})();
