/* Spiele-Ecke – Service Worker: legt alle Dateien auf dem Gerät ab, damit die Spiele auch ohne Internet gehen.
   Eine neue Fassung wartet, bis auf der Seite der Knopf „🔄 Neue Version da – jetzt aktualisieren“ gedrückt wird
   (Nachricht 'jetzt') – sie wird nie von selbst eingespielt. Fassung: 121 */
'use strict';
var CACHE = 'ab18-ecke-121';
var DATEIEN = ["./", "ab18-192.png", "ab18-512.png", "ab18-maskable-512.png", "ab18.css", "ab18.en.js", "ab18.es.js", "ab18.js", "adler-spiel.js", "adler.en.html", "adler.es.html", "adler.html", "ameisen-spiel.js", "ameisen.en.html", "ameisen.es.html", "ameisen.html", "bingo-spiel.js", "bingo.en.html", "bingo.es.html", "bingo.html", "blutacker-bild-en.webp", "blutacker-bild-es.webp", "blutacker-bild.webp", "blutacker-spiel.js", "blutacker.en.html", "blutacker.es.html", "blutacker.html", "boeller-spiel.js", "boeller.en.html", "boeller.es.html", "boeller.html", "boxen-180.png", "boxen-192.png", "boxen-512.png", "boxen-app.js", "boxen-en.webmanifest", "boxen-es.webmanifest", "boxen.en.html", "boxen.es.html", "boxen.html", "boxen.webmanifest", "fenster-spiel.js", "fenster.en.html", "fenster.es.html", "fenster.html", "flipper-spiel.js", "flipper.en.html", "flipper.es.html", "flipper.html", "flughafen-spiel.js", "flughafen.en.html", "flughafen.es.html", "flughafen.html", "gewitter-bild.webp", "gewitter-spiel.js", "gewitter.en.html", "gewitter.es.html", "gewitter.html", "hof-bild.webp", "hof-spiel.js", "hof.en.html", "hof.es.html", "hof.html", "imbiss-spiel.js", "imbiss.en.html", "imbiss.es.html", "imbiss.html", "index.en.html", "index.es.html", "index.html", "kette-bild.webp", "kette-spiel.js", "kette.en.html", "kette.es.html", "kette.html", "knurps-spiel.js", "knurps.en.html", "knurps.es.html", "knurps.html", "kristall-spiel.js", "kristall.en.html", "kristall.es.html", "kristall.html", "kugel-spiel.js", "kugel.en.html", "kugel.es.html", "kugel.html", "loch-spiel.js", "loch.en.html", "loch.es.html", "loch.html", "malen-spiel.js", "malen.en.html", "malen.es.html", "malen.html", "manifest.webmanifest", "muenzen-bild.webp", "muenzen-spiel.js", "muenzen.en.html", "muenzen.es.html", "muenzen.html", "murmel-spiel.js", "murmel.en.html", "murmel.es.html", "murmel.html", "naschwerk-bild.webp", "naschwerk-spiel.js", "naschwerk.en.html", "naschwerk.es.html", "naschwerk.html", "neon-city-bild.webp", "neon-city.en.html", "neon-city.es.html", "neon-city.html", "neuigkeiten.en.js", "neuigkeiten.es.js", "neuigkeiten.js", "notschlachtung-bild.webp", "notschlachtung-spiel.js", "notschlachtung.en.html", "notschlachtung.es.html", "notschlachtung.html", "pixel-gemaelde.js", "pixel-spiel.js", "pixel.en.html", "pixel.es.html", "pixel.html", "ringe-spiel.js", "ringe.en.html", "ringe.es.html", "ringe.html", "robots.txt", "schale.css", "schale.en.js", "schale.es.js", "schale.js", "schraube-spiel.js", "schraube.en.html", "schraube.es.html", "schraube.html", "spiele-kennung.json", "stapel-spiel.js", "stapel.en.html", "stapel.es.html", "stapel.html", "startbild.js", "sterne-spiel.js", "sterne.en.html", "sterne.es.html", "sterne.html", "strichliste-bild.webp", "strichliste-spiel.js", "strichliste.en.html", "strichliste.es.html", "strichliste.html", "sudoku-spiel.js", "sudoku.en.html", "sudoku.es.html", "sudoku.html", "turm-bild.webp", "turm-spiel.js", "turm.en.html", "turm.es.html", "turm.html", "vollserie-bild.webp", "vollserie-spiel.js", "vollserie.en.html", "vollserie.es.html", "vollserie.html", "wort-daten.js", "wort-spiel.js", "wort.en.html", "wort.es.html", "wort.html", "wuerfel-aufgaben.en.js", "wuerfel-aufgaben.es.js", "wuerfel-aufgaben.js", "wuerfel-spiel.js", "wuerfel.en.html", "wuerfel.es.html", "wuerfel.html"];
/* Große Bibliotheken (3D + Physik fürs Loch, zusammen gut 6 MB): werden NICHT mit jeder Fassung neu geladen,
   sondern erst, wenn jemand das Spiel öffnet – und bleiben dann in einer eigenen Ablage, solange sie sich nicht ändern. */
