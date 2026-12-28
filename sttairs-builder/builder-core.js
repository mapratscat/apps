/* STTAIRS Moodle Module Builder · motor (navegador i Node).
 * Word (plantilla oficial) -> estructura revisable -> còpia de seguretat Moodle (.mbz) + informes Word.
 * Requereix: JSZip (lectura del .docx i escriptura dels informes), DOMParser, CompressionStream, crypto.subtle.
 */
(function (root) {
  "use strict";

  const PATHWAYS = {
    A: { id: "A", title: "AI Literacy", verb: "Entendre", accent: "#007AC3", background: "#F1F7FB",
      modules: ["Fundamentals of AI and its Functioning", "AI Tool Typologies", "Interaction with AI: Prompt Engineering",
        "Quality, Verification and Biases", "Social and Educational Impact of AI"] },
    B: { id: "B", title: "Pedagogy with AI", verb: "Ensenyar", accent: "#2E7D32", background: "#F2F8F1",
      modules: ["AI for Inclusive, Personalized and Human-Centred Learning", "Optimizing Teaching and Planning with AI",
        "Using AI as Teacher Assistant and Dialogic Tutor", "Re-thinking Assessment and Feedback in the Age of AI",
        "Designing, Creating and Implementing Pedagogical Activities with AI"] },
    C: { id: "C", title: "Ethics and Responsible Use of AI", verb: "Liderar", accent: "#B35A00", background: "#FDF4EC",
      modules: ["Ethical Principles and the Instructor’s Role", "Data Protection and Privacy Awareness",
        "Equity, Inclusion and Bias Prevention", "Academic Integrity and Authorship",
        "Digital Well-being and Technological Sustainability"] },
  };

  const ICONS = root.STTB_ICONS || (typeof require !== "undefined" ? require("./icons.js") : {});
  const NULL = "$@NULL@$";
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const escAttr = s => esc(s).replace(/"/g, "&quot;");
  const kids = (el, name) => Array.from(el ? el.childNodes : []).filter(n => n.nodeType === 1 && (!name || n.nodeName === name));
  const kid = (el, name) => kids(el, name)[0] || null;
  const desc = (el, name) => (el ? Array.from(el.getElementsByTagName(name)) : []);
  const attr = (el, name) => (el ? el.getAttribute(name) : null);
  const onVal = el => el && !["0", "false", "off"].includes(attr(el, "w:val"));

  // ------------------------------------------------------------------ Word
  async function parseDocx(buffer, JSZip) {
    const zip = await JSZip.loadAsync(buffer);
    const read = async p => (zip.file(p) ? zip.file(p).async("string") : null);
    const parse = s => new DOMParser().parseFromString(s, "application/xml");
    const docXml = parse(await read("word/document.xml"));
    const stylesXml = parse((await read("word/styles.xml")) || "<w:styles xmlns:w='x'/>");
    const numXml = (await read("word/numbering.xml")) ? parse(await read("word/numbering.xml")) : null;
    const relsXml = parse((await read("word/_rels/document.xml.rels")) || "<Relationships/>");

    const styles = {};
    for (const s of desc(stylesXml, "w:style")) {
      const ppr = kid(s, "w:pPr");
      styles[attr(s, "w:styleId")] = { name: (attr(kid(s, "w:name"), "w:val") || "").toLowerCase(), numPr: ppr ? kid(ppr, "w:numPr") : null };
    }
    const rels = {};
    for (const r of desc(relsXml, "Relationship")) rels[attr(r, "Id")] = { target: attr(r, "Target"), mode: attr(r, "TargetMode") };
    const numFmt = {};
    if (numXml) {
      const abs = {};
      for (const a of desc(numXml, "w:abstractNum")) {
        const lvl = kid(a, "w:lvl");
        abs[attr(a, "w:abstractNumId")] = lvl && kid(lvl, "w:numFmt") ? attr(kid(lvl, "w:numFmt"), "w:val") : "bullet";
      }
      for (const n of desc(numXml, "w:num")) numFmt[attr(n, "w:numId")] = abs[attr(kid(n, "w:abstractNumId"), "w:val")] || "bullet";
    }

    const meta = {}, blocks = [], report = [], assistant = [], media = {};
    let block = null, resource = null, excl = null, openList = null, imgCount = 0;

    const styleOf = p => { const ppr = kid(p, "w:pPr"); const ps = ppr && kid(ppr, "w:pStyle"); return ps ? attr(ps, "w:val") : "Normal"; };
    const kindOf = p => {
      const sid = styleOf(p), name = (styles[sid] || {}).name || "";
      const h = { "heading 1": 1, "heading 2": 2, "heading 3": 3 }[name];
      if (h) return [h, "heading"];
      if (/^STTProd[123]$/.test(sid)) return [+sid.slice(-1), "prod"];
      if (sid === "STTActividad") return [2, "activity"];
      if (sid === "STTAsistente") return [1, "assistant"];
      if (sid === "STTNota") return [null, "note"];
      return [null, null];
    };
    const textOf = el => desc(el, "w:t").map(t => t.textContent).join("").trim();
    const pos = () => (block ? block.title : "(inici)") + (resource ? " › " + resource.title : "");

    async function runHtml(r) {
      let out = "";
      for (const c of kids(r)) {
        if (c.nodeName === "w:t") out += esc(c.textContent);
        else if (c.nodeName === "w:tab") out += " ";
        else if (c.nodeName === "w:br" || c.nodeName === "w:cr") out += "<br>";
        else if (c.nodeName === "w:drawing") out += await imageHtml(c);
      }
      if (!out.trim() || out.startsWith("{{img:")) return out;
      const rpr = kid(r, "w:rPr");
      if (rpr && onVal(kid(rpr, "w:b"))) out = `<strong>${out}</strong>`;
      if (rpr && onVal(kid(rpr, "w:i"))) out = `<em>${out}</em>`;
      return out;
    }
    async function imageHtml(drawing) {
      const blip = desc(drawing, "a:blip")[0];
      const rid = blip && (attr(blip, "r:embed") || attr(blip, "r:link"));
      const rel = rid && rels[rid];
      if (!rel || rel.mode === "External") return "";
      const path = "word/" + rel.target.replace(/^\/?word\//, "").replace(/^\.\//, "");
      const f = zip.file(path);
      if (!f) return "";
      const pr = desc(drawing, "wp:docPr")[0];
      const alt = (attr(pr, "descr") || attr(pr, "title") || "").trim();
      const ext = (path.split(".").pop() || "png").toLowerCase();
      const ref = `img${++imgCount}`;
      media[ref] = { name: `${ref}.${ext}`, data: await f.async("uint8array"), alt };
      if (!alt) report.push({ kind: "aviso", title: `Imatge sense text alternatiu (${ref}.${ext})`, pos: pos(), items: [] });
      return `{{img:${ref}}}`;
    }
    async function parHtml(p) {
      let out = "";
      for (const c of kids(p)) {
        if (c.nodeName === "w:r") out += await runHtml(c);
        else if (c.nodeName === "w:hyperlink") {
          const rel = rels[attr(c, "r:id")];
          let inner = ""; for (const r of desc(c, "w:r")) inner += await runHtml(r);
          out += rel && /^https?:/i.test(rel.target) ? `<a href="${escAttr(rel.target)}">${inner}</a>` : inner;
        } else if (c.nodeName === "w:ins" || c.nodeName === "w:smartTag" || c.nodeName === "w:fldSimple") {
          for (const r of desc(c, "w:r")) out += await runHtml(r);
        }
      }
      out = out.trim();
      if (!out.includes("<a ")) out = out.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>');
      return out;
    }
    const listKind = p => {
      const ppr = kid(p, "w:pPr");
      let np = ppr && kid(ppr, "w:numPr");
      const st = styles[styleOf(p)] || {};
      if (!np) np = st.numPr;
      if (!np) return st.name === "list bullet" ? "ul" : null;
      const id = attr(kid(np, "w:numId"), "w:val");
      if (id === "0") return null;
      return (numFmt[id] || "bullet") === "bullet" ? "ul" : "ol";
    };
    async function tableHtml(tbl) {
      const rows = kids(tbl, "w:tr");
      let h = "";
      for (let i = 0; i < rows.length; i++) {
        let cells = "";
        for (const tc of kids(rows[i], "w:tc")) {
          const tcPr = kid(tc, "w:tcPr");
          const span = tcPr && kid(tcPr, "w:gridSpan") ? +attr(kid(tcPr, "w:gridSpan"), "w:val") : 1;
          const parts = [];
          for (const p of kids(tc, "w:p")) { const x = await parHtml(p); if (x) parts.push(x); }
          const tag = i === 0 ? "th" : "td";
          cells += `<${tag}${i === 0 ? ' scope="col"' : ""}${span > 1 ? ` colspan="${span}"` : ""}>${parts.join("<br>")}</${tag}>`;
        }
        h += `<tr>${cells}</tr>`;
        if (i === 0) h = `<thead>${h}</thead><tbody>`;
      }
      return `<table class="table sttairs-table">${h}</tbody></table>`;
    }
    const tableRows = tbl => kids(tbl, "w:tr").map(tr => kids(tr, "w:tc").map(tc => kids(tc, "w:p").map(textOf).filter(Boolean).join(" ")));

    const target = () => (resource ? (resource.chapters.length ? resource.chapters[resource.chapters.length - 1].html : resource.intro) : null);
    const flushList = () => { if (openList) { openList.tgt.push(`<${openList.tag}>` + openList.items.map(x => `<li>${x}</li>`).join("") + `</${openList.tag}>`); openList = null; } };

    const body = kid(docXml.documentElement, "w:body");
    const flat = [];
    (function walk(el) { for (const c of kids(el)) { if (c.nodeName === "w:sdt") walk(kid(c, "w:sdtContent")); else flat.push(c); } })(body);

    for (const el of flat) {
      if (el.nodeName === "w:p") {
        const text = textOf(el);
        const [lvl, kind] = kindOf(el);
        if (lvl !== null) {
          flushList();
          if (excl && lvl > excl.level) { excl.items.push(["h", lvl, text]); continue; }
          excl = null;
          if (kind === "prod" || kind === "activity" || kind === "assistant") {
            excl = { level: lvl, kind, title: text, items: [], pos: pos(), after: resource ? resource.title : null, block: block ? block.title : "" };
            (kind === "assistant" ? assistant : report).push(excl);
            if (kind === "activity") resource = null;
            continue;
          }
          if (lvl === 1) { block = { title: text, resources: [] }; blocks.push(block); resource = null; }
          else if (lvl === 2) {
            if (!block) { block = { title: "", resources: [] }; blocks.push(block); }
            resource = { id: `r${blocks.length}_${block.resources.length + 1}`, title: text, intro: [], chapters: [], images: [] };
            block.resources.push(resource);
          } else if (lvl === 3) {
            if (!resource) { report.push({ kind: "aviso", title: `Títol 3 «${text}» fora d'un recurs: no es publica`, pos: pos(), items: [] }); continue; }
            resource.chapters.push({ title: text, html: [] });
          }
          continue;
        }
        if (excl) { if (text) excl.items.push(["p", 0, text]); continue; }
        if (kind === "note") { flushList(); report.push({ kind: "nota", title: text, pos: pos(), items: [] }); continue; }
        const tgt = target();
        const hasImg = desc(el, "w:drawing").length > 0;
        if (!text && !hasImg) continue;
        if (!tgt) {
          if (blocks.length) report.push({ kind: "aviso", title: `Text fora d'un recurs, no es publica: «${text.slice(0, 80)}»`, pos: pos(), items: [] });
          continue;
        }
        const before = Object.keys(media).length;
        const html = await parHtml(el);
        Object.keys(media).slice(before).forEach(k => resource.images.push(k));
        const lk = listKind(el);
        if (lk) {
          if (openList && openList.tag === lk && openList.tgt === tgt) openList.items.push(html);
          else { flushList(); openList = { tag: lk, items: [html], tgt }; }
        } else { flushList(); tgt.push(`<p>${html}</p>`); }
      } else if (el.nodeName === "w:tbl") {
        flushList();
        const rows = tableRows(el);
        if (excl && excl.kind === "prod" && rows.length && (rows[0][0] || "").trim().toLowerCase().match(/^(campo|camp|field)$/)) {
          for (const r of rows.slice(1)) meta[r[0]] = r[1];
          continue;
        }
        if (excl) { excl.items.push(["t", 0, rows]); continue; }
        const tgt = target();
        if (!tgt) { report.push({ kind: "aviso", title: "Taula fora d'un recurs, no es publica", pos: pos(), items: [] }); continue; }
        tgt.push(await tableHtml(el));
      }
    }
    flushList();
    for (const b of blocks) for (const r of b.resources) {
      r.type = r.chapters.length >= 3 ? "book" : "page";
      r.include = true;
    }
    const pw = ((meta["Pathway"] || "").trim()[0] || "").toUpperCase();
    const mod = parseInt((meta["Módulo"] || meta["Mòdul"] || meta["Module"] || "").replace(/\D/g, ""), 10);
    return { meta, blocks, report, assistant, media, pathway: PATHWAYS[pw] ? pw : "", module: mod >= 1 && mod <= 5 ? mod : 0 };
  }

  // ------------------------------------------------------------------ vídeo
  // Idioma de la fitxa del mòdul (codi de dues lletres, o "" si no hi és)
  const metaLang = parsed => (parsed.meta["Idioma"] || parsed.meta["Llengua"] || parsed.meta["Language"] || "").trim().slice(0, 2).toLowerCase();
  const VIDEO_RX = /v[íi]deo/i;
  const SCRIPT_RX = /gui[oóó]n|gui[oó]\b|guió|locuci|transcrip|script|narraci/i;
  const plainText = h => h.replace(/<br>/g, "\n").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&").trim();

  function findVideo(parsed) {
    for (const [bi, b] of parsed.blocks.entries()) for (const [ri, r] of b.resources.entries()) if (VIDEO_RX.test(r.title)) return [bi, ri];
    return null;
  }
  function videoScript(r) {
    const ch = r.chapters.find(c => SCRIPT_RX.test(c.title));
    const html = ch ? ch.html : r.intro;
    return html.map(plainText).map(t => t.replace(/^[«"“]+|[»"”]+$/g, "").trim()).filter(t => t && !/^https?:\/\//.test(t));
  }
  function videoKit(parsed, pathwayId, moduleNum, r) {
    const pw = PATHWAYS[pathwayId];
    return { meta: { pathway: `Pathway ${pw.id} · ${pw.title}`, moduleShort: `M${moduleNum}`, module: pw.modules[moduleNum - 1],
      lang: metaLang(parsed),
      source: "STTAIRS Module Builder" },
      video: { title: r.title, transcript: videoScript(r), slides: [] } };
  }

  // ------------------------------------------------------------------ spec
  // Textos que afegeix el Builder, en l'idioma del mòdul (en, es, ca; per defecte, es)
  const T = {
    en: { modules: "modules", here: "you are here", stage: (n, t) => `Stage ${n} of 4${t ? " · " + t + " min" : ""}`,
      blocks: { start: ["Get your bearings", "What you will learn and how the module is organized"], case: ["Meet the case", "The professional situation that runs through the module"],
        explore: ["Understand the challenge"], contrast: ["Analyse and decide"], design: ["Design a response"], integrate: ["Evaluate and transfer"], close: ["Wrap up", "Closing and sources of the module"] },
      kinds: { content: "Key content", case: "Case", map: "Overview", video: "Video", reading: "Before you start", table: "Reference table", rubric: "Rubric", criteria: "Criteria", ai: "Optional AI support", template: "Template", outcomes: "Learning outcomes", references: "References" } },
    es: { modules: "módulos", here: "estás aquí", stage: (n, t) => `Etapa ${n} de 4${t ? " · " + t + " min" : ""}`,
      blocks: { start: ["Sitúate", "Qué aprenderás y cómo se organiza el módulo"], case: ["Conoce el caso", "La situación profesional que recorre el módulo"],
        explore: ["Comprender el reto"], contrast: ["Analizar y decidir"], design: ["Diseñar una respuesta"], integrate: ["Valorar y transferir"], close: ["Para terminar", "Cierre y fuentes del módulo"] },
      kinds: { content: "Contenido clave", case: "Caso", map: "Visión general", video: "Vídeo", reading: "Antes de empezar", table: "Tabla de consulta", rubric: "Rúbrica", criteria: "Criterios", ai: "Apoyo opcional de la IA", template: "Plantilla", outcomes: "Resultados de aprendizaje", references: "Referencias" } },
    ca: { modules: "mòduls", here: "ets aquí", stage: (n, t) => `Etapa ${n} de 4${t ? " · " + t + " min" : ""}`,
      blocks: { start: ["Situa't", "Què aprendràs i com s'organitza el mòdul"], case: ["Coneix el cas", "La situació professional que recorre el mòdul"],
        explore: ["Comprendre el repte"], contrast: ["Analitzar i decidir"], design: ["Dissenyar una resposta"], integrate: ["Valorar i transferir"], close: ["Per acabar", "Tancament i fonts del mòdul"] },
      kinds: { content: "Contingut clau", case: "Cas", map: "Visió general", video: "Vídeo", reading: "Abans de començar", table: "Taula de consulta", rubric: "Rúbrica", criteria: "Criteris", ai: "Suport opcional de la IA", template: "Plantilla", outcomes: "Resultats d'aprenentatge", references: "Referències" } },
  };
  const tr = parsed => T[metaLang(parsed)] || T.es;

  function compassHtml(pw, current, t = T.es) {
    const items = pw.modules.map((m, i) => i + 1 === current
      ? `<li><strong>M${i + 1} · ${esc(m)}</strong> — <em>${t.here}</em></li>` : `<li>M${i + 1} · ${esc(m)}</li>`).join("");
    return `<div class="sttairs-compass sttairs-pathway-${pw.id.toLowerCase()}" style="border-left: 6px solid ${pw.accent}; background-color: ${pw.background}; padding: 12px 16px; color: #12263A;">` +
      `<p><strong>Pathway ${pw.id} · ${esc(pw.title)}</strong> · 5 ${t.modules} · 25 h</p><ol class="sttairs-compass-list">${items}</ol></div>`;
  }

  // ---------- capçaleres visuals: una icona per a cada bloc i per a cada tipus de contingut.
  // La icona és decorativa (alt buit): el significat sempre va escrit al costat.
  const STAGES = ["explore", "contrast", "design", "integrate"];
  const ico = (name, size) => `{{ico:${name}:${size}}}`;
  function blockKind(title) {
    const m = title.match(/(?:etapa|fase|stage|phase)\s*(\d)/i);
    if (m && STAGES[m[1] - 1]) return STAGES[m[1] - 1];
    if (/presentaci|presentation|introducc|introduction|benvingu|bienveni|welcome/i.test(title)) return "start";
    if (/situaci|situation|\bcaso?\b|\bcase\b/i.test(title)) return "case";
    if (/cierre|tancament|conclusi|closing|wrap/i.test(title)) return "close";
    return null;
  }
  function contentKind(title, html) {
    const AI = /\b(?:IA|AI)\b/;
    if (/^\W*(?:contenido|contingut|content)\s*\d/i.test(title)) return "content";
    if (VIDEO_RX.test(title)) return "video";
    if (/r[uú]bric/i.test(title)) return "rubric";
    if (/referenc|referènc|bibliograf/i.test(title)) return "references";
    if (/plantilla|template/i.test(title)) return "template";
    if (AI.test(title) && /interacci|interaction|apoyo|ayuda|suport|ajuda|support/i.test(title)) return "ai";
    if (/resultados|resultats|outcomes/i.test(title)) return "outcomes";
    if (/antes de empezar|abans de comen|before you start|lecturas|lectures|readings/i.test(title)) return "reading";
    if (/d[oó]nde estamos|on som|where we are|\bmapa?\b/i.test(title)) return "map";
    if (/<table/.test(html)) return "table";
    if (/\b(?:caso?|case)\b/i.test(title)) return "case";
    if (/criteri/i.test(title)) return "criteria";
    return "content";
  }
  function bannerItem(b, pw, t) {
    const k = blockKind(b.title);
    if (!k) return null;
    const n = STAGES.indexOf(k) + 1, [head, sub] = t.blocks[k];
    const min = (b.title.match(/(\d+)\s*min/i) || [])[1];
    const small = n ? t.stage(n, min) : sub;
    const steps = n ? `<div class="sttairs-steps" aria-hidden="true" style="margin-top: 8px; line-height: 6px;">` + STAGES.map((_, i) =>
      `<span style="display: inline-block; width: 44px; height: 6px; margin-right: 6px; border-radius: 3px; background-color: ${i < n ? pw.accent : "#C9D3DC"};">&nbsp;</span>`).join("") + "</div>" : "";
    return { type: "label", name: `${head}${n ? " · " + small : ""}`, html:
      `<div class="sttairs-banner sttairs-banner-${k} sttairs-pathway-${pw.id.toLowerCase()}" style="display: flex; align-items: center; gap: 16px; border-left: 6px solid ${pw.accent}; background-color: ${pw.background}; padding: 14px 16px; color: #12263A;">` +
      `<div style="flex: none; width: 64px; height: 64px; border-radius: 50%; border: 3px solid ${pw.accent}; background-color: #FFFFFF; text-align: center; line-height: 54px;">${ico(k, 36)}</div>` +
      `<div><div style="font-size: 1.25em; font-weight: 700; line-height: 1.25;">${esc(head)}</div><div>${esc(small)}</div>${steps}</div></div>` };
  }
  const tagHtml = (k, pw, t) => `<p class="sttairs-tag sttairs-tag-${k}" style="margin: 0 0 16px;"><span style="display: inline-block; padding: 5px 14px 5px 10px; border: 1px solid ${pw.accent}; border-radius: 99px; background-color: ${pw.background}; color: #12263A; font-weight: 600;">${ico(k, 24)}&nbsp; ${esc(t.kinds[k])}</span></p>`;

  function resourceItem(r, pw, t, visual) {
    const intro = (r.video ? `{{video:${r.video}}}` : "") + r.intro.join("");
    if (r.type === "book") {
      const chapters = r.chapters.map(c => ({ title: c.title, html: c.html.join("") }));
      if (intro) { if (chapters.length) chapters[0].html = intro + chapters[0].html; else chapters.push({ title: r.title, html: intro }); }
      if (visual) for (const c of chapters) c.html = tagHtml(contentKind(c.title, c.html), pw, t) + c.html;
      return { type: "book", name: r.title, chapters };
    }
    const h3 = c => {
      const k = visual && !SCRIPT_RX.test(c.title) && contentKind(c.title, c.html.join(""));
      // Fons blanc: la icona és fosca i s'ha de veure també en el mode fosc
      return `<h3>${k ? `<span style="display: inline-block; margin-right: 10px; padding: 4px 6px; border: 1px solid ${pw.accent}; border-radius: 8px; background-color: ${pw.background}; line-height: 1;">${ico(k, 24)}</span>` : ""}${esc(c.title)}</h3>`;
    };
    const content = (visual ? tagHtml(contentKind(r.title, intro), pw, t) : "") + intro + r.chapters.map(c => h3(c) + c.html.join("")).join("");
    if (r.type === "label") return { type: "label", html: `<h4>${esc(r.title)}</h4>` + content };
    return { type: "page", name: r.title, html: content };
  }

  function buildSpec(parsed, pathwayId, moduleNum, opts = {}) {
    const pw = PATHWAYS[pathwayId], t = tr(parsed), visual = opts.visual !== false;
    const items = [];
    if (opts.compass !== false) items.push({ type: "label", html: compassHtml(pw, moduleNum, t) });
    for (const b of parsed.blocks) {
      const sub = b.resources.filter(r => r.include).map(r => resourceItem(r, pw, t, visual));
      const banner = visual && sub.length ? bannerItem(b, pw, t) : null;
      if (banner) sub.unshift(banner);
      if (opts.subsections === false) items.push(...sub);
      else items.push({ type: "subsection", name: b.title || "—", items: sub });
    }
    return {
      course: { fullname: `STTAIRS · Pathway ${pw.id} · M${moduleNum}`, shortname: `STTAIRS-${pw.id}-M${moduleNum}`, numsections: 5,
        lang: "" },
      pathway: { id: pw.id, cls: `sttairs-pathway-${pw.id.toLowerCase()}` },
      sections: [{ number: 0, items: [] }, { number: moduleNum, name: `M${moduleNum} · ${pw.modules[moduleNum - 1]}`, items }],
    };
  }

  // Vista prèvia: el mateix HTML que anirà al paquet, amb les icones incrustades
  const previewIcons = html => html.replace(/\{\{ico:(\w+):(\d+)\}\}/g, (m, n, s) => `<img src="data:image/png;base64,${ICONS[n] || ""}" alt="" width="${s}" height="${s}" style="vertical-align: middle;">`);

  // ------------------------------------------------------------------ .mbz
  const tag = (n, v, ind) => `${" ".repeat(ind)}<${n}>${v === NULL ? NULL : esc(v)}</${n}>`;
  async function sha1(u8) {
    const h = await crypto.subtle.digest("SHA-1", u8);
    return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  const EMPTY = {
    "filters.xml": "<filters>\n  <filter_actives>\n  </filter_actives>\n  <filter_configs>\n  </filter_configs>\n</filters>",
    "roles.xml": "<roles>\n  <role_overrides>\n  </role_overrides>\n  <role_assignments>\n  </role_assignments>\n</roles>",
    "grades.xml": "<activity_gradebook>\n  <grade_items>\n  </grade_items>\n  <grade_letters>\n  </grade_letters>\n</activity_gradebook>",
    "competencies.xml": "<course_module_competencies>\n  <competencies>\n  </competencies>\n</course_module_competencies>",
    "calendar.xml": "<events>\n</events>",
    "grade_history.xml": "<grade_history>\n  <grade_grades>\n  </grade_grades>\n</grade_history>",
  };
  const DECL = '<?xml version="1.0" encoding="UTF-8"?>\n';

  async function buildMbz(spec, parsed, template, now = Math.floor(Date.now() / 1000)) {
    const enc = new TextEncoder();
    const files = new Map();
    const put = (p, xml) => files.set(p, enc.encode(DECL + xml));
    const ids = { ctx: 900000, cm: 800000, sec: 700000, inst: 600000, file: 500000, ch: 400000 };
    const next = k => ++ids[k];
    const fileRecs = [], blobs = new Map(), activities = [], sections = [], delegated = [];
    const version = template.info.backup_version;
    const cls = spec.pathway.cls;
    let inSub = false;

    async function addFile(ctx, comp, area, itemid, name, data) {
      const out = [];
      const h = await sha1(data);
      blobs.set(h, data);
      for (const [fname, hash, size] of [[name, h, data.length], [".", "da39a3ee5e6b4b0d3255bfef95601890afd80709", 0]]) {
        if (fileRecs.some(r => r.ctx === ctx && r.comp === comp && r.area === area && r.itemid === itemid && r.name === fname)) continue;
        const id = next("file");
        fileRecs.push({ id, hash, ctx, comp, area, itemid, name: fname, size, mime: fname === "." ? null : mimeOf(fname) });
        out.push(id);
      }
      return out;
    }
    const mimeOf = n => ({ png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", mp4: "video/mp4", webm: "video/webm", vtt: "text/vtt" })[n.split(".").pop().toLowerCase()] || "application/octet-stream";

    async function resolveImages(html, ctx, comp, area, itemid) {
      const fids = [];
      const refs = [...html.matchAll(/\{\{img:(img\d+)\}\}/g)].map(m => m[1]);
      for (const ref of refs) {
        const m = parsed.media[ref];
        if (!m) { html = html.replace(`{{img:${ref}}}`, ""); continue; }
        fids.push(...await addFile(ctx, comp, area, itemid, m.name, m.data));
        html = html.replace(`{{img:${ref}}}`, `<img class="img-fluid" src="@@PLUGINFILE@@/${encodeURIComponent(m.name)}" alt="${escAttr(m.alt)}">`);
      }
      for (const [tok, n, size] of [...html.matchAll(/\{\{ico:(\w+):(\d+)\}\}/g)]) {
        if (!ICONS[n]) { html = html.replace(tok, ""); continue; }
        const name = `sttairs-icon-${n}.png`;
        fids.push(...await addFile(ctx, comp, area, itemid, name, Uint8Array.from(atob(ICONS[n]), c => c.charCodeAt(0))));
        html = html.replace(tok, `<img src="@@PLUGINFILE@@/${name}" alt="" role="presentation" width="${size}" height="${size}" style="vertical-align: middle;">`);
      }
      for (const m2 of [...html.matchAll(/\{\{video:([\w-]+)\}\}/g)]) {
        const v = parsed.media[m2[1]];
        if (!v) { html = html.replace(m2[0], ""); continue; }
        fids.push(...await addFile(ctx, comp, area, itemid, v.name, v.data));
        let track = "";
        if (v.vtt && parsed.media[v.vtt]) {
          const t = parsed.media[v.vtt];
          fids.push(...await addFile(ctx, comp, area, itemid, t.name, t.data));
          track = `<track kind="captions" src="@@PLUGINFILE@@/${encodeURIComponent(t.name)}" srclang="${escAttr(v.lang || "es")}" label="${escAttr(v.langLabel || "Subtítulos")}" default>`;
        }
        html = html.replace(m2[0], `<div class="sttairs-video"><video controls preload="metadata" width="1280" height="720" style="max-width:100%;height:auto">` +
          `<source src="@@PLUGINFILE@@/${encodeURIComponent(v.name)}" type="video/mp4">${track}</video></div>`);
      }
      return [html, fids];
    }
    const wrap = html => `<div class="sttairs-content ${cls}">${html}</div>`;

    function moduleXml(cm, mod, secid, secnum, completion) {
      return [`<module id="${cm}" version="${version}">`, tag("modulename", mod, 2), tag("sectionid", secid, 2), tag("sectionnumber", secnum, 2),
        tag("idnumber", "", 2), tag("added", now, 2), tag("score", 0, 2), tag("indent", 0, 2), tag("visible", 1, 2),
        tag("visibleoncoursepage", 1, 2), tag("visibleold", 1, 2), tag("groupmode", 0, 2), tag("groupingid", 0, 2),
        tag("completion", completion ? 2 : 0, 2), `  <completiongradeitemnumber>${NULL}</completiongradeitemnumber>`,
        tag("completionpassgrade", 0, 2), tag("completionview", completion ? 1 : 0, 2), tag("completionexpected", 0, 2),
        `  <availability>${NULL}</availability>`, tag("showdescription", 0, 2), tag("downloadcontent", 1, 2), tag("lang", "", 2),
        `  <enableaitools>${NULL}</enableaitools>`, `  <enabledaiactions>${NULL}</enabledaiactions>`, "  <tags>\n  </tags>", "</module>"].join("\n");
    }
    function writeActivity(mod, cm, ctx, inst, secid, secnum, title, bodyXml, fids, completion) {
      const d = `activities/${mod}_${cm}`;
      put(`${d}/${mod}.xml`, `<activity id="${inst}" moduleid="${cm}" modulename="${mod}" contextid="${ctx}">\n  <${mod} id="${inst}">\n${bodyXml}\n  </${mod}>\n</activity>`);
      put(`${d}/module.xml`, moduleXml(cm, mod, secid, secnum, completion));
      put(`${d}/inforef.xml`, "<inforef>\n" + (fids.length ? "  <fileref>\n" + fids.map(i => `    <file>\n      <id>${i}</id>\n    </file>\n`).join("") + "  </fileref>\n" : "") + "</inforef>");
      for (const [n, x] of Object.entries(EMPTY)) put(`${d}/${n}`, x);
      activities.push({ cm, secid, mod, title, dir: d, inSub });
    }
    function writeSection(secid, num, name, summary, cms, component, itemid) {
      put(`sections/section_${secid}/section.xml`, [`<section id="${secid}">`, tag("number", num, 2),
        name ? tag("name", name, 2) : `  <name>${NULL}</name>`, tag("summary", summary || "", 2), tag("summaryformat", 1, 2),
        tag("sequence", cms.join(","), 2), tag("visible", 1, 2), `  <availabilityjson>${NULL}</availabilityjson>`,
        component ? tag("component", component, 2) : `  <component>${NULL}</component>`,
        itemid ? tag("itemid", itemid, 2) : `  <itemid>${NULL}</itemid>`, tag("timemodified", now, 2), "</section>"].join("\n"));
      put(`sections/section_${secid}/inforef.xml`, "<inforef>\n</inforef>");
    }

    async function addPage(it, secid, num) {
      const cm = next("cm"), ctx = next("ctx"), inst = next("inst");
      let [html, fids] = await resolveImages(it.html, ctx, "mod_page", "content", 0);
      const body = [tag("name", it.name, 4), tag("intro", "", 4), tag("introformat", 1, 4), tag("content", wrap(html), 4), tag("contentformat", 1, 4),
        tag("legacyfiles", 0, 4), `    <legacyfileslast>${NULL}</legacyfileslast>`, tag("display", 5, 4),
        tag("displayoptions", 'a:2:{s:10:"printintro";s:1:"0";s:17:"printlastmodified";s:1:"0";}', 4), tag("revision", 1, 4), tag("timemodified", now, 4)].join("\n");
      writeActivity("page", cm, ctx, inst, secid, num, it.name, body, fids, true);
      return cm;
    }
    async function addBook(it, secid, num) {
      const cm = next("cm"), ctx = next("ctx"), inst = next("inst");
      const chs = []; let fids = [];
      for (let i = 0; i < it.chapters.length; i++) {
        const c = it.chapters[i], chid = next("ch");
        const [html, f] = await resolveImages(c.html, ctx, "mod_book", "chapter", chid);
        fids = fids.concat(f);
        chs.push([`      <chapter id="${chid}">`, tag("pagenum", i + 1, 8), tag("subchapter", 0, 8), tag("title", c.title, 8), tag("content", wrap(html), 8),
          tag("contentformat", 1, 8), tag("hidden", 0, 8), tag("timemodified", now, 8), tag("importsrc", "", 8), "      </chapter>"].join("\n"));
      }
      const body = [tag("name", it.name, 4), tag("intro", "", 4), tag("introformat", 1, 4), tag("numbering", 1, 4), tag("navstyle", 1, 4),
        tag("customtitles", 0, 4), tag("timecreated", now, 4), tag("timemodified", now, 4), "    <chapters>\n" + chs.join("\n") + "\n    </chapters>",
        "    <chaptertags>\n    </chaptertags>"].join("\n");
      writeActivity("book", cm, ctx, inst, secid, num, it.name, body, fids, true);
      return cm;
    }
    async function addLabel(it, secid, num) {
      const cm = next("cm"), ctx = next("ctx"), inst = next("inst");
      let [html, fids] = await resolveImages(it.html, ctx, "mod_label", "intro", 0);
      html = /sttairs-(compass|banner)/.test(html) ? html : wrap(html);
      const plain = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const name = it.name || (plain.length > 50 ? plain.slice(0, 47) + "..." : plain) || "Text and media area";
      writeActivity("label", cm, ctx, inst, secid, num, name, [tag("name", name, 4), tag("intro", html, 4), tag("introformat", 1, 4), tag("timemodified", now, 4)].join("\n"), fids, false);
      return cm;
    }
    let nextDelegated = 0;
    async function addSubsection(it, parentSec, parentNum) {
      const cm = next("cm"), ctx = next("ctx"), inst = next("inst");
      const dsec = next("sec"), dnum = nextDelegated++;
      const at = activities.length;
      inSub = true;
      const child = await addItems(it.items, dsec, dnum);
      inSub = false;
      writeActivity("subsection", cm, ctx, inst, parentSec, parentNum, it.name, [tag("name", it.name, 4), tag("timemodified", now, 4)].join("\n"), [], false);
      activities.splice(at, 0, activities.pop());
      writeSection(dsec, dnum, it.name, "", child, "mod_subsection", inst);
      delegated.push({ secid: dsec, title: it.name, dir: `sections/section_${dsec}`, parentcm: cm, modname: "subsection" });
      return cm;
    }
    async function addItems(items, secid, num) {
      const out = [];
      for (const it of items) {
        if (it.type === "subsection") out.push(await addSubsection(it, secid, num));
        else if (it.type === "page") out.push(await addPage(it, secid, num));
        else if (it.type === "book") out.push(await addBook(it, secid, num));
        else if (it.type === "label") out.push(await addLabel(it, secid, num));
      }
      return out;
    }

    nextDelegated = Math.max(spec.course.numsections || 0, ...spec.sections.map(s => s.number)) + 1;
    for (const sec of spec.sections) {
      const secid = next("sec");
      const cms = await addItems(sec.items, secid, sec.number);
      writeSection(secid, sec.number, sec.name, sec.summary || "", cms);
      sections.push({ secid, title: String(sec.number), dir: `sections/section_${secid}` });
    }
    sections.push(...delegated);

    // fitxers de la plantilla i curs
    for (const [p, x] of Object.entries(template.mbz)) files.set(p, enc.encode(x));
    let course = template.mbz["course/course.xml"];
    const repl = { shortname: spec.course.shortname, fullname: spec.course.fullname, format: "topics", visible: 0, enablecompletion: 1,
      summary: "", lang: spec.course.lang || "", startdate: now, timecreated: now, timemodified: now };
    for (const [k, v] of Object.entries(repl)) course = course.replace(new RegExp(`<${k}>[\\s\\S]*?</${k}>`), `<${k}>${esc(v)}</${k}>`);
    files.set("course/course.xml", enc.encode(course));

    // files.xml
    const fx = ["<files>"];
    for (const r of fileRecs) {
      fx.push(`  <file id="${r.id}">`, tag("contenthash", r.hash, 4), tag("contextid", r.ctx, 4), tag("component", r.comp, 4), tag("filearea", r.area, 4),
        tag("itemid", r.itemid, 4), tag("filepath", "/", 4), tag("filename", r.name, 4), `    <userid>${NULL}</userid>`, tag("filesize", r.size, 4),
        r.mime ? tag("mimetype", r.mime, 4) : `    <mimetype>${NULL}</mimetype>`, tag("status", 0, 4), tag("timecreated", now, 4), tag("timemodified", now, 4),
        r.name !== "." ? tag("source", r.name, 4) : `    <source>${NULL}</source>`, `    <author>${NULL}</author>`,
        r.name !== "." ? tag("license", "allrightsreserved", 4) : `    <license>${NULL}</license>`, tag("sortorder", 0, 4),
        `    <repositorytype>${NULL}</repositorytype>`, `    <repositoryid>${NULL}</repositoryid>`, `    <reference>${NULL}</reference>`, "  </file>");
    }
    fx.push("</files>");
    put("files.xml", fx.join("\n"));
    for (const [h, d] of blobs) files.set(`files/${h.slice(0, 2)}/${h}`, d);

    // moodle_backup.xml
    const fname = `sttairs-${spec.course.shortname}.mbz`;
    const set = (level, key, name, value) => `      <setting>\n        <level>${level}</level>\n${key}        <name>${name}</name>\n        <value>${value}</value>\n      </setting>`;
    const rootSettings = { filename: fname, users: 0, anonymize: 0, role_assignments: 0, activities: 1, blocks: 1, files: 1, filters: 1, comments: 0, badges: 1,
      calendarevents: 1, userscompletion: 0, logs: 0, grade_histories: 0, groups: 1, competencies: 1, customfield: 1, contentbankcontent: 1, xapistate: 0, legacyfiles: 1 };
    const settings = Object.entries(rootSettings).map(([k, v]) => set("root", "", k, v));
    for (const s of sections) for (const [suf, v] of [["included", 1], ["userinfo", 0]]) settings.push(set("section", `        <section>section_${s.secid}</section>\n`, `section_${s.secid}_${suf}`, v));
    for (const a of activities) for (const [suf, v] of [["included", 1], ["userinfo", 0]]) settings.push(set("activity", `        <activity>${a.mod}_${a.cm}</activity>\n`, `${a.mod}_${a.cm}_${suf}`, v));
    const i = template.info;
    const manifest = ["<moodle_backup>", "  <information>", tag("name", fname, 4), tag("moodle_version", i.moodle_version, 4), tag("moodle_release", i.moodle_release, 4),
      tag("backup_version", i.backup_version, 4), tag("backup_release", i.backup_release, 4), tag("backup_date", now, 4), tag("mnet_remoteusers", 0, 4),
      tag("include_files", 1, 4), tag("include_file_references_to_external_content", 0, 4), tag("original_wwwroot", i.original_wwwroot, 4),
      tag("original_site_identifier_hash", "sttairs-module-builder", 4), tag("original_course_id", 1, 4), tag("original_course_format", "topics", 4),
      tag("original_course_fullname", spec.course.fullname, 4), tag("original_course_shortname", spec.course.shortname, 4), tag("original_course_startdate", now, 4),
      tag("original_course_enddate", 0, 4), tag("original_course_contextid", 1, 4), tag("original_system_contextid", 1, 4),
      "    <details>", `      <detail backup_id="${Array.from({ length: 32 }, () => "0123456789abcdef"[Math.random() * 16 | 0]).join("")}">`,
      tag("type", "course", 8), tag("format", "moodle2", 8), tag("interactive", 1, 8), tag("mode", 70, 8), tag("execution", 2, 8), tag("executiontime", 0, 8),
      "      </detail>", "    </details>", "    <contents>", "      <activities>",
      ...activities.map(a => ["        <activity>", tag("moduleid", a.cm, 10), tag("sectionid", a.secid, 10), tag("modulename", a.mod, 10), tag("title", a.title, 10),
        tag("directory", a.dir, 10), tag("insubsection", a.inSub ? 1 : "", 10), "        </activity>"].join("\n")),
      "      </activities>", "      <sections>",
      ...sections.map(s => ["        <section>", tag("sectionid", s.secid, 10), tag("title", s.title, 10), tag("directory", s.dir, 10),
        tag("parentcmid", s.parentcm || "", 10), tag("modname", s.modname || "", 10), "        </section>"].join("\n")),
      "      </sections>", "      <course>", tag("courseid", 1, 8), tag("title", spec.course.shortname, 8), tag("directory", "course", 8), "      </course>",
      "    </contents>", "    <settings>", ...settings, "    </settings>", "  </information>", "</moodle_backup>"].join("\n");
    put("moodle_backup.xml", manifest);

    // índex i tar.gz
    const paths = [...files.keys()].sort();
    const dirs = new Set();
    for (const p of paths) { const parts = p.split("/").slice(0, -1); for (let k = 1; k <= parts.length; k++) dirs.add(parts.slice(0, k).join("/") + "/"); }
    const entries = [...dirs, ...paths].sort();
    const index = [`Moodle archive file index. Count: ${entries.length}`, ...entries.map(e => e.endsWith("/") ? `${e}\td\t0\t?` : `${e}\tf\t${files.get(e).length}\t${now}`)].join("\n") + "\n";
    const tar = tarPack([[".ARCHIVE_INDEX", enc.encode(index)], ...entries.map(e => [e, e.endsWith("/") ? null : files.get(e)])], now);
    return gzip(tar);
  }

  function tarPack(entries, mtime) {
    const enc = new TextEncoder();
    const chunks = [];
    let total = 0;
    for (const [name, data] of entries) {
      const h = new Uint8Array(512);
      const w = (s, off, len) => { const b = enc.encode(s); h.set(b.subarray(0, len), off); };
      let n = name, prefix = "";
      if (enc.encode(n).length > 100) { const cut = n.lastIndexOf("/", n.length - 2); prefix = n.slice(0, cut); n = n.slice(cut + 1); }
      const isDir = data === null, size = isDir ? 0 : data.length;
      w(n, 0, 100); w(isDir ? "0000755\0" : "0000644\0", 100, 8); w("0000000\0", 108, 8); w("0000000\0", 116, 8);
      w(size.toString(8).padStart(11, "0") + "\0", 124, 12); w(mtime.toString(8).padStart(11, "0") + "\0", 136, 12);
      w("        ", 148, 8); w(isDir ? "5" : "0", 156, 1); w("ustar\0", 257, 6); w("00", 263, 2); w(prefix, 345, 155);
      let sum = 0; for (const b of h) sum += b;
      w(sum.toString(8).padStart(6, "0") + "\0 ", 148, 8);
      chunks.push(h); total += 512;
      if (!isDir) { chunks.push(data); const pad = (512 - (size % 512)) % 512; if (pad) chunks.push(new Uint8Array(pad)); total += size + pad; }
    }
    chunks.push(new Uint8Array(1024)); total += 1024;
    const out = new Uint8Array(total); let o = 0;
    for (const c of chunks) { out.set(c, o); o += c.length; }
    return out;
  }
  async function gzip(u8) {
    const stream = new Blob([u8]).stream().pipeThrough(new CompressionStream("gzip"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  // ------------------------------------------------------------------ informes Word
  const W_NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  const wp = (text, style, opts = {}) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}` +
    (opts.boldLead ? `<w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">${esc(opts.boldLead)}</w:t></w:r>` : "") +
    `<w:r><w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`;
  const wtable = rows => {
    if (!rows.length) return "";
    const n = Math.max(...rows.map(r => r.length));
    return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="5000" w:type="pct"/></w:tblPr><w:tblGrid>${"<w:gridCol/>".repeat(n)}</w:tblGrid>` +
      rows.map((r, i) => `<w:tr>${Array.from({ length: n }, (_, j) => `<w:tc><w:tcPr><w:tcW w:w="${Math.floor(5000 / n)}" w:type="pct"/></w:tcPr><w:p><w:r>${i === 0 ? "<w:rPr><w:b/></w:rPr>" : ""}<w:t xml:space="preserve">${esc(r[j] || "")}</w:t></w:r></w:p></w:tc>`).join("")}</w:tr>`).join("") +
      `</w:tbl>${wp("")}`;
  };
  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W_NS}>
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos" w:cs="Aptos"/><w:sz w:val="21"/><w:lang w:val="es-ES"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="160"/></w:pPr><w:rPr><w:b/><w:color w:val="12263A"/><w:sz w:val="40"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="12263A"/><w:sz w:val="32"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="100"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1F497D"/><w:sz w:val="26"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="80"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:i/><w:color w:val="1F497D"/><w:sz w:val="22"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading4"><w:name w:val="heading 4"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:outlineLvl w:val="3"/></w:pPr><w:rPr><w:b/><w:sz w:val="21"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="ListBullet"><w:name w:val="List Bullet"/><w:basedOn w:val="Normal"/><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:after="60"/></w:pPr></w:style>
<w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4" w:color="B8C4D0"/><w:left w:val="single" w:sz="4" w:color="B8C4D0"/><w:bottom w:val="single" w:sz="4" w:color="B8C4D0"/><w:right w:val="single" w:sz="4" w:color="B8C4D0"/><w:insideH w:val="single" w:sz="4" w:color="B8C4D0"/><w:insideV w:val="single" w:sz="4" w:color="B8C4D0"/></w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>
</w:styles>`;
  const NUMBERING = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering ${W_NS}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;

  async function wordFile(JSZip, bodyXml) {
    const z = new JSZip();
    z.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>`);
    z.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
    z.file("word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>`);
    z.file("word/styles.xml", STYLES);
    z.file("word/numbering.xml", NUMBERING);
    z.file("word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W_NS}><w:body>${bodyXml}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`);
    return z.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  }

  function itemsXml(items, base) {
    let x = "";
    for (const [k, l, t] of items) {
      if (k === "h") x += wp(t, `Heading${Math.min(base + l - 1, 4)}`);
      else if (k === "t") x += wtable(t);
      else if (t) x += wp(t, "ListBullet");
    }
    return x;
  }

  async function reportDocx(parsed, pathwayId, moduleNum, JSZip) {
    const pw = PATHWAYS[pathwayId];
    const head = `Pathway ${pw.id} · ${pw.title} · M${moduleNum} · ${pw.modules[moduleNum - 1]}`;
    let b = wp("Informe de producción", "Title") + wp(`${head}. Lo que no se publica en Moodle y el equipo debe completar a mano.`);
    b += wp("Actividades que hay que crear a mano", "Heading1");
    parsed.report.filter(r => r.kind === "activity").forEach((a, n) => {
      b += wp(`${n + 1}. ${a.title}`, "Heading2");
      b += wp(`subsección «${a.block}», después de «${a.after || "el inicio de la subsección"}»`, null, { boldLead: "☐ Hecha · Dónde: " });
      b += itemsXml(a.items, 2);
    });
    b += wp("Notas de producción", "Heading1");
    for (const r of parsed.report.filter(r => r.kind === "nota")) b += wp(r.title, "ListBullet", { boldLead: `${r.pos}: ` });
    b += wp("Bloques internos (no publicados)", "Heading1");
    for (const r of parsed.report.filter(r => r.kind === "prod")) b += wp(`${r.title} — ${r.pos}`, "ListBullet");
    const av = parsed.report.filter(r => r.kind === "aviso");
    if (av.length) { b += wp("Avisos de conversión", "Heading1"); for (const r of av) b += wp(`${r.pos}: ${r.title}`, "ListBullet"); }
    return wordFile(JSZip, b);
  }

  async function assistantDocx(parsed, pathwayId, moduleNum, JSZip) {
    const pw = PATHWAYS[pathwayId];
    let b = wp("Conocimiento del asistente IA", "Title") + wp(`Pathway ${pw.id} · ${pw.title} · M${moduleNum} · ${pw.modules[moduleNum - 1]}`);
    if (!parsed.assistant.length) b += wp("El documento no tiene ningún apartado con el estilo «Asistente IA».");
    for (const a of parsed.assistant) {
      b += wp(a.title, "Heading1");
      for (const [k, l, t] of a.items) b += k === "h" ? wp(t, `Heading${Math.min(l, 4)}`) : k === "t" ? wtable(t) : wp(t);
    }
    return wordFile(JSZip, b);
  }

  function srtToVtt(txt) {
    const t = String(txt).replace(/\r/g, "").trim();
    if (t.startsWith("WEBVTT")) return t + "\n";
    return "WEBVTT\n\n" + t.replace(/(\d\d:\d\d:\d\d),(\d\d\d)/g, "$1.$2") + "\n";
  }

  root.STTB = { PATHWAYS, parseDocx, buildSpec, buildMbz, reportDocx, assistantDocx, compassHtml, metaLang, previewIcons, findVideo, videoScript, videoKit, srtToVtt };
  if (typeof module !== "undefined") module.exports = root.STTB;
})(typeof globalThis !== "undefined" ? globalThis : this);
