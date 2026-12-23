# Repositori d'aplicacions i artefactes de Miquel Àngel

Aquest repositori es publica amb GitHub Pages (branca `main`, carpeta arrel) a
`https://mapratscat.github.io/apps/`. Cada aplicació viu en una carpeta pròpia.

## Com publicar un artefacte nou

1. Tria un nom de carpeta curt i descriptiu: minúscules, sense accents ni espais,
   paraules separades amb guions (p. ex. `rubrica-debat`).
2. Desa la pàgina com a `<carpeta>/index.html`. Si té fitxers auxiliars (imatges,
   CSS, JS), van dins la mateixa carpeta amb rutes relatives.
   Just abans de `</body>`, hi va el peu d'autoria comú (nom, correu i enllaç a totes
   les aplicacions): `<script src="../autoria.js" defer></script>`.
   Aquest peu també compta i mostra les visites (`comptador.js`, amb GoatCounter).
3. Afegeix una entrada a la llista `apps` de l'`index.html` de l'arrel
   (dimensió, carpeta, títol, descripció d'una línia). La dimensió ha de ser una de la
   llista `dimensions` del mateix fitxer (`aprendre`, `crear` o `familia`).
4. Prova-la (vegeu més avall) i ensenya-la a l'usuari. Quan digui que es publiqui, fes commit i
   push a `main`. La pàgina queda disponible en un o dos
   minuts a `https://mapratscat.github.io/apps/<carpeta>/`.
5. Comprova la pàgina publicada i retorna a l'usuari l'enllaç final.

## Requisits de les pàgines

- Han de ser autònomes: HTML/CSS/JS estàtic. No poden dependre de capacitats
  exclusives de claude.ai (`window.claude`, base de dades compartida, preguntes a
  Claude, dades connectades). Si l'artefacte original en fa servir, cal adaptar-lo
  (p. ex. `localStorage`) o avisar l'usuari abans de publicar.
- Biblioteques externes només des de CDN amb versió fixada.
- El repositori és públic: mai no s'hi publiquen dades personals d'estudiants,
  qualificacions ni informació confidencial. Revisa el contingut abans de pujar-lo.
- Idioma de la interfície: el de l'artefacte (per defecte, català).

## Com provar abans de publicar

- Treballa en una branca, i passa-la a `main` amb `git merge --ff-only` quan l'usuari digui que
  es publiqui. Cada publicació demana el seu sí.
- Obre la pàgina amb un servidor local que serveixi el repositori a `/apps/`, no amb `file://`.
- Mira-la a l'ordinador i al mòbil (375 px, sense desplaçament horitzontal), en tots els idiomes
  que tingui, i amb textos llargs i casos plens, no només amb l'exemple.
- Si genera un PDF, comprova'n el nombre de fulls, la mida i que el text coincideixi amb la pantalla.
- Un cop publicada, GitHub Pages triga un o dos minuts i el navegador pot guardar la versió
  anterior uns 10 minuts (Ctrl + F5).

## Comptador de visites

- `comptador.js` envia la visita a GoatCounter (`mapratscat.goatcounter.com`) i llegeix el número.
  El carreguen el portal i, a cada aplicació, `autoria.js`: una aplicació nova només necessita el peu.
- En local no es compta cap visita, però sí que es llegeixen els números reals.
- GoatCounter desa cada resposta fins a 4 hores. Per això `comptador.js` hi afegeix un `start`
  que canvia cada 15 minuts: sense això, el número queda antiquat. No ho treguis.
- Una pàgina sense visites respon 404 amb `count: 0`: l'error a la consola és normal.
- El mateix navegador a la mateixa pàgina no torna a comptar durant unes 8 hores.

## Les dues aplicacions «per recordar»

- `album-per-recordar` és per a persones amb problemes de memòria. `calendari-per-recordar` és per
  a qualsevol família i totes les edats: no el presentis com una eina per a cap malaltia.
- Al calendari, els textos, els festius, els sants i les frases són a `dades.js`. La pantalla i el
  PDF es dibuixen amb els mateixos elements, i `window.calProva` permet fer-hi proves des de la consola.
- En totes dues, les fotos i les dates no surten del navegador de qui les fa servir. Ha de continuar així.