var BIB = ["loch-three.js", "loch-rapier.js"];
var BIBCACHE = 'ab18-ecke-bib-0ac317f532';
/* Kleinere Zusatz-Dateien (z. B. die Ansager-Stimme der Bingo-Gala): ebenso erst bei Bedarf, eigene Ablage */
var NB = ["bingo-stimme.js", "bingo-stimme.en.js", "bingo-stimme.es.js", "kette-daten.js", "kette-bilder.js"];
var NBCACHE = 'ab18-ecke-nb-3e819a25ad';
/* Blechgewitter (3D-Modelle, Bilder, Ton, rund 40 MB): jede Datei hat ihre eigene Kennung und liegt in einer eigenen Ablage –
   bei einer neuen Fassung kommt nur das neu, was sich wirklich geändert hat */
var GW = {"gewitter-boden.js": "6b5b789c28", "gewitter-stoffe.js": "f52d8c7fd4", "gewitter-koepfe.js": "dd4161c0be", "gewitter-bilder.js": "a6f06c40c0", "gewitter-modelle.js": "0526df7696", "gewitter-missionsbilder.js": "f3a90f022a", "gewitter-ost.js": "168fc46d23", "gewitter-china.js": "1130324ea3", "gewitter-wueste.js": "b6372bd872", "gewitter-kueste.js": "a1462d28f7", "gewitter-taiga.js": "79ac45608e", "gewitter-flusstal.js": "ce8573e0ad", "gewitter-duenen.js": "cc185a1e93", "gewitter-riese-hagel.js": "e6634e00a2", "gewitter-riese-donner.js": "97cc86a1e5", "gewitter-riese-blitz.js": "b96f30b5c8", "gewitter-riese-flut.js": "e74b4128c7", "gewitter-requisiten.js": "5655187054", "gewitter-titel.js": "4203375e66", "gewitter-klaenge.js": "3cde93944c", "gewitter-musik-west.js": "bbd8c96f1d", "gewitter-musik-ost.js": "54415e539d", "gewitter-musik-china.js": "b163da61f9", "gewitter-musik-wueste.js": "6be64d24f9", "neon-city-titel.js": "2056eda4a4", "neon-city-autos.js": "dd1b6a67f8", "neon-city-leute.js": "c53b58aa7d", "neon-city-land.js": "5f13045769", "neon-city-bilder.js": "c73dbb8689", "neon-city-spiel.js": "8fddab477c", "strichliste-bild.js": "ad422e1643", "strichliste-musik-gangster1.js": "920a8a65c7", "strichliste-musik-gangster2.js": "7205b4285a", "strichliste-musik-gangster3.js": "a245b0cf12", "strichliste-musik-gangster4.js": "682b0b54b2", "strichliste-musik-gangster5.js": "64ca1cb227", "strichliste-musik-gangster6.js": "3024fb3aaf", "strichliste-musik-kammer.js": "69168e8efb", "strichliste-musik-pruegel.js": "dcef93dd90", "strichliste-musik-titel.js": "046a071bf6", "strichliste-musik-wut.js": "e931cea603", "vollserie-bild.js": "6956c5f404", "vollserie-form.js": "59321a2e0a", "vollserie-ton.js": "a7764a343d", "vollserie-haus.js": "d6b56a76d5", "vollserie-klang.js": "9748c8b83e", "vollserie-mais.js": "4324b5a1ed", "vollserie-musik-geister.js": "b719ff4b03", "vollserie-musik-gleis.js": "af999434d4", "vollserie-musik-jagd.js": "25f4d66702", "vollserie-musik-menue.js": "4e0282d0b8", "vollserie-musik-sonne.js": "cd4cb6f00b", "vollserie-musik-standspur.js": "6e929d2cf3", "vollserie-musik-walze.js": "51e11ca277", "blutacker-vor.js": "b8d4b91f5f", "blutacker-kacheln.js": "1773394bef", "blutacker-land-boden.js": "dc38a25afe", "blutacker-land-pflanzen.js": "cbd7c53a71", "blutacker-land-netze.js": "7322d78c88", "blutacker-bau-b1.js": "dffb0a78bc", "blutacker-bau-k1.js": "271a310297", "blutacker-bau-x1.js": "407663cf55", "blutacker-leute-bild.js": "24c89cecf5", "blutacker-leute-netze.js": "030b4a5301", "blutacker-bau-b2.js": "a5e42a1e0d", "blutacker-bau-b3.js": "99f3026122", "blutacker-bau-b4.js": "ed99294932", "blutacker-bau-k2.js": "a1d8c2c62e", "blutacker-bau-k3.js": "c90242e59a", "blutacker-bau-k4.js": "880b91d7df", "blutacker-klang.js": "c92323fd25", "blutacker-land-salz.js": "972e7c905f", "blutacker-land-sand.js": "855f53d48e", "blutacker-musik-abend.js": "4f2a517ae7", "blutacker-musik-kampf.js": "08be917777", "blutacker-musik-ruhe.js": "70acbb60b2", "blutacker-musik-titel.js": "98a51a4959", "blutacker-stimmen-de.js": "375f12e92c", "blutacker-stimmen-en.js": "0e79a8db8e", "blutacker-stimmen-erz.js": "7ff0390dfc", "blutacker-stimmen-erzen.js": "f711e03ba6", "blutacker-stimmen-erzes.js": "c8002ec924", "blutacker-stimmen-fa.js": "df41f18ace", "notschlachtung-netze.js": "2dd9d871d4", "notschlachtung-bilder.js": "d6c0f1a704", "notschlachtung-fluss.js": "5c76fae86f", "notschlachtung-himmel.js": "994f78205a", "notschlachtung-hof.js": "d2a004c74a", "notschlachtung-klang-fluss.js": "374e5b9219", "notschlachtung-klang-himmel.js": "aa691d0c47", "notschlachtung-klang-hof.js": "d2b0601776", "notschlachtung-klang-nachtfahrt.js": "c88447cc41", "notschlachtung-klang-stockwerk.js": "6bb58a77c2", "notschlachtung-klang-stollen.js": "d9c4b66a21", "notschlachtung-klang-west.js": "390da38371", "notschlachtung-klang.js": "e662958abb", "notschlachtung-licht.js": "68ab6d7b03", "notschlachtung-musik-jagd.js": "ba4e4b628f", "notschlachtung-musik-menue.js": "8c14768cc6", "notschlachtung-musik-ruhe.js": "c1da419777", "notschlachtung-nachtfahrt.js": "9a65aa166f", "notschlachtung-nb-tier.js": "cae894e946", "notschlachtung-nb-waffe.js": "0e92795219", "notschlachtung-nf-gewehr.js": "9b02401c90", "notschlachtung-st-waffe.js": "ae54dad12e", "notschlachtung-stockwerk.js": "89da08eaf8", "notschlachtung-stollen.js": "b2279fc293", "notschlachtung-west.js": "0ed3347f15", "imbiss-musik-0.js": "0a07f4436a", "imbiss-musik-1.js": "71a37819bb", "imbiss-musik-2.js": "5ee6d2c3b4", "imbiss-musik-3.js": "48843d20fb", "imbiss-musik-4.js": "656ea16b73", "imbiss-musik-5.js": "580553e22e", "imbiss-musik-6.js": "9d0f3bfe4e", "turm-startmusik.js": "2ed5afa2d5", "turm-bilder.js": "151c363a6a", "turm-modelle.js": "a69ad5b74b", "turm-lieder.js": "91819d5764", "naschwerk-titel.js": "a0a132e7ac", "naschwerk-welten.js": "f8a313cd9a", "naschwerk-karte.js": "785a8a4db5", "naschwerk-welten2.js": "beca3b0bc2", "naschwerk-karte2.js": "6bd4257812", "naschwerk-musik-0.js": "9a4da6fa42", "naschwerk-musik-1.js": "a26d7c277d", "naschwerk-musik-2.js": "a6de35cb3f", "naschwerk-musik-3.js": "df678bf7ed", "naschwerk-musik-4.js": "b0af0c423d", "naschwerk-musik-5.js": "6647e84126", "naschwerk-musik-6.js": "c20bea2146", "naschwerk-musik-7.js": "4b58fc5958", "hof-vor.js": "4cbe0184a2", "hof-kacheln.js": "7caf88fe13", "hof-land-boden.js": "d941d10e3d", "hof-land-pflanzen.js": "56715cccd8", "hof-land-netze.js": "f83dc9478d", "hof-land-fremd.js": "64dbfe852b", "hof-bau-stand.js": "263cb9bfb6", "hof-bau-haus.js": "763031121d", "hof-bau-klein.js": "03d9c88e35", "hof-leute-bild.js": "0c2736bde6", "hof-leute-netze.js": "a3b854acb7", "hof-waren.js": "33d084a22c", "hof-tiere.js": "ededefc31d", "hof-klang.js": "d6f75a17de", "hof-werk-band.js": "da3c580d6a", "hof-werk-tulpe.js": "7a2624efc8", "hof-werk-holz.js": "7db0ad6a07", "hof-werk-kasten.js": "e7cd7c754c", "hof-werk-fahr.js": "ec91b0fca0", "hof-klang6.js": "c79808f733", "hof-karten6.js": "0194c35c44", "hof-leute6-netze.js": "a9b45042ef", "hof-leute6-bild.js": "94496ba3a7", "hof-bau-muehle.js": "c935a1ced6", "hof-bau2-baecker.js": "0456b3a752", "hof-bau2-fahr.js": "54ffe0997e", "hof-bau2-hof.js": "e62b050078", "hof-bau2-klein.js": "1065fabd34", "hof-bau2-muehle.js": "0bb020c841", "hof-bau2-saege.js": "aab49db873", "hof-bau3-klein.js": "e176cc9721", "hof-bau3-laden.js": "901b70e2f6", "hof-bau3-stall.js": "d5df4fc3a1", "hof-bau4-kate.js": "c299be5743", "hof-bau4-klein.js": "dd57b68534", "hof-bau4-rauch.js": "8a2ae683fc", "hof-bau4-saege.js": "1bcc8786c3", "hof-bau4-wasser.js": "ec9aba4ede", "hof-bau5-kueche.js": "05b0d3b9f3", "hof-bau5-oel.js": "5cd024e57c", "hof-bau5-werk.js": "1230f4a159", "hof-bau5-wolle.js": "7473f3d499", "hof-bau6-block.js": "3f592736a2", "hof-bau6-reet.js": "c8aeaa57e1", "hof-bau6-stein.js": "2dae9ba85a", "hof-karten-land.js": "8c84a9b021", "hof-klang10.js": "500516ef64", "hof-klang11.js": "ff2f4ca378", "hof-klang12.js": "6262cdf3f3", "hof-klang13.js": "321eb72f4b", "hof-klang14.js": "df6e7f7da0", "hof-klang15.js": "29ad488505", "hof-klang16.js": "232087a13c", "hof-klang17.js": "fd488ab149", "hof-klang18.js": "45052d33fc", "hof-klang19.js": "078b079ded", "hof-klang2.js": "3f9f02f40a", "hof-klang3.js": "d8236aa156", "hof-klang4.js": "50b0ce27fb", "hof-klang5.js": "43da44def5", "hof-klang7.js": "fb5110d8bb", "hof-klang8.js": "1dbdabe797", "hof-klang9.js": "b3b2d01215", "hof-klangbesuch.js": "dec8ffd00a", "hof-klangfest.js": "ccf8702b85", "hof-klangnacht.js": "94a47bd768", "hof-klangpost.js": "3820e7ddc8", "hof-klangregen.js": "a39b848b0e", "hof-leute2-bild.js": "22bc3e5e83", "hof-leute2-netze.js": "8c8cb32e92", "hof-leute3-bild.js": "1e75da91c1", "hof-leute3-netze.js": "c6fd73b120", "hof-leute7-bild.js": "41b6334c7a", "hof-leute7-netze.js": "507ed89533", "hof-leute8-bild.js": "b601867858", "hof-leute8-netze.js": "0dd3399207", "hof-musik-eich1.js": "5ec8706fb4", "hof-musik-eich2.js": "5a7da44bf7", "hof-musik-hof1.js": "f9c15a884e", "hof-musik-hof2.js": "26cc4c0b28", "hof-musik-muehl1.js": "0e26dc7a96", "hof-musik-muehl2.js": "ecc42acc90", "hof-musik-sonn1.js": "51c7b52171", "hof-musik-sonn2.js": "f1834fb0c5", "hof-musik-titel.js": "05b6705aab", "hof-werk-alm.js": "3795f60e13", "hof-werk-biene.js": "2bbd47b671", "hof-werk-fass.js": "ce46528e72", "hof-werk-fest.js": "2ca98bff4c", "hof-werk-flachs.js": "3a2018f66e", "hof-werk-huhn.js": "8c1a1b88f3", "hof-werk-kuchen.js": "2f715e0a48", "hof-werk-kuh.js": "2b1f49812b", "hof-werk-lehm.js": "bebdef7cca", "hof-werk-muehle6.js": "71aabe6d52", "hof-werk-muschel.js": "43e0c16aa9", "hof-werk-obst.js": "e70dd191b6", "hof-werk-ofen.js": "3d2dbb4192", "hof-werk-packer.js": "786b2677fe", "hof-werk-schaf.js": "30543417c2", "hof-werk-sonne.js": "f31eae4985", "hof-werk-wein.js": "0490e529e0", "hof-werk-zug.js": "7fa1027897", "muenzen-titel.js": "37e6ae6ed6", "muenzen-musik-1.js": "930af96ce8", "muenzen-musik-2.js": "65c7cd2e51", "muenzen-musik-3.js": "060cc6e663", "muenzen-musik-4.js": "d5118818e9", "muenzen-musik-5.js": "0ac0d9f788"};
var GWCACHE = 'ab18-ecke-gewitter';
/* Spiele auf Englisch/Spanisch (*.en.js, *.es.js): gehören zur Fassung, werden aber erst beim ersten Öffnen geholt
   (die Startseite der Sprache holt sie still im Hintergrund nach) – deutsche Geräte laden sie nie */
