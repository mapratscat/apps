/* Comptador de visites comú (GoatCounter, sense galetes).
   El carreguen el portal (index.html) i, a cada aplicació, autoria.js.
   Només s'envien la ruta, el títol, la pàgina de procedència i l'amplada de la pantalla:
   mai els paràmetres de l'adreça ni res del que es fa dins de l'aplicació.
   Si el servei no respon o està bloquejat, simplement no es mostra cap número. */
window.comptador = (function () {
  var SERVEI = "https://mapratscat.goatcounter.com";
  var LLOC = "mapratscat.github.io";

  function ruta(adreca) {
    return new URL(adreca || "", location.href).pathname.replace(/index\.html$/, "");
  }

  function compta() {
    /* no es compten les proves locals, les pàgines incrustades ni els navegadors automatitzats */
    if (location.hostname !== LLOC || window.top !== window.self || navigator.webdriver) return;
    function envia() {
      var p = new URLSearchParams({
        p: ruta(), t: document.title, r: document.referrer.split(/[?#]/)[0],
        s: screen.width, b: 0, rnd: Math.random().toString(36).slice(2, 7)
      });
      try { navigator.sendBeacon(SERVEI + "/count?" + p); } catch (e) {}
    }
    if (document.visibilityState === "visible") return envia();
    document.addEventListener("visibilitychange", function f() {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", f);
      envia();
    });
  }

  /* Promesa amb el nombre de visites d'una pàgina, o null si no es pot saber */
  function llegeix(adreca) {
    return fetch(SERVEI + "/counter/" + encodeURIComponent(ruta(adreca)) + ".json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return j && parseInt(String(j.count).replace(/\D/g, ""), 10) || null; })
      .catch(function () { return null; });
  }

  var T = { ca: ["visita", "visites"], es: ["visita", "visitas"], en: ["visit", "visits"] };
  function text(n, lang) {
    lang = T[lang] ? lang : "ca";
    return n.toLocaleString(lang) + " " + T[lang][n === 1 ? 0 : 1];
  }

  return { compta: compta, llegeix: llegeix, text: text };
})();
