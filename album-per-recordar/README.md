# Àlbum per recordar

Eina web per fer un àlbum de fotos familiar per imprimir, pensat per a persones grans o amb problemes de memòria (Alzheimer, demència):

- una foto per pàgina, gran;
- a sota, **qui hi surt** (d'esquerra a dreta) i **quin parentiu té**, en lletra ben grossa («La Laia — la teva filla»);
- apartats amb pàgina de títol, primera pàgina amb dedicatòria, i coberta i contracoberta.

En **català, castellà i anglès** (botons CAT · ESP · ENG; també `?lang=ca|es|en`). La plantilla de Word surt en l'idioma triat, i es pot llegir una plantilla en qualsevol dels tres idiomes.

**Les fotos no surten de l'ordinador**: tot es fa dins del navegador, sense pujar res a cap servidor.

## Com es fa servir

Per veure com queda abans de començar, el botó **Mira un exemple** carrega un àlbum d'una família inventada, amb dibuixos (a la carpeta `exemple/`). La plantilla de Word que es descarrega és la d'aquest mateix exemple.

1. **Plantilla.** Descarrega la plantilla de Word des de l'aplicació i omple-la. **Només es canvia el que està en blau**; el que està en negre (`Títol:`, `Apartat:`, les capçaleres de les taules…) es deixa tal com està.
   - `Títol`, `Subtítol`, `Dedicatòria`, `Portada`, `Contraportada` i `Text contraportada` fan la primera pàgina i la coberta (a `Portada` i `Contraportada` hi va el número d'una foto);
   - cada `Apartat:` porta el nom de l'apartat i, a sota, una taula amb una fila per foto: **número**, **qui hi surt** i **parentiu**.

   També accepta llistes senzilles, sense `Apartat:`: cada línia sola és el títol d'un apartat, i una foto per línia: `12.- La Laia i el Jordi`.
   Desa-la com a **.docx** (els .doc antics no es poden llegir).
2. **Fotos.** Puja les fotos. El nom de cada fitxer ha de començar pel número de la plantilla (`1.- Avi.jpg`, `12 Laia.jpg`). També es poden posar a la plantilla pel nom del fitxer.
3. **Revisa** l'àlbum a doble pàgina, corregeix els peus, canvia l'ordre o afegeix les fotos que hagin quedat fora.
4. **Descarrega** el PDF de l'interior i el de la coberta, i desa la plantilla amb els canvis per a una altra vegada.

## Detalls d'impressió

- Formats: apaïsat 24 × 21 cm, quadrat 21 × 21 cm o A4 apaïsat.
- Marge de 22 mm al costat del llom, perquè res no quedi amagat en enquadernar.
- Les fotos no es fan més grans del que permet la seva resolució (mínim 150 ppp); l'aplicació avisa de les que sortiran petites.
- Pàgines en blanc al final fins a un múltiple de 4 (opcional).
- La coberta porta 3 mm de sang. El llom no s'hi inclou: el gruix depèn del paper i de l'enquadernació, i l'ha de dir la impremta.
- Els PDF són en RGB. Si la impremta demana CMYK o marques de tall, caldrà convertir-los.

## Tècnica

Un sol fitxer `index.html`, sense servidor. Fa servir [JSZip](https://stuk.github.io/jszip/) per llegir i escriure el Word i [jsPDF](https://github.com/parallax/jsPDF) per fer els PDF.

Fet amb Claude (Anthropic).