var SP = ["adler-spiel.en.js", "adler-spiel.es.js", "ameisen-spiel.en.js", "ameisen-spiel.es.js", "bingo-spiel.en.js", "bingo-spiel.es.js", "blutacker-spiel.en.js", "blutacker-spiel.es.js", "boeller-spiel.en.js", "boeller-spiel.es.js", "boxen-app.en.js", "boxen-app.es.js", "fenster-spiel.en.js", "fenster-spiel.es.js", "flipper-spiel.en.js", "flipper-spiel.es.js", "flughafen-spiel.en.js", "flughafen-spiel.es.js", "gewitter-spiel.en.js", "gewitter-spiel.es.js", "hof-spiel.en.js", "hof-spiel.es.js", "imbiss-spiel.en.js", "imbiss-spiel.es.js", "kette-spiel.en.js", "kette-spiel.es.js", "knurps-spiel.en.js", "knurps-spiel.es.js", "kristall-spiel.en.js", "kristall-spiel.es.js", "kugel-spiel.en.js", "kugel-spiel.es.js", "loch-spiel.en.js", "loch-spiel.es.js", "malen-spiel.en.js", "malen-spiel.es.js", "muenzen-spiel.en.js", "muenzen-spiel.es.js", "murmel-spiel.en.js", "murmel-spiel.es.js", "naschwerk-spiel.en.js", "naschwerk-spiel.es.js", "notschlachtung-spiel.en.js", "notschlachtung-spiel.es.js", "pixel-gemaelde.en.js", "pixel-gemaelde.es.js", "pixel-spiel.en.js", "pixel-spiel.es.js", "ringe-spiel.en.js", "ringe-spiel.es.js", "schraube-spiel.en.js", "schraube-spiel.es.js", "stapel-spiel.en.js", "stapel-spiel.es.js", "startbild.en.js", "startbild.es.js", "sterne-spiel.en.js", "sterne-spiel.es.js", "strichliste-spiel.en.js", "strichliste-spiel.es.js", "sudoku-spiel.en.js", "sudoku-spiel.es.js", "turm-spiel.en.js", "turm-spiel.es.js", "vollserie-spiel.en.js", "vollserie-spiel.es.js", "wort-daten.en.js", "wort-daten.es.js", "wort-spiel.en.js", "wort-spiel.es.js", "wuerfel-spiel.en.js", "wuerfel-spiel.es.js"];
/* Liegt genau diese Datei schon in der normalen Spiele-Ecke auf diesem Gerät? Dann von dort kopieren – spart bis zu 50 MB Laden.
   Die Kennung steht im Namen der Ablage oder hinter dem ?v= der Datei, es ist also immer derselbe Inhalt. */
