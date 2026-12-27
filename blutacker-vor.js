/* Blutacker, zuerst */
/* Blutacker \u2013 Grundgerüst: Daten auspacken, Bilder zu Stapeln machen, kleine Helfer für alle Teile. */
(function () {
  'use strict';
  var BA = window.BA = window.BA || {}; BA.DATEN = BA.DATEN || {}; BA.BILD = BA.BILD || {};
  var ART = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array, u1: Uint8Array, i1: Int8Array, f4: Float32Array };
  BA.klemm = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  BA.misch = function (a, b, t) { return a + (b - a) * t; };
  BA.weich = function (a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  // Zufall mit fester Saat: gleiches Tal = gleiche Karte
  BA.wuerfel = function (saat) { var s = (saat >>> 0) || 1; var f = function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.stand = function () { return s; }; f.setz = function (n) { s = n; }; f.von = function (a, b) { return a + (b - a) * f(); }; f.ganz = function (n) { return Math.floor(f() * n); }; f.aus = function (l) { return l[Math.floor(f() * l.length)]; }; return f; };
  // weiches Rauschen in der Ebene, 0\u20261
  BA.rausch = function (saat, stufen) {
    var w = BA.wuerfel(saat || 5), n = 64, g = new Float32Array(n * n), i; for (i = 0; i < g.length; i++) g[i] = w(); stufen = stufen || 4;
    function r(x, z) { var i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); var p = (j & 63) * n, q = ((j + 1) & 63) * n, u = i & 63, v = (i + 1) & 63; return (g[p + u] * (1 - a) + g[p + v] * a) * (1 - b) + (g[q + u] * (1 - a) + g[q + v] * a) * b; }
    return function (x, z) { var s = 0, k = .5, m = 0, f = 1; for (var i = 0; i < stufen; i++) { s += r(x * f + i * 9.3, z * f + i * 4.7) * k; m += k; k *= .5; f *= 2.07; } return s / m; };
  };
  function roh(s) { var b = atob(s), n = b.length, a = new Uint8Array(n); for (var i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a; }
  // Nachladen: die fertige Seite stellt BA.holen(name) bereit und legt damit BA.DATEN[name] an
  // Der Erzähler spricht die Sprache der Seite: Auf Englisch und Spanisch kommt ein anderes Paket, im Spiel heißt es trotzdem \u201estimmen_erz\u201c
  var ERZ = { en: 'stimmen_erzen', es: 'stimmen_erzes' }[(window.document && document.documentElement.lang || '').slice(0, 2)];
  var NACH = {}; BA.nach = function (name) { var q = name === 'stimmen_erz' && ERZ || name; if (BA.DATEN[name] || !BA.holen) return Promise.resolve(); if (!NACH[name]) NACH[name] = BA.holen(q).then(function () { if (q !== name) { BA.DATEN[name] = BA.DATEN[q]; delete BA.DATEN[q]; } }).catch(function (e) { NACH[name] = null; throw e; }); return NACH[name]; };
  // Lautstärke von musik, klang, stimme aus den Einstellungen. Am Regler steht 0\u2026100: 70 ist normal, 100 doppelt so laut. An/aus (e.musik) und Regler (e.l_musik) sind getrennt, damit \u201ewieder an\u201c genauso laut ist wie vorher
  BA.regler = function (e, k) { var l = e['l_' + k]; return l > 0 ? l : 70; };
  BA.pegel = function (e, k) { return e[k] === undefined || e[k] ? Math.pow(BA.regler(e, k) / 70, 2) : 0; };
  // Startmusik: läuft schon beim Ladebalken, wenn sie nicht ausgeschaltet ist und sonst nichts spielt
  BA.startmusik = function (key, fremd) { try { var e = (JSON.parse(localStorage.getItem(key)) || {}).einst || {}; if (!BA.pegel(e, 'musik') || !BA.ton || fremd && fremd()) return; BA.ton.laut(BA.pegel(e, 'musik'), BA.pegel(e, 'klang'), BA.pegel(e, 'stimme')); BA.ton.musik('titel'); } catch (x) { } };
  BA.paket = function (name) {
    var d = BA.DATEN[name]; if (!d) return BA.holen && !BA.nach.zu ? BA.nach(name).then(function () { if (!BA.DATEN[name]) throw new Error('Daten fehlen: ' + name); return BA.paket(name); }) : Promise.reject(new Error('Daten fehlen: ' + name));
    if (!d.fertig) d.fertig = new Response(new Blob([roh(d.gz)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function (b) { d.gz = null; return { kopf: d.kopf, buf: b, name: name }; });
    return d.fertig;
  };
  BA.feld = function (p, f) { return new ART[f[2]](p.buf, f[0], f[1]); };
  BA.bildLaden = function (k) { return new Promise(function (ok, nein) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { nein(new Error('Bild kaputt: ' + k)); }; im.src = BA.BILD[k] || k; }); };
  // Bild nur kurz auspacken (danach close). Nicht als <img>: Was als <img> auf eine Malfläche kommt, behält der Browser ausgepackt im Vorrat, auch nach dem Verlassen (gemessen 130 MB je Besuch)
  BA.bitmap = function (k) { var a = BA.BILD[k] || k, m = /^data:([^;,]+);base64,/.exec(a); if (!m || !window.createImageBitmap) return BA.bildLaden(k); return createImageBitmap(new Blob([roh(a.slice(m[0].length))], { type: m[1] }), { colorSpaceConversion: 'none' }).catch(function () { return BA.bildLaden(k); }); };
  // Bilder in einen Stapel (eine Textur mit vielen Lagen), immer vier zugleich. fn(px, i) darf die Bildpunkte vorher umrechnen
  BA.stapel = function (namen, g, farbe, fn, an) {
    var T = window.THREE, n = namen.length, o = new Uint8Array(g * g * 4 * n), c = document.createElement('canvas'), x, nr = 0; c.width = c.height = g; x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
    function weiter() { if (nr >= n) return Promise.resolve(); var i = nr++; return BA.bitmap(namen[i]).then(function (im) { x.clearRect(0, 0, g, g); x.drawImage(im, 0, 0, g, g); if (im.close) im.close(); var d = x.getImageData(0, 0, g, g).data; if (fn) d = fn(d, i, g) || d; o.set(d, i * g * g * 4); return weiter(); }); }
    return Promise.all([weiter(), weiter(), weiter(), weiter()]).then(function () { c.width = c.height = 1;
      var t = new T.DataArrayTexture(o, g, g, n); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = an || 4; if (farbe) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t;
    });
  };
  // Höhenbild \u2192 Gefälle (rot, grün) + Höhe (blau). mass = [Höhe in m, Kachelbreite in m]
  BA.gefaelle = function (mass) { return function (d, i, g) { var m = mass(i); if (!m) return d; var o = new Uint8Array(d.length), k = m[0] / 255 / (2 * m[1] / g) * 64, x, y, a = g - 1; for (y = 0; y < g; y++) for (x = 0; x < g; x++) { var p = y * g + x, sx = (d[(y * g + ((x + 1) & a)) * 4] - d[(y * g + ((x - 1) & a)) * 4]) * k, sy = (d[(((y - 1) & a) * g + x) * 4] - d[(((y + 1) & a) * g + x) * 4]) * k; o[p * 4] = sx < -127 ? 0 : sx > 127 ? 255 : 128 + sx; o[p * 4 + 1] = sy < -127 ? 0 : sy > 127 ? 255 : 128 + sy; o[p * 4 + 2] = d[p * 4]; o[p * 4 + 3] = 255; } return o; }; };
  BA.textur = function (adresse, opt) { opt = opt || {}; return BA.bildLaden(adresse).then(function (im) { var T = window.THREE, t = new T.Texture(im); t.colorSpace = opt.farbe ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = opt.an || 4; if (opt.flip === false) t.flipY = false; if (opt.wdh) t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t; }); };
})();
;/* Blutacker \u2013 Klang: Geräusche, Musik, Stimmen. Alles gerechnet oder hier gesprochen, keine fremden Aufnahmen.
   BA.ton.an()                        beim ersten Tippen, danach beliebig oft
   BA.ton.spiel(name, o)              o = Ding mit x und z, oder [x, z], oder leer (dann ohne Ort). o.laut = 0\u20262
   BA.ton.musik(n)                    'titel' | 'ruhe' | 'kampf' | null. Bei 'ruhe' wechseln sich zwei Stücke ab, 'kampf' klingt nach
   BA.ton.laut(musik, klang, stimme)  je 0 = aus, 1 = normal, gut 2 = Regler ganz oben (BA.pegel)
   BA.ton.ohr(x, z, weite, dreh)      jedes Bild: wohin geguckt wird
   BA.ton.stimme(nr, name, chronist)  ruft nur ba-gelaber.js
   BA.ton.still(ja)                   Seite unsichtbar.   BA.ton.frei()   Spiel zu, alles weg
   Mit ?stumm in der Adresse bleibt alles still. Daten: klang, musik_titel, musik_ruhe, musik_abend, musik_kampf, stimmen_erz (Erzähler), stimmen_de / _fa / _en (die Leute, geholt wird nur die gewählte Sprache) \u2013 was fehlt, holt BA.nach(). */
(function () {
  'use strict';
  var BA = window.BA = window.BA || {}, T = BA.ton = {}, D = BA.DATEN = BA.DATEN || {}, K = window.AudioContext || window.webkitAudioContext, AUS = !K || /[?&]stumm\b/.test(location.search);
  // Name: [Lautstärke, höchstens so viele zugleich, Mindestabstand in s, Reichweite, Tonhöhe schwankt um]. Reichweite 0 = überall gleich laut
  var REGEL = { hacken: [.62, 5, .05, 1, .07], hammer: [.55, 5, .05, 1, .09], stein: [.55, 4, .06, 1, .08], saege: [.5, 2, .3, 1, .06], baumfall: [.95, 3, .25, 1.7, .08], platsch: [.55, 3, .1, 1, .12], hieb: [.8, 6, .045, 1.15, .10], knochen: [.85, 5, .06, 1.15, .09], schild: [.7, 4, .05, 1.1, .09], bolzen: [1, 3, .05, 1.8, .05], schrei: [.72, 4, .16, 1.4, .10], geld: [.7, 2, .1, 0, .05], tipp: [.75, 2, .03, 0, .05], nein: [.8, 1, .15, 0, .02], fertig: [.72, 2, .5, 1.8, .03], ziel: [.62, 1, .6, 0, 0], horn: [.95, 1, 3, 0, .015], aufstieg: [.85, 1, 3, 0, 0], jubel: [.55, 1, 1.5, 0, .03], verloren: [.68, 1, 3, 0, 0], kraehe: [.5, 2, 1, 0, .08], knall: [1, 5, .05, 2.6, .07], schuss: [.78, 6, .045, 1.7, .08], lunte: [.6, 2, .5, 1, .06], scherben: [.7, 3, .1, 1.1, .10] };
  var LAUT_M = { titel: .80, ruhe: .40, abend: .40, kampf: .58 }, c = null, ende, bm, bk, bs, bl, kl = null, laeuft = [], letzt = {}, vorig = {}, laut = { m: 1, k: 1, s: 1 }, ohr = { x: 0, z: 0, w: 36, d: 0, an: 0 }, dauer = {}, feuer = {}, takt = 0, weg = false, wunsch = null, spielt = null, nr = 0, abKampf = 0, redet = 0, erzaehlt = false, kraehT = 0, geholt = {};
  function nix() { }
  function klemm(x, a, b) { return x < a ? a : x > b ? b : x; }
  var mund = 'de', daneben = {};
  function roh(n) { return (D[n] ? Promise.resolve() : BA.nach ? BA.nach(n) : Promise.resolve()).then(function () { var d = D[n]; if (!d) throw new Error('kein Ton ' + n); if (d.d) { var b = atob(d.d), i = b.length, a = new Uint8Array(i); while (i--) a[i] = b.charCodeAt(i); d.b = a; d.d = null; } return d; }); }
  function entpack(b) { return new Promise(function (ok, nein) { if (!c) return nein(new Error('zu')); var p = c.decodeAudioData(b.slice().buffer, ok, nein); if (p && p.catch) p.catch(nein); }); }
  function regler(v, wohin) { var g = c.createGain(); g.gain.value = v; g.connect(wohin); return g; }
  function sacht(p, v, t) { if (!c) return; var j = c.currentTime; if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(j); else p.cancelScheduledValues(j); p.setTargetAtTime(v, j, Math.max(.004, t / 3)); }

  // Letzte Stufe: Bis 0,8 bleibt der Ton, wie er ist, darüber wird er weich abgerundet statt abgeschnitten. So kratzt nichts, auch wenn alle Regler ganz oben stehen (davor halbiert, damit doppelt so laute Spitzen noch hineinpassen)
  function rund() { var n = 4097, a = new Float32Array(n), i, x, b; for (i = 0; i < n; i++) { x = (i / (n - 1) * 2 - 1) * 2; b = Math.abs(x); a[i] = b < .8 ? x : (x < 0 ? -1 : 1) * (.8 + .19 * Math.tanh((b - .8) / .19)); } return a; }
  function bereit() {
    if (AUS || c) return !!c; try { try { c = new K({ sampleRate: 32000, latencyHint: 'interactive' }); } catch (e) { c = new K(); } } catch (e) { AUS = true; c = null; return false; }
    var d = c.createDynamicsCompressor(); d.threshold.value = -13; d.knee.value = 9; d.ratio.value = 5; d.attack.value = .004; d.release.value = .2; ende = c.createWaveShaper(); ende.curve = rund(); ende.connect(c.destination); d.connect(regler(.45, ende));
    bm = regler(laut.m, d); bk = regler(laut.k, d); bs = regler(laut.s, d); bl = regler(1, bk); takt = setInterval(ticken, 400);
    roh('klang').then(function (q) { return entpack(q.b).then(function (p) { var a = p.getChannelData(0), n = Math.min(a.length, p.sampleRate * .3), i = 1, s = 0; for (; i < n; i++) if (Math.abs(a[i]) > Math.abs(a[s])) s = i; if (c) kl = { p: p, v: q.v, ab: Math.abs(a[s]) > .4 ? s / p.sampleRate - q.m : 0 }; }); }).catch(nix); return true;
  }
  T.an = function () { if (AUS) return; bereit(); if (c && c.state !== 'running' && !weg) { var p = c.resume(); if (p && p.catch) p.catch(nix); } };

  // \u2550\u2550\u2550\u2550\u2550 Geräusche \u2550\u2550\u2550\u2550\u2550
  function einmal(name, v, pan, tief, hoch) {
    var l = kl.v[name], i = Math.floor(Math.random() * l.length); if (l.length > 1 && i === vorig[name]) i = (i + 1) % l.length; vorig[name] = i;
    var q = c.createBufferSource(), g = c.createGain(), e = q, f = null, p = null; q.buffer = kl.p; q.playbackRate.value = hoch; g.gain.value = v; if (tief < 9000) { f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = tief; f.Q.value = .3; e.connect(f); e = f; } e.connect(g); e = g; if (c.createStereoPanner && Math.abs(pan) > .03) { p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); e = p; } e.connect(bk);
    var w = { n: name, q: q, e: e }; laeuft.push(w); q.onended = function () { q.onended = null; e.disconnect(); var j = laeuft.indexOf(w); if (j >= 0) laeuft.splice(j, 1); }; q.start(0, Math.max(0, l[i][0] + kl.ab), l[i][1]); return w;
  }
  T.spiel = function (name, o) {
    if (AUS || !c || !kl || !laut.k || c.state !== 'running') return; if (name === 'feuer') return brennt(o); var R = REGEL[name]; if (!R || !kl.v[name]) return; var j = c.currentTime; if (j - (letzt[name] || -9) < R[2]) return;
    var n = 0; for (var i = 0; i < laeuft.length; i++) if (laeuft[i].n === name) n++; if (n >= R[1] || laeuft.length > 24 && R[3]) return;
    var x = o && (o.length ? o[0] : o.x), z = o && (o.length ? o[1] : o.z), v = R[0] * (o && o.laut !== undefined ? o.laut : 1), pan = 0, tief = 20000;
    if (x !== undefined && z !== undefined && ohr.an) { var dx = x - ohr.x, dz = z - ohr.z, d = Math.sqrt(dx * dx + dz * dz); pan = klemm((dx * Math.cos(ohr.d) - dz * Math.sin(ohr.d)) / (ohr.w * .9 + 6), -.75, .75); if (R[3]) { var r = (ohr.w * .5 + 8) * R[3], a = d / r; v *= klemm(38 / (ohr.w + 6), .42, 1.25) / (1 + a * a); if (v < .035) return; tief = 14000 / (1 + a * a * .9 + Math.max(0, ohr.w - 30) * .02); } }
    letzt[name] = j; einmal(name, v, pan, tief, 1 + (Math.random() * 2 - 1) * R[4]);
  };
  function schleife(name) { var l = kl.v[name][0], q = c.createBufferSource(), g = c.createGain(), a = Math.max(0, l[0] + kl.ab); g.gain.value = 0; q.buffer = kl.p; q.loop = true; q.loopStart = a; q.loopEnd = a + l[1]; q.connect(g); g.connect(bl); q.start(0, a + Math.random() * l[1]); return { q: q, g: g, v: 0 }; }
  // Brandung: gerechnet, kein Bild und kein Download. Fünf Wellen verschieden stark: anrollen (tief), brechen (breit), im Sand zurückziehen (hell)
  function brandung() {
    var R = 22050, D = 34, U = 2, n = D * R, m = n + U * R, d = new Float32Array(m), a = 0, b = 0, e = 0, e2 = 0, f = 0, h = 0, i, j, s = 7, W = [[2.2, 1], [9.4, .62], [15.3, .84], [22.6, .55], [28.6, .95]], E = new Float32Array(3), p, q, x, buf = c.createBuffer(1, n, R), o = buf.getChannelData(0), mx = 0;
    for (i = 0; i < m; i++) {
      if (!(i & 63)) { E[0] = .10; E[1] = .035; E[2] = .05; for (j = 0; j < 5; j++) { x = (i / R) % D - W[j][0]; if (x < -3) x += D; if (x > D - 3) x -= D; q = W[j][1]; if (x > -3 && x < 1) E[0] += .8 * q * Math.pow((x + 3) / 4, 2); else if (x >= 1 && x < 4) E[0] += .8 * q * Math.pow(1 - (x - 1) / 3, 2); if (x > -.35 && x < 3.4) E[1] += q * (x < .25 ? Math.pow((x + .35) / .6, 1.6) : Math.pow(1 - (x - .25) / 3.15, 2.4)); if (x > .5 && x < 6) E[2] += .62 * q * (x < 1.8 ? (x - .5) / 1.3 : Math.pow(1 - (x - 1.8) / 4.2, 1.7)); } }
      s = Math.imul(s, 1664525) + 1013904223 | 0; x = s / 2147483648; a += (x - a) * .055; b += (a - b) * .11; e += (x - e) * .24; e2 += (e - e2) * .24; f += (x - f) * .55; h += (e2 - h) * .05; d[i] = b * 3 * E[0] + (e2 - h) * (3.4 * E[1] + .35 * E[2]) + (f - e) * (.55 * E[1] + .30 * E[2]);   // Mitten kräftig, sonst bleibt am Handy-Lautsprecher nur Zischen übrig
    }
    for (i = 0; i < n; i++) { x = d[i]; if (i < U * R) { p = i / (U * R); x = x * Math.sqrt(p) + d[n + i] * Math.sqrt(1 - p); } o[i] = x; if (Math.abs(x) > mx) mx = Math.abs(x); } for (i = 0; i < n; i++) o[i] *= .85 / mx;
    q = c.createBufferSource(); a = c.createGain(); a.gain.value = 0; q.buffer = buf; q.loop = true; q.connect(a); a.connect(bl); q.start(0, Math.random() * D); return { q: q, g: a, v: 0 };
  }
  T._brandung = function (k) { c = k; bl = k.destination; return brandung(); };   // nur zum Messen
  function stell(s, v, t) { if (Math.abs(v - s.v) < .004) return; s.v = v; sacht(s.g.gain, v, t); }
  function brennt(o) { if (!o || o.x === undefined) return; var k = o.id !== undefined ? 'h' + o.id : Math.round(o.x / 4) + '/' + Math.round(o.z / 4), f = feuer[k]; if (!f) { if (Object.keys(feuer).length > 3) return; f = feuer[k] = schleife('_feuer'); f.q.playbackRate.value = .9 + Math.random() * .2; } f.x = o.x; f.z = o.z; f.t = c.currentTime; }
  T.ohr = function (x, z, weite, dreh) { ohr.x = x; ohr.z = z; ohr.w = weite || 36; ohr.d = dreh || 0; ohr.an = 1; };

  // \u2550\u2550\u2550\u2550\u2550 Musik \u2550\u2550\u2550\u2550\u2550
  function los(name, ein, ausz) {
    var n = ++nr; roh('musik_' + name).then(function (d) { return n === nr && c ? entpack(d.b).then(function (p) { if (n !== nr || !c) return; still_(ausz); var g = regler(.0001, bm), q = c.createBufferSource(), j = c.currentTime + .02; q.buffer = p; q.loop = true; q.loopStart = .06; q.loopEnd = Math.min(p.duration, .06 + d.dauer); q.connect(g); g.gain.setValueAtTime(.0001, j); g.gain.exponentialRampToValueAtTime(LAUT_M[name], j + ein); q.start(j, .06); spielt = { n: name, q: q, g: g, seit: j, dauer: d.dauer }; }) : null; }).catch(function () { if (n === nr) geholt.fehlt = (geholt.fehlt || 0) + 1; });
    geholt.n = name;
  }
  function still_(t) { var s = spielt; spielt = null; if (!s || !c) return; var j = c.currentTime; if (s.g.gain.cancelAndHoldAtTime) s.g.gain.cancelAndHoldAtTime(j); else { s.g.gain.cancelScheduledValues(j); s.g.gain.setValueAtTime(s.g.gain.value, j); } s.g.gain.linearRampToValueAtTime(0, j + t); s.q.onended = function () { s.q.onended = null; s.q.disconnect(); s.g.disconnect(); s.q.buffer = null; }; s.q.stop(j + t + .05); }
  function musikStand() {
    if (!c) return; var n = laut.m ? wunsch : null, da = geholt.n || null; if (!n) { if (da) { nr++; geholt.n = null; still_(1.1); } return; }
    if (n === 'ruhe') { if (da === 'ruhe' || da === 'abend') { if (spielt && spielt.n === da && c.currentTime - spielt.seit > spielt.dauer * 2 - 5) los(da === 'ruhe' ? 'abend' : 'ruhe', 4, 5); return; } if (da === 'kampf' && !abKampf) { abKampf = c.currentTime + 6; return; } if (da === 'kampf' && c.currentTime < abKampf) return; abKampf = 0; los('ruhe', da ? 3 : 1.2, da === 'kampf' ? 4 : 1.6); return; }
    abKampf = 0; if (da !== n) los(n, n === 'kampf' ? .25 : .05, n === 'kampf' ? .9 : 1.2);
  }
  T.musik = function (n) { wunsch = n || null; if (AUS) return; var u = navigator.userActivation; if (!c && n && (!u || u.hasBeenActive)) T.an(); musikStand(); };

  // \u2550\u2550\u2550\u2550\u2550 Stimmen \u2550\u2550\u2550\u2550\u2550
  var rn = 0, rede = null;
  function schweig() { rn++; redet = 0; erzaehlt = false; var r = rede; rede = null; if (!r || !c) return; sacht(r.g.gain, 0, .12); try { r.q.stop(c.currentTime + .16); } catch (e) { nix(); } sacht(bm.gain, laut.m, .9); }
  // Der Erzähler (erz) und die Leute liegen in eigenen Paketen. Leute gibt es dreimal: de, fa (Wikingerisch), en. Eine Nummer passt zu jeder Sprache
  function paket(n) { n = 'stimmen_' + n; var d = D[n]; if (d && d.b) return d; if (!geholt[n]) { geholt[n] = 1; roh(n).catch(function () { geholt[n] = 0; daneben[n] = (daneben[n] || 0) + 1; }); } return null; }
  T.sprache = function (s) { if (s === 'de' || s === 'fa' || s === 'en') mund = s; return mund; };
  T.bereit = function () { return AUS || !c || !laut.s ? null : !!paket(mund); };   // Kann man die gewählte Sprache schon hören? Holt sie sonst. null = hier spricht sowieso keiner
  T.daneben = function () { return daneben['stimmen_' + mund] || 0; };   // so oft kam sie nicht an (keine Verbindung)
  T.redet = function () { return c && laut.s && c.state === 'running' ? Math.max(0, redet - c.currentTime) : 0; };   // Sekunden, die gerade noch jemand spricht
  T.lies = function (i) { schweig(); return i < 0 ? false : T.stimme(i, '', true); };   // geht vor: schneidet ab, wer gerade redet
  T.stimme = function (i, name, chronist, tief, vor) {   // vor: gerade angetippt \u2013 sofort dran, nur den Erzähler lässt er ausreden · tief: so redet nur ein Häuptling \u2013 er lässt keinen ausreden (Zahl = Tempo). Sonst hat jeder Kerl seine eigene Aufnahme, der Name verschiebt sie nur ein Haar
    if (tief || vor && !erzaehlt) schweig(); if (AUS || !c || !laut.s || c.state !== 'running' || c.currentTime < redet) return false; if (i < 0) paket('erz'); var d = paket(chronist ? 'erz' : mund); if (!d) return false;
    var l = d.v[i]; if (!l) return false; var h = 7, k; for (k = 0; k < (name || '').length; k++) h = (h * 31 + name.charCodeAt(k)) % 997; redet = c.currentTime + 9; erzaehlt = !!chronist; var rm = ++rn;
    entpack(d.b.subarray(l[0], l[0] + l[1])).then(function (p) { if (!c || rm !== rn) return; var q = c.createBufferSource(), g = regler(chronist ? 1.05 : .95, bs), r = tief || (chronist ? 1 : .965 + h % 100 / 100 * .085); q.buffer = p; q.playbackRate.value = r; q.connect(g); q.onended = function () { q.onended = null; g.disconnect(); if (rede && rede.q === q) rede = null; }; rede = { q: q, g: g }; q.start(); var t = p.duration / r; redet = c.currentTime + t + .7; sacht(bm.gain, laut.m * .5, .25); setTimeout(function () { if (c && c.currentTime >= redet - .9) sacht(bm.gain, laut.m, .9); }, t * 1000 + 60); }, function () { if (rm === rn) redet = 0; });
    return true;
  };

  // \u2550\u2550\u2550\u2550\u2550 Alle 0,4 s: Umgebung, Feuer, Musikwechsel \u2550\u2550\u2550\u2550\u2550
  function ticken() {
    if (!c || c.state !== 'running') return; musikStand(); if (!kl || !laut.k || !ohr.an) return; var j = c.currentTime, w = dauer.wind || (dauer.wind = schleife('_wind')), f = dauer.fluss || (dauer.fluss = schleife('_fluss')), k, q, a;
    stell(w, .22 + .5 * klemm((ohr.w - 18) / 60, 0, 1), 1.5); if (BA.BRANDUNG) { a = BA.BRANDUNG.nah(ohr.x, ohr.z); if (!dauer.meer) dauer.meer = brandung(); stell(dauer.meer, .72 * BA.BRANDUNG.rauh * klemm(40 / (ohr.w + 6), .38, 1) / (1 + Math.pow(Math.max(0, a - 2) / (ohr.w * .45 + 9), 2)), 1.0); } else if (dauer.meer) stell(dauer.meer, 0, .8); a = BA.FLUSS ? BA.FLUSS(ohr.x, ohr.z) : 1e9; stell(f, a < 90 ? .75 * klemm(34 / (ohr.w + 6), .3, 1) / (1 + Math.pow(Math.max(0, a - 3) / (ohr.w * .35 + 5), 2)) : 0, .6);
    for (k in feuer) { q = feuer[k]; a = Math.hypot(q.x - ohr.x, q.z - ohr.z) / (ohr.w * .5 + 8); if (j - q.t > 2.4) { stell(q, 0, .8); if (j - q.t > 4.5) { q.q.stop(); q.g.disconnect(); delete feuer[k]; } } else stell(q, .8 * klemm(38 / (ohr.w + 6), .4, 1.2) / (1 + a * a), .5); }
    if (!kraehT) kraehT = j + 12 + Math.random() * 20; if (j > kraehT) { kraehT = j + 28 + Math.random() * 50; if (wunsch !== 'kampf') einmal('kraehe', .18 + Math.random() * .16, Math.random() * 1.5 - .75, 5200, .92 + Math.random() * .16); }
    if (wunsch === 'ruhe' && !geholt.vor) { geholt.vor = j + 5; } else if (geholt.vor > 0 && j > geholt.vor) { geholt.vor = -1; roh('musik_kampf').catch(nix); if (laut.s) { paket('erz'); paket(mund); } }
  }
  T.laut = function (m, k, s) { laut.m = +m || 0; laut.k = +k || 0; laut.s = +s || 0; if (!c) return; sacht(bm.gain, laut.m, .2); sacht(bk.gain, laut.k, .1); sacht(bs.gain, laut.s, .1); musikStand(); };
  T.still = function (ja) { weg = !!ja; if (!c) return; var p = ja ? c.suspend() : c.resume(); if (p && p.catch) p.catch(nix); };
  T.frei = function () { rn++; rede = null; if (takt) clearInterval(takt); takt = 0; nr++; wunsch = null; var alt = c; c = null; kl = null; spielt = null; laeuft = []; letzt = {}; vorig = {}; dauer = {}; feuer = {}; geholt = {}; redet = kraehT = abKampf = 0; ohr.an = 0; ende = bm = bk = bs = bl = null; if (alt) { var p = alt.close(); if (p && p.catch) p.catch(nix); } };
  T._stand = function () { return { c: c, ende: ende, laut: [laut.m, laut.k, laut.s], mund: mund, zu: c ? c.state : 'aus', klang: !!kl, laeuft: laeuft.map(function (w) { return w.n; }), musik: spielt && spielt.n, wunsch: wunsch, redet: c ? Math.max(0, redet - c.currentTime) : 0, feuer: Object.keys(feuer).length, wind: dauer.wind && dauer.wind.v, fluss: dauer.fluss && dauer.fluss.v, meer: dauer.meer && dauer.meer.v }; };
})();
;