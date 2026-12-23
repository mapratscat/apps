/* Peu d'autoria comú a totes les aplicacions del repositori.
   Cada app l'inclou amb <script src="../autoria.js" defer></script>.
   El correu es munta en temps d'execució perquè no aparegui com a text pla al codi. */
(function () {
  if (document.getElementById("autoria")) return;
  var u = "mangel", d = ["prats", "cat"].join("."), mail = u + "@" + d;
  var lang = (document.documentElement.lang || "ca").slice(0, 2).toLowerCase();
  var T = {
    ca: { per: "Una aplicació de", totes: "Totes les aplicacions" },
    es: { per: "Una aplicación de", totes: "Todas las aplicaciones" },
    en: { per: "An app by", totes: "All apps" }
  };
  var f = document.createElement("footer");
  f.id = "autoria";
  f.setAttribute("style", "clear:both;margin:0;padding:16px 20px;text-align:center;font:14px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;color:#5d5a55;background:#f4f2ee;border-top:1px solid #dcd8d0;position:relative;z-index:1");
  var visites = null;
  function pinta() {
    var t = T[(document.documentElement.lang || lang).slice(0, 2)] || T.ca;
    f.innerHTML = "";
    f.appendChild(document.createTextNode(t.per + " "));
    var b = document.createElement("strong"); b.textContent = "Miquel Àngel Prats"; f.appendChild(b);
    f.appendChild(document.createTextNode(" · "));
    var a = document.createElement("a"); a.href = "mailto:" + mail; a.textContent = mail; f.appendChild(a);
    f.appendChild(document.createTextNode(" · "));
    var w = document.createElement("a"); w.href = "../"; w.textContent = t.totes; f.appendChild(w);
    [a, w].forEach(function (x) { x.style.color = "#284f86"; });
    if (visites) f.appendChild(document.createTextNode(" · " + comptador.text(visites, (document.documentElement.lang || lang).slice(0, 2))));
  }
  pinta();
  document.body.appendChild(f);
  /* comptador de visites */
  var s = document.createElement("script");
  s.src = "../comptador.js";
  s.onload = function () {
    comptador.compta();
    /* com a mínim, 1: la visita que es fa ara */
    comptador.llegeix().then(function (n) { if (n !== null) { visites = Math.max(n, 1); pinta(); } });
  };
  document.head.appendChild(s);
  /* si l'aplicació canvia d'idioma (p. ex. l'Àlbum per recordar), el peu també */
  new MutationObserver(pinta).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