function vonDrueben(ablage, datei) {
  return caches.has(ablage).then(function (da) {
    if (!da) return null;
    return caches.open(ablage).then(function (c) {
      return c.keys().then(function (ks) {
        var k = ks.filter(function (k) { var x = new URL(k.url), n = x.pathname.split('/').pop(); return (datei.indexOf('?') < 0 ? n : n + x.search) === datei; })[0];
        return k ? c.match(k) : null;
      });
    });
  }).catch(function () { return null; });
}
function ablageFuer(u) {
  var n = u.pathname.split('/').pop();
  return BIB.indexOf(n) >= 0 ? BIBCACHE : NB.indexOf(n) >= 0 ? NBCACHE : null;
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(DATEIEN.map(function (f) {
      return fetch(new Request(f, { cache: 'reload' })).then(function (r) {
        if (!r.ok) throw new Error('fehlt: ' + f);
        return c.put(f, r);
      });
    }));
  }));
});

self.addEventListener('message', function (e) {
  if (e.data === 'jetzt') self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('ab18-ecke-') === 0 && k !== CACHE && k !== BIBCACHE && k !== NBCACHE && k !== GWCACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var r = e.request, u;
  if (r.method !== 'GET') return;
  u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  var gwName = u.pathname.split('/').pop();
  if (GW[gwName]) {
    var gwUrl = gwName + '?v=' + GW[gwName];
    e.respondWith(caches.open(GWCACHE).then(function (c) {
      return c.match(gwUrl).then(function (m) {
        if (m) return m;
        return vonDrueben('spiele-ecke-gewitter', gwUrl).then(function (da) { return da || fetch(gwUrl); }).then(function (antwort) {
          if (antwort.ok) {
            c.put(gwUrl, antwort.clone()).then(function () { return c.keys(); }).then(function (ks) {
              ks.forEach(function (k) { var x = new URL(k.url); if (x.pathname.split('/').pop() === gwName && x.search !== '?v=' + GW[gwName]) c.delete(k); });
            }).catch(function () { /* Speicher voll: dann eben nächstes Mal wieder aus dem Netz */ });
          }
          return antwort;
        });
      });
    }));
    return;
  }
  var ablage = ablageFuer(u);
  if (ablage) {
    e.respondWith(caches.open(ablage).then(function (c) {
      return c.match(r, { ignoreSearch: true }).then(function (m) {
        if (m) return m;
        return vonDrueben(ablage.replace('ab18-', 'spiele-'), u.pathname.split('/').pop()).then(function (da) { return da || fetch(r); }).then(function (antwort) {
          if (antwort.ok) c.put(u.pathname.split('/').pop(), antwort.clone());
          return antwort;
        });
      });
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (m) {
      if (m) return m;
      var name = u.pathname.split('/').pop();
      return fetch(r).then(function (antwort) {
        if (antwort.ok && SP.indexOf(name) >= 0) c.put(name, antwort.clone());
        /* Seite gibt es nicht (mehr), z. B. ein altes Lesezeichen aufs Rätselrad (16.12.2026 entfernt): ab zur Startseite */
        if (antwort.status === 404 && r.mode === 'navigate') return Response.redirect(new URL('./index.html', self.location).href, 302);
        return antwort;
      }, function () {
        /* ohne Internet: Seitenaufrufe landen auf der Startseite */
        if (r.mode === 'navigate') return c.match('./index.html');
        return Response.error();
      });
    });
  }));
});
