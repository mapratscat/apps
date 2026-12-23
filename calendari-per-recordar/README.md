# Calendari per recordar

Eina web per fer un calendari de paret familiar per imprimir, germana de l'[Àlbum per recordar](../album-per-recordar/):

- un full per mes, amb la foto a dalt i el mes a sota, i una portada;
- el dia de l'**aniversari** d'algú hi surt la seva cara amb un **pastís**, i el dia del seu **sant**, amb un **angelet**;
- festius de Catalunya o d'Espanya ja marcats; se'n poden treure i afegir-hi els locals.

En **català, castellà i anglès** (també `?lang=ca|es|en`).

**Les fotos i les dates no surten de l'ordinador**: tot es fa dins del navegador.

## Com es fa servir

1. **Família.** Es puja una foto per persona amb el nom al fitxer (`Laia.jpg`) i s'hi posen les dates. També es pot omplir la llista en una plantilla de Word: les fotos s'hi relacionen pel nom o pel número (`1 Laia.jpg`).
2. **Fotos dels mesos.** Si el nom del fitxer comença per un número de l'1 al 12, va a aquell mes; el 0 és la portada. La resta omplen els mesos buits per ordre.
3. **Any i mida.** Model (espiral a dalt o al mig), mida (A3, A4 o A5) i si la setmana comença en dilluns o en diumenge (per defecte, diumenge en anglès i dilluns en català i castellà).
4. **PDF.** I «Desa el calendari» guarda un .zip amb les dades i les fotos, per continuar un altre dia o fer el de l'any vinent.

El sant es proposa a partir del nom i s'ha de comprovar. Qui fa els anys el 29 de febrer surt el dia 28 els anys que no són de traspàs.

## Impressió

Res no arriba a la vora: no cal sang. Els PDF són en RGB.

- **Espiral a dalt:** 13 fulls verticals per una sola cara, amb la foto i el mes al mateix full. L'espiral va a la vora curta de dalt (marge de 18 mm a l'A3, 13 a l'A4 i 9 a l'A5).
- **Espiral al mig:** 13 fulls apaïsats a **doble cara, girant per la vora llarga** (26 pàgines, l'última en blanc). El dors de cada full porta la foto del mes següent: en obrir-lo, la foto queda a dalt i el mes a sota. L'espiral va a la vora llarga i cal un forat per penjar-lo al centre de la vora oposada. En A4, obert fa 29,7 × 42 cm.

## Tècnica

`index.html` (aplicació) i `dades.js` (textos, festius, sants i icones), sense servidor. Fa servir [JSZip](https://stuk.github.io/jszip/) i [jsPDF](https://github.com/parallax/jsPDF).

Fet amb Claude (Anthropic).
