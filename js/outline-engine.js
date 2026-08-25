/* ===================================================================
   OutlineEngine — 課程大綱引擎（規則式，純前端、無伺服器）
   - extractPdfText(file): 用 pdf.js 於瀏覽器內解析 PDF 文字（含 CJK cmaps）
   - generateOutline(text, opts): 偵測章節/標題/條列，整理成分單元大綱
   - recommendResources(text, keywords, level): 依內容比對知識庫 + 產生搜尋連結
   =================================================================== */
const OutlineEngine = (() => {
  "use strict";

  // 以本檔（js/outline-engine.js）位置推算 vendor 絕對路徑，
  // 這樣不論頁面在哪個子路徑（如 GitHub Pages），或 import() 相對基準為何都正確。
  const SCRIPT_BASE = (document.currentScript && document.currentScript.src) || location.href;
  const vendorUrl = (rel) => new URL("../vendor/pdfjs/" + rel, SCRIPT_BASE).href;

  // ---------- PDF 文字擷取 ----------
  let pdfjsPromise = null;
  async function loadPdfjs() {
    if (!pdfjsPromise) {
      pdfjsPromise = import(vendorUrl("pdf.min.mjs")).then(lib => {
        try { lib.GlobalWorkerOptions.workerSrc = vendorUrl("pdf.worker.min.mjs"); } catch (e) {}
        return lib;
      });
    }
    return pdfjsPromise;
  }

  async function extractPdfText(file, onProgress) {
    const lib = await loadPdfjs();
    const buf = await file.arrayBuffer();
    const task = lib.getDocument({
      data: buf,
      cMapUrl: vendorUrl("cmaps/"),
      cMapPacked: true,
      isEvalSupported: false
    });
    const pdf = await task.promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      // 依 y 座標分行，讓標題偵測更準
      let lastY = null, line = "", lines = [];
      for (const it of content.items) {
        const s = it.str;
        const y = it.transform ? it.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 3) { lines.push(line); line = ""; }
        line += s;
        if (it.hasEOL) { lines.push(line); line = ""; lastY = null; }
        else lastY = y;
      }
      if (line) lines.push(line);
      pages.push(lines.join("\n"));
      if (onProgress) onProgress(i, pdf.numPages);
    }
    return pages.join("\n");
  }

  // ---------- 標題 / 章節偵測 ----------
  const RE_MAJOR = [
    /^第\s*[0-9０-９一二三四五六七八九十百]+\s*[章課單元講部篇]/,
    /^(chapter|unit|lesson|part|module|section|week)\s*[0-9]+/i,
    /^[0-9]{1,2}[\.、]\s*\S/,          // 1. 或 2、
    /^[一二三四五六七八九十]{1,3}[、.]\s*\S/,
    /^[壹貳參肆伍陸柒捌玖拾]{1,3}[、.]\s*\S/,
    /^#{1,2}\s+\S/                     // markdown # / ##
  ];
  const RE_MINOR = [
    /^[0-9]{1,2}[\.\-][0-9]{1,2}([\.\-][0-9]{1,2})?\s*\S/,  // 1.1 / 1.1.1
    /^[（(]\s*[一二三四五六七八九十0-9]+\s*[)）]/,
    /^[•·▪‣◦*\-–]\s+\S/,
    /^#{3,6}\s+\S/,
    /^[A-Za-z][\.、)]\s+\S/            // a. / A)
  ];

  const isMajor = (l) => RE_MAJOR.some(r => r.test(l));
  const isMinor = (l) => RE_MINOR.some(r => r.test(l));
  const cleanHeading = (l) => l
    .replace(/^#{1,6}\s+/, "")
    .replace(/^[•·▪‣◦*\-–]\s+/, "")
    .replace(/\s+$/, "")
    .trim();

  const endsSentence = (l) => /[。.!！?？；;：:,，、]$/.test(l);

  // ---------- 大綱生成 ----------
  function generateOutline(rawText, opts = {}) {
    const text = String(rawText || "").replace(/\r/g, "");
    const supplement = String(opts.supplement || "").trim();
    const allLines = text.split("\n").map(s => s.replace(/ /g, " ").trim()).filter(Boolean);

    let units = [];
    let cur = null;
    const pushUnit = (title) => { cur = { title: title.slice(0, 60), items: [] }; units.push(cur); };

    // 第一階段：結構化偵測（先判斷次標題，較特定；1.1 同時符合兩者時視為次標題）
    for (const line of allLines) {
      if (line.length > 80) continue; // 過長多為內文，不當標題
      const minor = isMinor(line), major = isMajor(line);
      if (major && !minor) { pushUnit(cleanHeading(line)); }
      else if (minor) {
        if (!cur) pushUnit("課程內容");
        cur.items.push(cleanHeading(line).slice(0, 80));
      }
    }

    let method = "structured";
    // 第二階段：結構太少 → 短行啟發式
    if (units.length < 2) {
      units = []; cur = null;
      for (let i = 0; i < allLines.length; i++) {
        const line = allLines[i];
        const next = allLines[i + 1] || "";
        const looksHead = line.length <= 34 && !endsSentence(line) &&
          (next.length > line.length || isMinor(next) || i === 0);
        if (looksHead && line.length >= 2) pushUnit(cleanHeading(line));
        else if (cur && line.length > 6) { if (cur.items.length < 6) cur.items.push(line.slice(0, 80)); }
      }
      method = "heuristic";
    }

    // 第三階段：仍無結構 → 依段落平均切成數個單元
    if (units.length < 2) {
      units = [];
      const chunks = chunkSentences(allLines.join(" "), 5);
      chunks.forEach((c, i) => {
        units.push({ title: (c.title || `單元 ${i + 1}`).slice(0, 40), items: c.items });
      });
      method = "segmented";
    }

    // 補充重點 → 併為一個「課程目標 / 補充重點」單元（置頂）
    if (supplement) {
      const items = supplement.split(/\n+|[;；]/).map(s => s.replace(/^[•·*\-–\s]+/, "").trim()).filter(Boolean);
      if (items.length) units.unshift({ title: "課程目標 / 補充重點", items, isGoal: true });
    }

    // 收斂：移除空殼、限制數量
    units = units.filter(u => u.title).slice(0, 24);

    const keywords = extractKeywords(text + " " + supplement + " " + units.map(u => u.title).join(" "));
    const contentUnits = units.filter(u => !u.isGoal).length;
    const suggestedSessions = Math.max(1, Math.min(30, contentUnits || Math.ceil(units.length / 1)));

    return { units, keywords, method, suggestedSessions, contentUnits };
  }

  function chunkSentences(text, n) {
    const parts = text.split(/(?<=[。.!！?？])\s*/).map(s => s.trim()).filter(s => s.length > 4);
    if (!parts.length) return [{ title: "課程內容", items: [text.slice(0, 80)].filter(Boolean) }];
    const per = Math.ceil(parts.length / n);
    const chunks = [];
    for (let i = 0; i < parts.length; i += per) {
      const group = parts.slice(i, i + per);
      chunks.push({ title: group[0].slice(0, 30), items: group.slice(0, 4).map(s => s.slice(0, 80)) });
    }
    return chunks;
  }

  // ---------- 關鍵字擷取 ----------
  const EN_STOP = new Set("the a an and or of to in on for with is are be this that these those you your it its as at by from we they he she will can may not but if then so do does can into about over more most such using use used one two page chapter unit lesson section".split(" "));
  function extractKeywords(text, limit = 8) {
    const lower = String(text || "").toLowerCase();
    const freq = new Map();
    // 英文詞
    (lower.match(/[a-z][a-z+#.]{2,}/g) || []).forEach(w => {
      w = w.replace(/[.]+$/, "");
      if (w.length < 3 || EN_STOP.has(w)) return;
      freq.set(w, (freq.get(w) || 0) + 1);
    });
    // 中文：以知識庫提示詞命中作為關鍵字（避免不可靠的中文斷詞）
    for (const hints of Object.values(typeof TOPIC_HINTS !== "undefined" ? TOPIC_HINTS : {})) {
      for (const h of hints) {
        if (/[一-鿿]/.test(h) && text.includes(h)) freq.set(h, (freq.get(h) || 0) + 3);
      }
    }
    return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(e => e[0]);
  }

  // ---------- 資源推薦 ----------
  function recommendResources(text, keywords, level) {
    const combined = (text || "") + " " + (keywords || []).join(" ");
    const match = (typeof kbMatchTopic === "function") ? kbMatchTopic(combined) : null;
    let kbTopic = null, kbResources = [];
    if (match) {
      const kb = kbLookup(match.topic, level || "初級");
      if (kb) { kbTopic = { topic: match.topic, icon: kb.icon, level: kb.level }; kbResources = kb.resources; }
    }

    // 依關鍵字產生外部搜尋連結（由使用者瀏覽器開啟，App 不需連外）
    const q = encodeURIComponent((keywords || []).slice(0, 4).join(" ") || "學習資源");
    const searchLinks = [
      { title: "YouTube 教學影片", type: "影片", ico: "▶️", url: `https://www.youtube.com/results?search_query=${q}+教學` },
      { title: "Google 搜尋相關資料", type: "網路", ico: "🔎", url: `https://www.google.com/search?q=${q}` },
      { title: "維基百科", type: "百科", ico: "📖", url: `https://zh.wikipedia.org/w/index.php?search=${q}` },
      { title: "Khan Academy 課程", type: "課程", ico: "🎓", url: `https://zh.khanacademy.org/search?page_search_query=${q}` }
    ];

    return { kbTopic, kbResources, searchLinks };
  }

  return { extractPdfText, generateOutline, recommendResources, extractKeywords };
})();
