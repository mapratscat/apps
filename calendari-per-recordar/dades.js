/* Calendari per recordar: textos (català, castellà, anglès), festius i sants. */
window.CAL = (function () {
  const TXT = {
    ca: {
      titol: "Calendari per recordar",
      lead: "Fes un calendari de paret o de sobretaula per imprimir, amb una foto per a cada mes i la cara de cada familiar el dia del seu aniversari o del seu sant. Per a qualsevol família i per a totes les edats.",
      priv: "Les fotos i les dates no surten del teu ordinador: tot es fa dins del navegador.",
      bExemple: "Mira un exemple", exempleNota: "Un calendari d'una família inventada i dibuixada, per veure com queda abans de començar.",
      pas1: "Família", pas1Text: "Puja una foto de cada persona amb el seu nom («Laia.jpg») i després posa-hi les dates.",
      bPersones: "Puja les fotos de la família", bAfegeix: "Afegeix una persona", bModel: "Descarrega la plantilla de Word", bDocx: "Puja la plantilla (.docx)", ambWord: "O omple la llista amb Word",
      pas2: "Fotos dels mesos", pas2Text: "Una per a cada mes i una per a la portada. Si el nom comença per un número, va a aquell mes (1 és gener, 0 és la portada).", bMesos: "Puja les fotos dels mesos",
      pas3: "Any i mida", lAny: "Any", lMida: "Mida", a3: "Gran, de cuina (A3, 29,7 × 42 cm)", a4: "Mitjà (A4, 21 × 29,7 cm)", a5: "Petit (A5, 14,8 × 21 cm)",
      lLloc: "On anirà?", lParet: "A la paret", lTaula: "A la taula (petit)", mCostat: "Foto i mes de costat", mDues: "Foto per una banda i mes per l'altra", mCostatCurt: "sobretaula", mDuesCurt: "sobretaula, dues bandes",
      bandaMes: "La teva banda", bandaFoto: "L'altra banda, la que veu qui seu al davant",
      pas4Costat: "13 fulls A5 apaïsats (21 × 14,8 cm), per una cara, amb l'espiral a la vora llarga de dalt i un peu de cartró. Com que és petit, no hi surten els anys ni el parentiu.",
      pas4Dues: "13 fulls A5 apaïsats (21 × 14,8 cm), a doble cara, girant per la vora curta, amb l'espiral a la vora llarga de dalt i un peu de cartró.",
      lModel: "Model", mDalt: "Espiral a dalt: foto i mes al mateix full", mMig: "Espiral al mig: foto a dalt i mes a sota", mDaltCurt: "espiral a dalt", mMigCurt: "espiral al mig",
      a3m: "Molt gran (fulls A3; obert, 42 × 59,4 cm)", a4m: "Gran, de cuina (fulls A4; obert, 29,7 × 42 cm)", a5m: "Petit (fulls A5; obert, 21 × 29,7 cm)",
      pas4Mig: "13 fulls apaïsats a doble cara, girant per la vora llarga. L'espiral va a la vora llarga, i el forat per penjar-lo, al centre de la vora oposada.",
      lInici: "La setmana comença en", iniciDl: "Dilluns", iniciDg: "Diumenge",
      cFrases: "Una frase per pensar cada mes", fraseLab: "Frase del mes", frasePh: "Escriu-hi la teva frase", altra: "Una altra frase",
      cEdat: "Mostra els anys que fa cadascú", cParentiu: "Mostra el parentiu",
      pas4: "PDF", pas4Dalt: "13 fulls impresos per una cara, amb l'espiral a dalt.", bPdf: "Descarrega el PDF", bDesa: "Desa el calendari", bObre: "Obre un calendari desat",
      desaNota: "Desa'l per continuar un altre dia o per fer el de l'any vinent.",
      vista: "Previsualització", ant: "Full anterior", seg: "Full següent", portada: "Portada",
      hFamilia: "La família", familiaNota: "L'any de naixement és opcional. El sant es proposa a partir del nom: comprova'l, perquè alguns noms en tenen més d'un.",
      familiaBuida: "Encara no hi ha ningú. Puja les fotos de la família o afegeix una persona.",
      hMesos: "Portada i mesos", hFestius: "Festius", festiusNota: "Desmarca els que no vulguis i afegeix-hi els de la teva població.",
      lZona: "Festius de", zCat: "Catalunya", zEsp: "Espanya (els comuns)", zCap: "Cap", bFestiu: "Afegeix", lDia: "Dia", lMes: "Mes", lNomFestiu: "Nom de la festa",
      lTitol: "Títol", lSubtitol: "Subtítol", titolDef: a => "Calendari " + a,
      nom: "Nom", parentiu: "Parentiu", parentiuPh: "la teva filla", aniversari: "Aniversari", sant: "Sant", anyNaix: "Any", cap: "—",
      foto: "Foto", canvia: "Canvia la foto", enquadra: "Enquadra", treu: "Treu", segur: "Segur?", peuPh: "Peu de foto (opcional)", sants: "Sant:",
      enqTitol: "Enquadra la foto", enqNota: "Toca la cara o el centre de la foto, i ajusta la mida.", enqZoom: "Apropa", sencera: "Mostra la foto sencera, sense retallar", fet: "Fet",
      nFam: n => n === 1 ? "1 persona" : n + " persones", nMes: n => n + " de 13 fotos",
      carregant: "Carregant…", exFet: "Això és un exemple. En pujar les teves fotos, es buidarà.", errEx: "No s'ha pogut carregar l'exemple.",
      fentPdf: "Fent el PDF…", desat: f => "Desat: " + f, errPdf: m => "No s'ha pogut fer el PDF: " + m, errFoto: f => "No s'ha pogut llegir la foto «" + f + "».",
      errDocx: "No s'ha pogut llegir la plantilla: ha de ser un Word .docx amb la taula de la família.", docxOk: n => "Plantilla llegida: " + n + " persones. Ara puja'n les fotos.",
      errObre: "Aquest fitxer no és un calendari desat amb aquesta aplicació.", obert: a => "Calendari obert. Per fer el d'un altre any, canvia l'any (ara " + a + ").",
      sobren: n => n + " fotos no han cabut als mesos.",
      wFoto: n => n + ": falta la foto. Hi sortirà la inicial.", wData: n => n + ": no té cap data, i no sortirà als mesos.", wMes: m => "Sense foto: " + m + ".",
      wPetita: m => "La foto de " + m + " té poca resolució per a aquesta mida: pot sortir borrosa.", w29: n => n + " fa els anys el 29 de febrer: aquest any surt el dia 28.",
      wLletra: c => "Aquests caràcters no sortiran bé al PDF: " + c,
      wMolts: d => d + ": hi ha més de 4 celebracions i només n'hi caben 4.",
      anys: n => n === 1 ? "1 any" : n + " anys",
      fPdf: (a, m) => "Calendari " + a + " (" + m + ").pdf", fDesat: a => "Calendari " + a + " (desat).zip", fModel: "Plantilla calendari.docx",
      mesos: ["gener", "febrer", "març", "abril", "maig", "juny", "juliol", "agost", "setembre", "octubre", "novembre", "desembre"],
      dies: ["dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte", "diumenge"],
      word: { titol: "La família", a: "Ompliu una fila per persona. Per afegir-ne més, afegiu files a la taula. Les dates, amb dia i mes («12/3» o «12 de març»); a l'aniversari hi podeu posar també l'any. El número és el del principi del nom de la foto («1 Laia.jpg»). Deseu-lo com a .docx.", cap: ["Foto", "Nom", "Parentiu", "Aniversari", "Sant"] },
      ex: { sub: "La nostra família", noms: ["Maria", "Pere", "Laia", "Jordi", "Arnau"], par: ["", "el teu marit", "la teva filla", "el teu gendre", "el teu nét"], junts: "Tots junts", parella: "La Maria i el Pere" }
    },
    es: {
      titol: "Calendario para recordar",
      lead: "Haz un calendario de pared o de sobremesa para imprimir, con una foto para cada mes y la cara de cada familiar el día de su cumpleaños o de su santo. Para cualquier familia y para todas las edades.",
      priv: "Las fotos y las fechas no salen de tu ordenador: todo se hace dentro del navegador.",
      bExemple: "Mira un ejemplo", exempleNota: "Un calendario de una familia inventada y dibujada, para ver cómo queda antes de empezar.",
      pas1: "Familia", pas1Text: "Sube una foto de cada persona con su nombre («Lucía.jpg») y después pon las fechas.",
      bPersones: "Sube las fotos de la familia", bAfegeix: "Añade una persona", bModel: "Descarga la plantilla de Word", bDocx: "Sube la plantilla (.docx)", ambWord: "O rellena la lista con Word",
      pas2: "Fotos de los meses", pas2Text: "Una para cada mes y una para la portada. Si el nombre empieza por un número, va a ese mes (1 es enero, 0 es la portada).", bMesos: "Sube las fotos de los meses",
      pas3: "Año y tamaño", lAny: "Año", lMida: "Tamaño", a3: "Grande, de cocina (A3, 29,7 × 42 cm)", a4: "Mediano (A4, 21 × 29,7 cm)", a5: "Pequeño (A5, 14,8 × 21 cm)",
      lLloc: "¿Dónde irá?", lParet: "En la pared", lTaula: "En la mesa (pequeño)", mCostat: "Foto y mes de lado", mDues: "Foto por un lado y mes por el otro", mCostatCurt: "sobremesa", mDuesCurt: "sobremesa, dos caras",
      bandaMes: "Tu lado", bandaFoto: "El otro lado, el que ve quien se sienta enfrente",
      pas4Costat: "13 hojas A5 apaisadas (21 × 14,8 cm), por una cara, con la espiral en el borde largo de arriba y un pie de cartón. Como es pequeño, no salen los años ni el parentesco.",
      pas4Dues: "13 hojas A5 apaisadas (21 × 14,8 cm), a doble cara, girando por el borde corto, con la espiral en el borde largo de arriba y un pie de cartón.",
      lModel: "Modelo", mDalt: "Espiral arriba: foto y mes en la misma hoja", mMig: "Espiral en medio: foto arriba y mes abajo", mDaltCurt: "espiral arriba", mMigCurt: "espiral en medio",
      a3m: "Muy grande (hojas A3; abierto, 42 × 59,4 cm)", a4m: "Grande, de cocina (hojas A4; abierto, 29,7 × 42 cm)", a5m: "Pequeño (hojas A5; abierto, 21 × 29,7 cm)",
      pas4Mig: "13 hojas apaisadas a doble cara, girando por el borde largo. La espiral va en el borde largo, y el agujero para colgarlo, en el centro del borde opuesto.",
      lInici: "La semana empieza en", iniciDl: "Lunes", iniciDg: "Domingo",
      cFrases: "Una frase para pensar cada mes", fraseLab: "Frase del mes", frasePh: "Escribe tu frase", altra: "Otra frase",
      cEdat: "Muestra los años que cumple cada uno", cParentiu: "Muestra el parentesco",
      pas4: "PDF", pas4Dalt: "13 hojas impresas por una cara, con la espiral arriba.", bPdf: "Descarga el PDF", bDesa: "Guarda el calendario", bObre: "Abre un calendario guardado",
      desaNota: "Guárdalo para seguir otro día o para hacer el del año que viene.",
      vista: "Vista previa", ant: "Hoja anterior", seg: "Hoja siguiente", portada: "Portada",
      hFamilia: "La familia", familiaNota: "El año de nacimiento es opcional. El santo se propone a partir del nombre: compruébalo, porque algunos nombres tienen más de uno.",
      familiaBuida: "Todavía no hay nadie. Sube las fotos de la familia o añade una persona.",
      hMesos: "Portada y meses", hFestius: "Festivos", festiusNota: "Desmarca los que no quieras y añade los de tu población.",
      lZona: "Festivos de", zCat: "Cataluña", zEsp: "España (los comunes)", zCap: "Ninguno", bFestiu: "Añade", lDia: "Día", lMes: "Mes", lNomFestiu: "Nombre de la fiesta",
      lTitol: "Título", lSubtitol: "Subtítulo", titolDef: a => "Calendario " + a,
      nom: "Nombre", parentiu: "Parentesco", parentiuPh: "tu hija", aniversari: "Cumpleaños", sant: "Santo", anyNaix: "Año", cap: "—",
      foto: "Foto", canvia: "Cambia la foto", enquadra: "Encuadra", treu: "Quita", segur: "¿Seguro?", peuPh: "Pie de foto (opcional)", sants: "Santo:",
      enqTitol: "Encuadra la foto", enqNota: "Toca la cara o el centro de la foto, y ajusta el tamaño.", enqZoom: "Acerca", sencera: "Muestra la foto entera, sin recortar", fet: "Hecho",
      nFam: n => n === 1 ? "1 persona" : n + " personas", nMes: n => n + " de 13 fotos",
      carregant: "Cargando…", exFet: "Esto es un ejemplo. Al subir tus fotos, se vaciará.", errEx: "No se ha podido cargar el ejemplo.",
      fentPdf: "Haciendo el PDF…", desat: f => "Guardado: " + f, errPdf: m => "No se ha podido hacer el PDF: " + m, errFoto: f => "No se ha podido leer la foto «" + f + "».",
      errDocx: "No se ha podido leer la plantilla: tiene que ser un Word .docx con la tabla de la familia.", docxOk: n => "Plantilla leída: " + n + " personas. Ahora sube sus fotos.",
      errObre: "Este archivo no es un calendario guardado con esta aplicación.", obert: a => "Calendario abierto. Para hacer el de otro año, cambia el año (ahora " + a + ").",
      sobren: n => n + " fotos no han cabido en los meses.",
      wFoto: n => n + ": falta la foto. Saldrá la inicial.", wData: n => n + ": no tiene ninguna fecha, y no saldrá en los meses.", wMes: m => "Sin foto: " + m + ".",
      wPetita: m => "La foto de " + m + " tiene poca resolución para este tamaño: puede salir borrosa.", w29: n => n + " cumple años el 29 de febrero: este año sale el día 28.",
      wLletra: c => "Estos caracteres no saldrán bien en el PDF: " + c,
      wMolts: d => d + ": hay más de 4 celebraciones y solo caben 4.",
      anys: n => n === 1 ? "1 año" : n + " años",
      fPdf: (a, m) => "Calendario " + a + " (" + m + ").pdf", fDesat: a => "Calendario " + a + " (guardado).zip", fModel: "Plantilla calendario.docx",
      mesos: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
      dies: ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"],
      word: { titol: "La familia", a: "Rellenad una fila por persona. Para añadir más, añadid filas a la tabla. Las fechas, con día y mes («12/3» o «12 de marzo»); en el cumpleaños podéis poner también el año. El número es el del principio del nombre de la foto («1 Lucía.jpg»). Guardadlo como .docx.", cap: ["Foto", "Nombre", "Parentesco", "Cumpleaños", "Santo"] },
      ex: { sub: "Nuestra familia", noms: ["María", "Pedro", "Lucía", "Jorge", "Pablo"], par: ["", "tu marido", "tu hija", "tu yerno", "tu nieto"], junts: "Todos juntos", parella: "María y Pedro" }
    },
    en: {
      titol: "Calendar to remember",
      lead: "Make a wall or desk calendar to print, with a photo for each month and each relative's face on their birthday or name day. For any family and for all ages.",
      priv: "Photos and dates never leave your computer: everything happens inside the browser.",
      bExemple: "See an example", exempleNota: "A calendar of a made-up, illustrated family, to see how it looks before you start.",
      pas1: "Family", pas1Text: "Upload one photo per person, named after them (“Lucy.jpg”), then fill in the dates.",
      bPersones: "Upload the family photos", bAfegeix: "Add a person", bModel: "Download the Word template", bDocx: "Upload the template (.docx)", ambWord: "Or fill in the list with Word",
      pas2: "Month photos", pas2Text: "One for each month and one for the cover. If the file name starts with a number, it goes to that month (1 is January, 0 is the cover).", bMesos: "Upload the month photos",
      pas3: "Year and size", lAny: "Year", lMida: "Size", a3: "Large, for the kitchen (A3, 29.7 × 42 cm)", a4: "Medium (A4, 21 × 29.7 cm)", a5: "Small (A5, 14.8 × 21 cm)",
      lLloc: "Where will it go?", lParet: "On the wall", lTaula: "On a desk (small)", mCostat: "Photo and month side by side", mDues: "Photo on one side, month on the other", mCostatCurt: "desk", mDuesCurt: "desk, two-sided",
      bandaMes: "Your side", bandaFoto: "The other side, seen by whoever sits opposite",
      pas4Costat: "13 landscape A5 sheets (21 × 14.8 cm), printed on one side, spiral-bound along the top long edge, with a cardboard stand. As it is small, ages and relationships are left out.",
      pas4Dues: "13 landscape A5 sheets (21 × 14.8 cm), printed on both sides, flipped on the short edge, spiral-bound along the top long edge, with a cardboard stand.",
      lModel: "Style", mDalt: "Spiral at the top: photo and month on one sheet", mMig: "Spiral in the middle: photo above, month below", mDaltCurt: "spiral at the top", mMigCurt: "spiral in the middle",
      a3m: "Extra large (A3 sheets; open, 42 × 59.4 cm)", a4m: "Large, for the kitchen (A4 sheets; open, 29.7 × 42 cm)", a5m: "Small (A5 sheets; open, 21 × 29.7 cm)",
      pas4Mig: "13 landscape sheets printed on both sides, flipped on the long edge. The spiral goes along the long edge, and the hanging hole in the centre of the opposite edge.",
      lInici: "Week starts on", iniciDl: "Monday", iniciDg: "Sunday",
      cFrases: "A thought for each month", fraseLab: "Thought of the month", frasePh: "Write your own", altra: "Another one",
      cEdat: "Show how old each person turns", cParentiu: "Show the relationship",
      pas4: "PDF", pas4Dalt: "13 sheets printed on one side, spiral-bound at the top.", bPdf: "Download the PDF", bDesa: "Save the calendar", bObre: "Open a saved calendar",
      desaNota: "Save it to continue another day, or to make next year's.",
      vista: "Preview", ant: "Previous sheet", seg: "Next sheet", portada: "Cover",
      hFamilia: "The family", familiaNota: "The year of birth is optional. The name day is suggested from the name: please check it, as some names have more than one.",
      familiaBuida: "Nobody here yet. Upload the family photos or add a person.",
      hMesos: "Cover and months", hFestius: "Public holidays", festiusNota: "Untick the ones you don't want and add your local ones.",
      lZona: "Holidays of", zCat: "Catalonia", zEsp: "Spain (common ones)", zCap: "None", bFestiu: "Add", lDia: "Day", lMes: "Month", lNomFestiu: "Name of the holiday",
      lTitol: "Title", lSubtitol: "Subtitle", titolDef: a => "Calendar " + a,
      nom: "Name", parentiu: "Relationship", parentiuPh: "your daughter", aniversari: "Birthday", sant: "Name day", anyNaix: "Year", cap: "—",
      foto: "Photo", canvia: "Change the photo", enquadra: "Frame", treu: "Remove", segur: "Sure?", peuPh: "Caption (optional)", sants: "Name day:",
      enqTitol: "Frame the photo", enqNota: "Tap the face or the centre of the photo, then adjust the size.", enqZoom: "Zoom in", sencera: "Show the whole photo, uncropped", fet: "Done",
      nFam: n => n === 1 ? "1 person" : n + " people", nMes: n => n + " of 13 photos",
      carregant: "Loading…", exFet: "This is an example. It will be cleared when you upload your photos.", errEx: "Could not load the example.",
      fentPdf: "Making the PDF…", desat: f => "Saved: " + f, errPdf: m => "Could not make the PDF: " + m, errFoto: f => "Could not read the photo “" + f + "”.",
      errDocx: "Could not read the template: it must be a Word .docx with the family table.", docxOk: n => "Template read: " + n + " people. Now upload their photos.",
      errObre: "This file is not a calendar saved with this app.", obert: a => "Calendar opened. To make another year's, change the year (now " + a + ").",
      sobren: n => n + " photos did not fit in the months.",
      wFoto: n => n + ": no photo. The initial will be shown.", wData: n => n + ": no dates, so they will not appear in the months.", wMes: m => "No photo: " + m + ".",
      wPetita: m => "The photo for " + m + " has a low resolution for this size: it may look blurry.", w29: n => n + "'s birthday is on 29 February: this year it is shown on the 28th.",
      wLletra: c => "These characters will not print correctly in the PDF: " + c,
      wMolts: d => d + ": there are more than 4 celebrations and only 4 fit.",
      anys: n => "turns " + n,
      fPdf: (a, m) => "Calendar " + a + " (" + m + ").pdf", fDesat: a => "Calendar " + a + " (saved).zip", fModel: "Calendar template.docx",
      mesos: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      dies: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      word: { titol: "The family", a: "Fill in one row per person. To add more people, add rows to the table. Write dates with the day first (“12/3” or “12 March”); for the birthday you can also add the year. The number is the one at the start of the photo's file name (“1 Lucy.jpg”). Save it as .docx.", cap: ["Photo", "Name", "Relationship", "Birthday", "Name day"] },
      ex: { sub: "Our family", noms: ["Mary", "Peter", "Lucy", "George", "Sam"], par: ["", "your husband", "your daughter", "your son-in-law", "your grandson"], junts: "All together", parella: "Mary and Peter" }
    }
  };

  /* ---------- festius: clau, data (o dies des de Pasqua), noms, i si és comú a tot Espanya ---------- */
  const FESTIUS = [
    ["capdany", "1/1", ["Cap d'Any", "Año Nuevo", "New Year's Day"], 1],
    ["reis", "6/1", ["Reis", "Reyes", "Epiphany"], 1],
    ["divsant", -2, ["Divendres Sant", "Viernes Santo", "Good Friday"], 1],
    ["dilpasqua", 1, ["Dilluns de Pasqua", "Lunes de Pascua", "Easter Monday"], 0],
    ["treball", "1/5", ["Festa del Treball", "Fiesta del Trabajo", "Labour Day"], 1],
    ["santjoan", "24/6", ["Sant Joan", "San Juan", "St John's Day"], 0],
    ["assumpcio", "15/8", ["L'Assumpció", "La Asunción", "Assumption"], 1],
    ["diada", "11/9", ["Diada de Catalunya", "Diada de Cataluña", "National Day of Catalonia"], 0],
    ["octubre", "12/10", ["Festa Nacional d'Espanya", "Fiesta Nacional de España", "National Day of Spain"], 1],
    ["totssants", "1/11", ["Tots Sants", "Todos los Santos", "All Saints' Day"], 1],
    ["constitucio", "6/12", ["La Constitució", "La Constitución", "Constitution Day"], 1],
    ["immaculada", "8/12", ["La Immaculada", "La Inmaculada", "Immaculate Conception"], 1],
    ["nadal", "25/12", ["Nadal", "Navidad", "Christmas Day"], 1],
    ["santesteve", "26/12", ["Sant Esteve", "San Esteban", "St Stephen's Day"], 0]
  ];
  function pasqua(y) { // calendari gregorià (algorisme de Meeus/Jones/Butcher)
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1);
  }
  function festius(any, zona, lang) {
    const i = ["ca", "es", "en"].indexOf(lang);
    return FESTIUS.filter(f => zona === "cat" || (zona === "esp" && f[3])).map(f => {
      let d, m;
      if (typeof f[1] === "number") { const p = pasqua(any); p.setDate(p.getDate() + f[1]); d = p.getDate(); m = p.getMonth() + 1; }
      else [d, m] = f[1].split("/").map(Number);
      return { id: f[0], d, m, nom: f[2][i] };
    });
  }

  /* ---------- sants: "data[|altres dates]: noms" (només una proposta; l'usuari la revisa) ---------- */
  const SANTS = {};
  const pla = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[·.]/g, "").replace(/[’']/g, " ").trim();
  `1/1: manel manuel manuela manolo manoli
3/1: genoveva
6/1: melcior melchor gaspar baltasar
7/1: raimon
20/1: sebastia sebastian fabia fabian
21/1: agnes ines
22/1|5/4: vicenc vicente vicent vicenta vincent
26/1: paula
28/1|3/7: tomas thomas
30/1: martina
1/2: brigida bridget
2/2: candela candelera candelaria
3/2: blai blas
5/2: agata agueda agatha
6/2: dorotea
9/2: apollonia apolonia
10/2: escolastica
11/2: lourdes
12/2: laia eulalia
14/2: valenti valentin valentina valentine
26/2: alexandre alejandro alexander
6/3: oleguer
9/3: francesca
17/3: patrici patricio patrick
17/3|25/8: patricia
19/3: josep jose joseph pep pepe josefa josefina pepa pepita
23/3: oriol
25/3: encarnacio encarnacion encarna
11/4: gemma
23/4: jordi jorge george jordina georgina
25/4: marc marcos mark
27/4: montserrat montse
29/4|25/11: caterina catalina catherine katherine
3/5: felip felipe philip
15/5: isidre isidro
17/5: pasqual pascual
22/5: rita joaquima
22/5|10/12: julia
30/5: ferran fernando ferdinand
2/6: marcelli marcelino
6/6: norbert norberto
11/6: bernabe barnaby
13/6|17/1: antoni antonio anton toni antonia anthony
21/6|25/8: lluis luis louis lluisa luisa
24/6: joan juan john joana juana jan
29/6: pere pedro peter
29/6|25/1: pau pablo paul
4/7|17/11: isabel elizabeth
17/11: elisabet elisabeth
7/7: fermi fermin ot
10/7: cristofol cristobal christopher
11/7: benet benito benedict olga
12/7: veronica
13/7: enric enrique henry
16/7: carme carmen carmina
17/7: aleix alejo
18/7: marina
20/7: margarida margarita margaret
22/7: magdalena madeleine
24/7: cristina christina
25/7: jaume jaime santiago james
26/7: anna ana anne ann quim joaquim joaquin
27/7: natalia natalie
29/7: marta martha
31/7: ignasi ignacio nacho ignatius
2/8: angels angeles
3/8: lidia lydia
5/8: neus nieves
8/8: domenec domingo dominic
10/8: llorenc lorenzo laurence
11/8: clara clare claire susanna susana susan
15/8: maria mary assumpcio asuncion assumpta
16/8: roc roque
18/8: elena helena helen
20/8: bernat bernardo bernard
23/8|30/8: rosa rose
24/8: bartomeu bartolome bartholomew
25/8: genis gines
27/8: monica
28/8: agusti agustin augustine
31/8: ramon ramona raymond
8/9: nuria meritxell
8/9|5/3: adria adrian
15/9: dolors dolores lola
18/9: sofia sophia
21/9: mateu mateo matthew
22/9: maurici mauricio maurice
23/9: tecla
24/9: merce mercedes
26/9: cosme damia damian
29/9: miquel miguel michael micaela gabriel gabriela rafel rafael rafaela raphael
30/9: jeroni jeronimo jerome
4/10: francesc francisco francis paco cesc quico
6/10: bru bruno
7/10: roser rosario sergi sergio
12/10: pilar
13/10: eduard eduardo edward
15/10: teresa theresa
18/10: lluc lucas luke
19/10: laura
20/10: irene
21/10: ursula
3/11: silvia sylvia
4/11: carles carlos charles carla carlota carolina
11/11: marti martin
15/11: albert alberto alberta
16/11: gertrudis
22/11: cecilia
23/11: climent clemente clement
30/11: andreu andres andrew andrea
3/12: xavier javier
4/12: barbara
6/12: nicolau nicolas nicholas
7/12: ambros ambrosio ambrose
8/12: concepcio concepcion conxita concha immaculada inmaculada
13/12: llucia lucia lucy
18/12: esperanca esperanza
24/12: adela
26/12: esteve esteban stephen estefania
29/12: david
31/12: silvestre`.split("\n").forEach(l => {
    const [d, n] = l.split(": ");
    n.split(" ").forEach(x => { SANTS[x] = d.split("|").map(z => { const [a, b] = z.split("/").map(Number); return { d: a, m: b }; }); });
  });
  const SALTA = new Set(["la", "el", "l", "en", "na", "avi", "avia", "iaia", "iaio", "padri", "padrina", "tiet", "tieta", "tia", "tio", "oncle", "abuelo", "abuela", "grandma", "grandpa", "aunt", "uncle"]);
  function sants(nom) { // primer nom conegut, saltant-se articles i tractaments
    const p = pla(nom).split(/[\s\-]+/).filter(x => x && !SALTA.has(x));
    return p.length && Object.prototype.hasOwnProperty.call(SANTS, p[0]) ? SANTS[p[0]] : [];
  }

  /* ---------- frases per pensar: tres per mes, originals, alineades en els tres idiomes ---------- */
  const FRASES = {
    ca: `Un any nou és una pàgina en blanc: què hi voldries escriure?
No cal fer-ho tot avui. N'hi ha prou amb començar.
El fred de fora fa més dolça la companyia de dins.
Estimar també és seure una estona al costat d'algú.
A qui faries somriure avui amb una trucada?
Les coses petites, fetes amb afecte, es fan grans.
Tot el que floreix ha necessitat temps.
Què ha brotat dins teu aquest hivern?
Obre la finestra: el dia també t'espera a tu.
Un llibre, una rosa, una conversa: què regalaries avui?
Després de la pluja, la terra fa més bona olor.
Escoltar bé algú és una manera de dir-li que l'estimes.
Atura't un moment: quina cosa bonica tens a prop?
Cuidar un jardí i cuidar una amistat s'assemblen molt.
Dona les gràcies a algú que no s'ho esperi.
La llum més llarga de l'any també és per a tu.
Quin record d'estiu et fa somriure encara?
Compartir taula és una de les formes més antigues d'estimar.
Descansar no és perdre el temps: és recuperar-lo.
A l'ombra d'un arbre, les presses semblen més petites.
Quina cosa t'agradaria fer per primera vegada?
Mira el cel una estona: no cal res més.
El millor del viatge sovint és amb qui el fas.
Una bona conversa no té mai pressa.
Sempre s'és a temps d'aprendre una cosa nova.
Què t'agradaria ensenyar a algú més jove?
Cada dia és una petita oportunitat de tornar a començar.
Els arbres ens ensenyen que deixar anar també és bonic.
Què pots deixar anar avui per caminar més lleuger?
Les mans que han treballat molt expliquen moltes històries.
Les persones que hem estimat continuen caminant amb nosaltres.
Una manta, una sopa calenta i algú amb qui parlar: quina riquesa.
Quina història de família no t'agradaria que es perdés?
El millor regal és el temps que passem junts.
De tot el que has viscut aquest any, què guardaries?
Encén un llum: sempre hi ha algú que el veurà de lluny.`,
    es: `Un año nuevo es una página en blanco: ¿qué querrías escribir en ella?
No hace falta hacerlo todo hoy. Basta con empezar.
El frío de fuera hace más dulce la compañía de dentro.
Querer también es sentarse un rato al lado de alguien.
¿A quién harías sonreír hoy con una llamada?
Las cosas pequeñas, hechas con cariño, se hacen grandes.
Todo lo que florece ha necesitado tiempo.
¿Qué ha brotado dentro de ti este invierno?
Abre la ventana: el día también te espera a ti.
Un libro, una rosa, una conversación: ¿qué regalarías hoy?
Después de la lluvia, la tierra huele mejor.
Escuchar bien a alguien es una manera de decirle que le quieres.
Detente un momento: ¿qué cosa bonita tienes cerca?
Cuidar un jardín y cuidar una amistad se parecen mucho.
Da las gracias a alguien que no se lo espere.
La luz más larga del año también es para ti.
¿Qué recuerdo de verano te hace sonreír todavía?
Compartir mesa es una de las formas más antiguas de querer.
Descansar no es perder el tiempo: es recuperarlo.
A la sombra de un árbol, las prisas parecen más pequeñas.
¿Qué te gustaría hacer por primera vez?
Mira el cielo un rato: no hace falta nada más.
Lo mejor del viaje suele ser con quién lo haces.
Una buena conversación nunca tiene prisa.
Siempre se está a tiempo de aprender algo nuevo.
¿Qué te gustaría enseñar a alguien más joven?
Cada día es una pequeña oportunidad de volver a empezar.
Los árboles nos enseñan que soltar también es bonito.
¿Qué puedes soltar hoy para caminar más ligero?
Las manos que han trabajado mucho cuentan muchas historias.
Las personas que hemos querido siguen caminando con nosotros.
Una manta, una sopa caliente y alguien con quien hablar: qué riqueza.
¿Qué historia de familia no te gustaría que se perdiera?
El mejor regalo es el tiempo que pasamos juntos.
De todo lo que has vivido este año, ¿qué guardarías?
Enciende una luz: siempre hay alguien que la verá de lejos.`,
    en: `A new year is a blank page: what would you like to write on it?
You don't have to do it all today. Starting is enough.
The cold outside makes the company inside all the sweeter.
Loving someone can be as simple as sitting beside them for a while.
Who could you make smile today with a phone call?
Small things done with love become big things.
Everything that blooms has needed time.
What has been growing inside you this winter?
Open the window: the day is waiting for you, too.
A book, a rose, a conversation: what would you give today?
After the rain, the earth smells sweeter.
Listening well is a way of saying “I love you”.
Stop for a moment: what beautiful thing is close to you?
Tending a garden and tending a friendship are much alike.
Say thank you to someone who isn't expecting it.
The longest light of the year is for you, too.
Which summer memory still makes you smile?
Sharing a table is one of the oldest ways of loving.
Resting is not losing time: it is getting it back.
In the shade of a tree, hurry seems smaller.
What would you like to do for the first time?
Look at the sky for a while: nothing else is needed.
The best part of a journey is often who you share it with.
A good conversation is never in a hurry.
It is never too late to learn something new.
What would you like to teach someone younger?
Every day is a small chance to begin again.
Trees teach us that letting go can be beautiful, too.
What could you let go of today, to walk more lightly?
Hands that have worked hard have many stories to tell.
The people we have loved keep walking beside us.
A blanket, some hot soup and someone to talk to: what riches.
Which family story would you hate to see lost?
The best gift is the time we spend together.
Of everything you have lived this year, what would you keep?
Light a lamp: someone far away will always see it.`
  };
  for (const l in FRASES) FRASES[l] = FRASES[l].split("\n");

  /* ---------- dates escrites: 12/3/1946, 12-3, 12 de març de 1946, 12 March ---------- */
  const DIES_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const valida = (d, m) => m >= 1 && m <= 12 && d >= 1 && d <= DIES_MES[m - 1];
  function data(s) {
    s = pla(s); if (!s) return null;
    let d, m, y;
    const n = s.match(/^(\d{1,2})\s*[\/\-\s]\s*(\d{1,2})(?:\s*[\/\-\s]\s*(\d{4}))?$/);
    if (n) { d = +n[1]; m = +n[2]; y = n[3] ? +n[3] : null; }
    else {
      for (const w of s.match(/[a-z]{3,}/g) || []) for (const l in TXT) { const i = TXT[l].mesos.findIndex(x => pla(x).startsWith(w)); if (i >= 0 && !m) m = i + 1; }
      d = +(s.match(/\b\d{1,2}\b/) || [0])[0]; y = +(s.match(/\b\d{4}\b/) || [0])[0] || null;
    }
    return valida(d, m) ? { d, m, y } : null;
  }

  /* ---------- icones ---------- */
  const ICONES = {
    pastis: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400"><g stroke-linejoin="round" stroke-linecap="round"><path d="M50 4c7 8 8 12 8 15a8 8 0 0 1-16 0c0-3 1-7 8-15z" fill="#f6a81c"/><path d="M50 13c3 4 3.600 5 3.600 7a3.600 3.600 0 0 1-7.200 0c0-2 .6-3 3.600-7z" fill="#fff0a8"/><rect x="46" y="28" width="8" height="19" rx="2" fill="#4f8fd0"/><rect x="24" y="45" width="52" height="24" rx="6" fill="#f3b6c4"/><path d="M24 53v-3q0-6 6-6h40q6 0 6 6v3q-4.300 8-8.700 0-4.300 8-8.600 0-4.400 8-8.700 0-4.300 8-8.700 0-4.300 8-8.600 0-4.400 8-8.700 0z" fill="#fff" stroke="#d9809a" stroke-width="1.500"/><rect x="12" y="66" width="76" height="25" rx="6" fill="#c9764a"/><path d="M12 75v-4q0-6 6-6h64q6 0 6 6v4q-5 9-9.500 0-4.800 9-9.500 0-4.800 9-9.500 0-4.700 9-9.500 0-4.800 9-9.500 0-4.800 9-9.500 0-4.700 9-9.500 0-4.500 9-9.500 0z" fill="#fff3e4" stroke="#a65a33" stroke-width="1.500"/><rect x="5" y="90" width="90" height="6" rx="3" fill="#8b97a8"/></g></svg>`,
    angel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400"><g stroke-linejoin="round" stroke-linecap="round"><path d="M44 58C30 34 8 34 5 46c-2 9 5 12 5 12s-4 9 5 13c0 0 0 9 11 8 9-1 15-8 18-21z" fill="#dcebfb" stroke="#7da7d6" stroke-width="2.500"/><path d="M56 58c14-24 36-24 39-12 2 9-5 12-5 12s4 9-5 13c0 0 0 9-11 8-9-1-15-8-18-21z" fill="#dcebfb" stroke="#7da7d6" stroke-width="2.500"/><path d="M50 50c-12 0-17 22-21 42q21 8 42 0C67 72 62 50 50 50z" fill="#fff" stroke="#7da7d6" stroke-width="2.500"/><circle cx="50" cy="36" r="17" fill="#f6cfae"/><path d="M33 36c-2-15 8-20 17-20s19 5 17 20c-4-3-6-7-7-11-7 5-18 6-22 4-1 3-3 5-5 7z" fill="#a8703c"/><circle cx="44" cy="37" r="2" fill="#3a2a20"/><circle cx="56" cy="37" r="2" fill="#3a2a20"/><path d="M45 43.500q5 4.500 10 0" fill="none" stroke="#a0463a" stroke-width="2.200"/><ellipse cx="50" cy="8" rx="16" ry="5" fill="none" stroke="#f2b632" stroke-width="4"/><path d="M50 74c-3-5-10-3-8 3 1 3 8 7 8 7s7-4 8-7c2-6-5-8-8-3z" fill="#e58a9b"/></g></svg>`
  };
  return { TXT, FRASES, festius, sants, data, valida, pla, pasqua, ICONES };
})();
