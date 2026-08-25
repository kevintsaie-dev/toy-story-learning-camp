/* ===================================================================
   App — 主控制器：登入流程、頁面渲染、互動
   =================================================================== */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const AVATARS = ["🤠", "🚀", "🦖", "🐷", "🐴", "👽", "🧸", "🎯", "⭐", "🦕", "🐶", "🌵"];
  const LEVELS = ["初級", "中級", "高級"];

  let currentView = "students";
  let selectedStudentId = null; // 日誌 / 推薦頁使用

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg, kind = "ok") {
    const el = $("#toast");
    el.textContent = msg;
    el.className = "toast " + kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2200);
  }

  // ================= 登入 / 帳號 =================
  function renderAuth() {
    $("#authScreen").classList.remove("hidden");
    $("#app").classList.add("hidden");
    showAccountPicker();
    renderAccountList();
  }

  function renderAccountList() {
    const list = Store.listAccounts();
    const box = $("#accountList");
    if (!list.length) {
      box.innerHTML = `<p class="muted" style="text-align:center;padding:10px 0">還沒有帳號，先建立一個吧！</p>`;
      return;
    }
    box.innerHTML = list.map(a => {
      const students = readStudentCount(a.id);
      return `<button class="acct-item" data-id="${a.id}">
        <span class="acct-ava">${esc(a.avatar || "🚀")}</span>
        <span class="acct-meta">
          <span class="acct-name">${esc(a.name)}</span>
          <span class="acct-info">${students} 位學員 ${a.pin ? "· 🔒 有安全碼" : ""}</span>
        </span>
        <span class="acct-del" data-del="${a.id}" title="刪除帳號">🗑️</span>
      </button>`;
    }).join("");

    $$(".acct-item", box).forEach(el => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-del]")) return;
        onPickAccount(el.dataset.id);
      });
    });
    $$("[data-del]", box).forEach(el => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const acct = Store.listAccounts().find(a => a.id === el.dataset.del);
        confirmModal(`刪除帳號「${esc(acct.name)}」？`, "此帳號的所有學員與日誌都會被移除，無法復原。", () => {
          Store.deleteAccount(el.dataset.del);
          renderAccountList();
          toast("帳號已刪除");
        });
      });
    });
  }

  function readStudentCount(acctId) {
    try {
      const raw = localStorage.getItem(`slp:acct:${acctId}:students`);
      return raw ? JSON.parse(raw).length : 0;
    } catch (e) { return 0; }
  }

  function showAccountPicker() {
    $("#accountPicker").classList.remove("hidden");
    $("#createAcctForm").classList.add("hidden");
    $("#pinForm").classList.add("hidden");
  }

  let pendingAcct = null;
  function onPickAccount(id) {
    const acct = Store.listAccounts().find(a => a.id === id);
    if (!acct) return;
    if (acct.pin) {
      pendingAcct = acct;
      $("#pinAcctName").textContent = acct.name;
      $("#pinInput").value = "";
      $("#pinError").classList.add("hidden");
      $("#accountPicker").classList.add("hidden");
      $("#pinForm").classList.remove("hidden");
      setTimeout(() => $("#pinInput").focus(), 50);
    } else {
      enterApp(acct);
    }
  }

  function enterApp(acct) {
    Store.setCurrent(acct.id);
    $("#authScreen").classList.add("hidden");
    $("#app").classList.remove("hidden");
    $("#userName").textContent = acct.name;
    $("#userAvatar").textContent = acct.avatar || "🚀";
    switchView("students");
  }

  function bindAuth() {
    $("#showCreateAcct").addEventListener("click", () => {
      $("#accountPicker").classList.add("hidden");
      $("#createAcctForm").classList.remove("hidden");
      $("#newAcctName").value = "";
      $("#newAcctPin").value = "";
      setTimeout(() => $("#newAcctName").focus(), 50);
    });
    $("#cancelCreate").addEventListener("click", showAccountPicker);
    $("#pinBack").addEventListener("click", showAccountPicker);

    $("#createAcctForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#newAcctName").value.trim();
      const pin = $("#newAcctPin").value.trim();
      if (!name) return;
      if (pin && !/^\d{4}$/.test(pin)) { toast("安全碼需為 4 位數字", "err"); return; }
      const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
      const acct = Store.createAccount(name, pin, avatar);
      toast("帳號建立成功！", "ok");
      enterApp(acct);
    });

    $("#pinForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (Store.verifyPin(pendingAcct, $("#pinInput").value.trim())) {
        enterApp(pendingAcct);
      } else {
        $("#pinError").classList.remove("hidden");
        $("#pinInput").value = "";
      }
    });
  }

  // ================= App 導覽 =================
  function bindShell() {
    $$("#tabs .tab").forEach(t => t.addEventListener("click", () => switchView(t.dataset.view)));
    $$("#bottomNav .bnav").forEach(t => t.addEventListener("click", () => switchView(t.dataset.view)));

    $("#userMenuBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      $("#userMenu").classList.toggle("hidden");
    });
    document.addEventListener("click", () => $("#userMenu").classList.add("hidden"));
    $("#userMenu").addEventListener("click", (e) => {
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (!act) return;
      if (act === "settings") openSettings();
      if (act === "switch") { Store.clearCurrent(); renderAuth(); }
      if (act === "export") doExport();
      if (act === "import") $("#importFile").click();
    });

    $("#importFile").addEventListener("change", doImport);
  }

  function switchView(view) {
    currentView = view;
    $$("#tabs .tab").forEach(t => t.classList.toggle("active", t.dataset.view === view));
    $$("#bottomNav .bnav").forEach(t => t.classList.toggle("active", t.dataset.view === view));
    const map = { students: renderStudents, log: renderLog, syllabus: renderSyllabus, recommend: renderRecommend, payroll: renderPayroll };
    (map[view] || renderStudents)();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ================= 學員頁 =================
  function renderStudents() {
    const students = Store.listStudents();
    const c = $("#content");
    let body;
    if (!students.length) {
      body = emptyState("🧸", "還沒有學員", "建立第一位學員檔案，開始記錄學習旅程吧！", "＋ 新增學員", "add-student");
    } else {
      body = `<div class="grid grid-cards">${students.map(studentCard).join("")}</div>`;
    }
    c.innerHTML = `
      <div class="view-head">
        <div class="view-title">👦 學員管理 <small>共 ${students.length} 位</small></div>
        <button class="btn btn-primary" data-action="add-student">＋ 新增學員</button>
      </div>
      ${body}`;
    bindActions(c);
    $$(".student-card", c).forEach(card => card.addEventListener("click", (e) => {
      if (e.target.closest("[data-stop]")) return;
      openStudentDetail(card.dataset.id);
    }));
  }

  function studentCard(s) {
    const st = Store.studentStats(s.id);
    const tags = (s.tags || []).map(t => `<span class="tag">#${esc(t)}</span>`).join("");
    return `<div class="student-card lv-${esc(s.level)}" data-id="${s.id}">
      <div class="sc-top">
        <span class="sc-ava">${esc(s.avatar || "🧒")}</span>
        <div style="flex:1;min-width:0">
          <div class="sc-name">${esc(s.name)}</div>
          <span class="badge badge-${esc(s.level)}">${levelIcon(s.level)} ${esc(s.level)}</span>
        </div>
      </div>
      ${tags ? `<div class="tags">${tags}</div>` : ""}
      <div class="sc-stats">
        <div class="sc-stat"><b>${st.sessions}</b><span>累積堂數</span></div>
        <div class="sc-stat"><b>${st.hours}</b><span>累積時數</span></div>
      </div>
    </div>`;
  }

  function levelIcon(lv) { return lv === "初級" ? "🌱" : lv === "中級" ? "⭐" : "🚀"; }

  // 學員詳情彈窗
  function openStudentDetail(id) {
    const s = Store.getStudent(id);
    if (!s) return;
    const st = Store.studentStats(id);
    const logs = Store.logsFor(id).slice(0, 5);
    const tags = (s.tags || []).map(t => `<span class="tag">#${esc(t)}</span>`).join(" ") || '<span class="muted">尚無技能標籤</span>';
    const logHtml = logs.length ? logs.map(l => `
      <div class="log-item" style="margin-bottom:8px">
        <div class="log-row1"><span class="log-date">${esc(l.date)}</span>
        <span class="log-hours">${esc(l.hours)} 小時</span></div>
        <div class="log-summary">${esc(l.summary)}</div>
      </div>`).join("") : `<p class="muted">尚無學習日誌。</p>`;

    modal(`${esc(s.avatar)} ${esc(s.name)}`, `
      <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px;flex-wrap:wrap">
        <span class="badge badge-${esc(s.level)}">${levelIcon(s.level)} ${esc(s.level)}</span>
        <div class="sc-stats" style="flex:1;border:none;margin:0;padding:0">
          <div class="sc-stat"><b>${st.sessions}</b><span>堂數</span></div>
          <div class="sc-stat"><b>${st.hours}</b><span>時數</span></div>
        </div>
      </div>
      <div class="form-field" style="margin-bottom:14px"><label>技能標籤</label><div class="tags">${tags}</div></div>
      ${s.note ? `<div class="form-field" style="margin-bottom:14px"><label>備註</label><div>${esc(s.note)}</div></div>` : ""}
      <div class="form-field"><label>最近學習日誌</label>${logHtml}</div>
    `, [
      { label: "🗑️ 刪除", cls: "btn-danger", onClick: (close) => {
        close();
        confirmModal(`刪除學員「${esc(s.name)}」？`, "該學員的所有學習日誌也會一併刪除。", () => {
          Store.deleteStudent(id); renderStudents(); toast("學員已刪除");
        });
      }},
      { label: "🧭 看推薦", cls: "btn-green", onClick: (close) => { close(); selectedStudentId = id; switchView("recommend"); } },
      { label: "✏️ 編輯", cls: "btn-primary", onClick: (close) => { close(); openStudentForm(s); } }
    ]);
  }

  // 學員新增 / 編輯表單
  function openStudentForm(s) {
    const isEdit = !!s;
    s = s || { avatar: "🧒", level: "初級", tags: [] };
    const avaOpts = AVATARS.map(a => `<button type="button" class="ava-opt ${a === s.avatar ? "sel" : ""}" data-ava="${a}">${a}</button>`).join("");
    const lvOpts = LEVELS.map(l => `<button type="button" class="seg-opt ${l === s.level ? "sel" : ""}" data-lv="${l}">${levelIcon(l)} ${l}</button>`).join("");

    modal(isEdit ? "編輯學員" : "新增學員", `
      <form id="studentForm">
        <div class="form-field"><label>頭像</label><div class="ava-picker" id="avaPicker">${avaOpts}</div></div>
        <div class="form-field" style="margin-top:12px"><label>姓名 *</label>
          <input class="input" id="stName" maxlength="20" value="${esc(s.name || "")}" placeholder="學員姓名" required /></div>
        <div class="form-field" style="margin-top:12px"><label>當前程度 *</label><div class="seg" id="lvSeg">${lvOpts}</div></div>
        <div class="form-field" style="margin-top:12px"><label>技能標籤（用逗號分隔）</label>
          <input class="input" id="stTags" value="${esc((s.tags || []).join("、"))}" placeholder="例如：閱讀、口說、演算法" /></div>
        <div class="form-field" style="margin-top:12px"><label>備註</label>
          <textarea class="input" id="stNote" placeholder="學習目標、家長需求…">${esc(s.note || "")}</textarea></div>
      </form>`, [
      { label: "取消", cls: "btn-ghost", onClick: (close) => close() },
      { label: isEdit ? "儲存" : "建立", cls: "btn-primary", onClick: (close) => {
        const name = $("#stName").value.trim();
        if (!name) { toast("請輸入姓名", "err"); return; }
        const tags = $("#stTags").value.split(/[,，、]/).map(t => t.trim()).filter(Boolean);
        Store.upsertStudent({
          id: s.id, name,
          avatar: $("#avaPicker .sel")?.dataset.ava || "🧒",
          level: $("#lvSeg .sel")?.dataset.lv || "初級",
          tags, note: $("#stNote").value.trim()
        });
        close(); renderStudents(); toast(isEdit ? "已更新學員" : "學員建立成功！");
      }}
    ]);

    $("#avaPicker").addEventListener("click", (e) => {
      const b = e.target.closest("[data-ava]"); if (!b) return;
      $$("#avaPicker .ava-opt").forEach(x => x.classList.remove("sel")); b.classList.add("sel");
    });
    $("#lvSeg").addEventListener("click", (e) => {
      const b = e.target.closest("[data-lv]"); if (!b) return;
      $$("#lvSeg .seg-opt").forEach(x => x.classList.remove("sel")); b.classList.add("sel");
    });
  }

  // ================= 學習日誌頁 =================
  function renderLog() {
    const students = Store.listStudents();
    const c = $("#content");
    if (!students.length) {
      c.innerHTML = `<div class="view-head"><div class="view-title">📒 學習日誌</div></div>` +
        emptyState("📒", "還沒有學員", "請先到「學員」頁建立學員，才能記錄學習日誌。", "前往學員頁", "go-students");
      bindActions(c);
      return;
    }
    if (!selectedStudentId || !Store.getStudent(selectedStudentId)) selectedStudentId = students[0].id;

    const opts = students.map(s => `<option value="${s.id}" ${s.id === selectedStudentId ? "selected" : ""}>${esc(s.avatar)} ${esc(s.name)}（${esc(s.level)}）</option>`).join("");
    const logs = Store.logsFor(selectedStudentId);
    const st = Store.studentStats(selectedStudentId);

    const logsHtml = logs.length ? logs.map(logItem).join("") :
      `<div class="empty"><div class="big">✏️</div><p>還沒有日誌，點右上角「＋ 新增紀錄」開始吧！</p></div>`;

    c.innerHTML = `
      <div class="view-head">
        <div class="view-title">📒 學習日誌</div>
        <button class="btn btn-primary" data-action="add-log">＋ 新增紀錄</button>
      </div>
      <div class="panel">
        <div class="form-field"><label>選擇學員</label>
          <select class="input" id="logStudent">${opts}</select></div>
        <div class="stat-row" style="margin-top:14px;margin-bottom:0">
          <div class="stat-tile"><div class="num">${st.sessions}</div><div class="lbl">累積堂數</div></div>
          <div class="stat-tile green"><div class="num">${st.hours}</div><div class="lbl">累積時數</div></div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-title">🗓️ 學習紀錄</div>
        ${logsHtml}
      </div>`;
    bindActions(c);
    $("#logStudent").addEventListener("change", (e) => { selectedStudentId = e.target.value; renderLog(); });
    $$(".log-item", c).forEach(item => {
      $(".log-edit", item)?.addEventListener("click", () => openLogForm(Store.listLogs().find(l => l.id === item.dataset.id)));
      $(".log-del", item)?.addEventListener("click", () => {
        confirmModal("刪除這筆日誌？", "此操作無法復原。", () => { Store.deleteLog(item.dataset.id); renderLog(); toast("已刪除"); });
      });
    });
  }

  function logItem(l) {
    const url = l.url ? `<a class="log-url" href="${esc(l.url)}" target="_blank" rel="noopener">🔗 ${esc(l.url)}</a>` : "";
    const topic = l.topic ? `<span class="tag">${esc(l.topic)}</span>` : "";
    return `<div class="log-item" data-id="${l.id}">
      <div class="log-actions">
        <button class="icon-btn log-edit" title="編輯">✏️</button>
        <button class="icon-btn log-del" title="刪除">🗑️</button>
      </div>
      <div class="log-row1">
        <span class="log-date">🗓️ ${esc(l.date)}</span>${topic}
        <span class="log-hours">${esc(l.hours)} 小時</span>
      </div>
      <div class="log-summary">${esc(l.summary)}</div>
      ${url}
    </div>`;
  }

  function openLogForm(l) {
    const isEdit = !!l;
    const today = new Date().toISOString().slice(0, 10);
    l = l || { date: today, hours: 1 };
    const topicOpts = ['<option value="">（不指定）</option>']
      .concat(kbTopics().map(t => `<option value="${esc(t)}" ${t === l.topic ? "selected" : ""}>${esc(t)}</option>`)).join("");

    modal(isEdit ? "編輯學習紀錄" : "新增學習紀錄", `
      <form id="logForm">
        <div class="form-grid">
          <div class="form-field"><label>學習日期 *</label>
            <input class="input" id="lgDate" type="date" value="${esc(l.date)}" required /></div>
          <div class="form-field"><label>學習時數 *</label>
            <input class="input" id="lgHours" type="number" step="0.5" min="0" value="${esc(l.hours)}" required /></div>
          <div class="form-field full"><label>學習主題（供推薦引擎參考）</label>
            <select class="input" id="lgTopic">${topicOpts}</select></div>
          <div class="form-field full"><label>進度摘要 *</label>
            <textarea class="input" id="lgSummary" placeholder="今天學了什麼？完成哪些進度？" required>${esc(l.summary || "")}</textarea></div>
          <div class="form-field full"><label>教材網址 URL</label>
            <input class="input" id="lgUrl" type="url" placeholder="https://…" value="${esc(l.url || "")}" /></div>
        </div>
      </form>`, [
      { label: "取消", cls: "btn-ghost", onClick: (close) => close() },
      { label: isEdit ? "儲存" : "新增", cls: "btn-primary", onClick: (close) => {
        const date = $("#lgDate").value;
        const hours = parseFloat($("#lgHours").value);
        const summary = $("#lgSummary").value.trim();
        if (!date || !summary || isNaN(hours)) { toast("請填寫日期、時數與進度摘要", "err"); return; }
        const url = $("#lgUrl").value.trim();
        if (url && !/^https?:\/\//i.test(url)) { toast("網址需以 http(s):// 開頭", "err"); return; }
        Store.upsertLog({ id: l.id, studentId: selectedStudentId, date, hours, summary, url, topic: $("#lgTopic").value });
        close(); renderLog(); toast(isEdit ? "紀錄已更新" : "紀錄已新增！");
      }}
    ]);
  }

  // ================= 課程大綱頁 =================
  let syllabusDraft = null;   // 最近一次自動整理的結果（尚未儲存）
  let syllabusPastedText = ""; // 保留使用者貼上/PDF 帶入的文字

  function renderSyllabus() {
    const c = $("#content");
    const saved = Store.listSyllabi();
    const students = Store.listStudents();
    const stuOpts = ['<option value="">（不指定學員）</option>']
      .concat(students.map(s => `<option value="${s.id}">${esc(s.avatar)} ${esc(s.name)}（${esc(s.level)}）</option>`)).join("");
    const lvSeg = LEVELS.map((l, i) => `<button type="button" class="seg-opt ${i === 0 ? "sel" : ""}" data-lv="${l}">${levelIcon(l)} ${l}</button>`).join("");

    const savedHtml = saved.length ? `<div class="grid grid-cards">${saved.map(syllabusCard).join("")}</div>` :
      `<p class="muted" style="text-align:center;padding:14px 0">還沒有已儲存的大綱。用上方工具產生第一份吧！</p>`;

    c.innerHTML = `
      <div class="view-head"><div class="view-title">📑 課程大綱 <small>上傳 PDF 或貼上教材，自動整理大綱</small></div></div>

      <div class="panel">
        <div class="panel-title">🪄 自動整理課程大綱</div>
        <div class="form-grid">
          <div class="form-field"><label>課程名稱 *</label>
            <input class="input" id="syTitle" maxlength="40" placeholder="例如：Python 程式入門班" /></div>
          <div class="form-field"><label>適用程度</label><div class="seg" id="syLv">${lvSeg}</div></div>
          <div class="form-field full"><label>指定學員（選填）</label><select class="input" id="syStudent">${stuOpts}</select></div>

          <div class="form-field full"><label>教材內容 *（貼上文字，或用下方按鈕上傳 PDF 自動帶入）</label>
            <textarea class="input" id="syText" style="min-height:150px" placeholder="把教材、講義、課本目錄或文章內容貼在這裡…">${esc(syllabusPastedText)}</textarea>
            <div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap">
              <button type="button" class="btn btn-ghost btn-sm" id="syPdfBtn">📄 上傳 PDF 帶入文字</button>
              <span class="muted" id="syPdfStatus" style="font-size:13px"></span>
            </div>
          </div>

          <div class="form-field full"><label>補充說明（選填 — 課程目標、必教重點）</label>
            <textarea class="input" id="sySupp" placeholder="每行一項，例如：&#10;能獨立寫出小程式&#10;著重實作與除錯"></textarea></div>
          <div class="form-field full"><label>參考連結（選填）</label>
            <input class="input" id="syRef" type="url" placeholder="https://…（會存為教材連結）" /></div>
        </div>
        <button class="btn btn-primary btn-block" id="syGenBtn" style="margin-top:14px">🪄 自動整理大綱</button>
      </div>

      <div id="syPreview"></div>

      <div class="panel">
        <div class="panel-title">📚 已儲存的大綱 <small class="muted" style="font-weight:400">（${saved.length}）</small></div>
        ${savedHtml}
      </div>`;

    // 還原上次草稿預覽
    if (syllabusDraft) renderSyllabusPreview(syllabusDraft);

    $("#syLv").addEventListener("click", (e) => {
      const b = e.target.closest("[data-lv]"); if (!b) return;
      $$("#syLv .seg-opt").forEach(x => x.classList.remove("sel")); b.classList.add("sel");
    });
    const hiddenPdf = document.createElement("input");
    hiddenPdf.type = "file"; hiddenPdf.accept = "application/pdf"; hiddenPdf.style.display = "none";
    c.appendChild(hiddenPdf);
    $("#syPdfBtn").addEventListener("click", () => hiddenPdf.click());
    hiddenPdf.addEventListener("change", () => { if (hiddenPdf.files[0]) handlePdfPick(hiddenPdf.files[0]); });
    $("#syGenBtn").addEventListener("click", buildOutlineFromInputs);
    $("#syText").addEventListener("input", (e) => { syllabusPastedText = e.target.value; });

    $$(".syllabus-card", c).forEach(card => card.addEventListener("click", () => openSyllabusDetail(card.dataset.id)));
  }

  async function handlePdfPick(file) {
    const status = $("#syPdfStatus");
    status.textContent = "⏳ 解析 PDF 中…";
    try {
      const text = await OutlineEngine.extractPdfText(file, (p, total) => {
        status.textContent = `⏳ 解析中… 第 ${p}/${total} 頁`;
      });
      if (!text.trim()) { status.textContent = "⚠️ 這份 PDF 沒有可擷取的文字（可能是掃描圖檔），請改用貼上文字。"; return; }
      $("#syText").value = text;
      syllabusPastedText = text;
      status.textContent = `✅ 已帶入 ${file.name}（${text.length.toLocaleString()} 字）`;
    } catch (err) {
      status.textContent = "⚠️ PDF 解析失敗：" + (err.message || err) + "。請改用貼上文字。";
    }
  }

  function buildOutlineFromInputs() {
    const title = $("#syTitle").value.trim();
    const text = $("#syText").value.trim();
    const supplement = $("#sySupp").value.trim();
    if (!title) { toast("請輸入課程名稱", "err"); return; }
    if (!text && !supplement) { toast("請貼上教材內容或填寫補充說明", "err"); return; }
    const level = $("#syLv .sel")?.dataset.lv || "初級";
    const ref = $("#syRef").value.trim();
    if (ref && !/^https?:\/\//i.test(ref)) { toast("參考連結需以 http(s):// 開頭", "err"); return; }

    const outline = OutlineEngine.generateOutline(text, { supplement, title, level });
    const reco = OutlineEngine.recommendResources(text + " " + title, outline.keywords, level);
    syllabusDraft = {
      title, level, studentId: $("#syStudent").value || "",
      refUrl: ref, source: text.length > (supplement.length) ? "text" : "supplement",
      units: outline.units, keywords: outline.keywords,
      method: outline.method, suggestedSessions: outline.suggestedSessions,
      reco
    };
    renderSyllabusPreview(syllabusDraft);
    setTimeout(() => $("#syPreview")?.scrollIntoView({ behavior: "smooth" }), 60);
  }

  function methodLabel(m) {
    return m === "structured" ? "偵測章節結構" : m === "heuristic" ? "依標題行整理" : "依段落自動分段";
  }

  function renderSyllabusPreview(d) {
    const box = $("#syPreview");
    if (!box) return;
    const kw = (d.keywords || []).map(k => `<span class="tag">#${esc(k)}</span>`).join(" ") || '<span class="muted">—</span>';
    box.innerHTML = `
      <div class="panel" style="border-color:var(--woody-yellow)">
        <div class="panel-title">✨ 整理結果預覽 <span class="badge badge-${esc(d.level)}" style="margin-left:6px">${levelIcon(d.level)} ${esc(d.level)}</span></div>
        <p class="muted" style="margin-top:-6px">方式：${methodLabel(d.method)} · 共 ${d.units.filter(u => !u.isGoal).length} 個單元 · 建議約 <b>${d.suggestedSessions}</b> 堂</p>
        ${outlineHtml(d.units)}
        <div class="form-field" style="margin-top:14px"><label>內容關鍵字</label><div class="tags">${kw}</div></div>
        <div class="modal-foot" style="padding:16px 0 0">
          <button class="btn btn-green" id="sySave">💾 儲存這份大綱</button>
        </div>
      </div>
      ${recoHtml(d.reco, d.level)}`;
    $("#sySave").addEventListener("click", () => {
      Store.upsertSyllabus(Object.assign({}, syllabusDraft));
      syllabusDraft = null; syllabusPastedText = "";
      toast("大綱已儲存！", "ok");
      renderSyllabus();
    });
    bindActions(box);
  }

  function outlineHtml(units) {
    return `<div class="reco-path" style="position:relative">
      ${units.length > 1 ? '<div class="reco-line"></div>' : ""}
      ${units.map((u, i) => `
        <div class="reco-step">
          <div class="reco-num">${u.isGoal ? "🎯" : (i + 1)}</div>
          <div class="reco-body">
            <h4>${esc(u.title)}</h4>
            ${(u.items && u.items.length) ? `<ul style="margin:6px 0 0;padding-left:18px;line-height:1.7">${u.items.map(it => `<li>${esc(it)}</li>`).join("")}</ul>` : ""}
          </div>
        </div>`).join("")}
    </div>`;
  }

  function recoHtml(reco, level) {
    if (!reco) return "";
    const kbBlock = reco.kbTopic ? `
      <div class="panel">
        <div class="panel-title">🎯 最相關的內建學習路線</div>
        <p class="muted" style="margin-top:-6px">依內容判斷,這份教材接近 <b>${reco.kbTopic.icon} ${esc(reco.kbTopic.topic)}</b>。以下為 ${esc(reco.kbTopic.level)} 推薦資源:</p>
        <div class="res-list">${reco.kbResources.map(resItemHtml).join("")}</div>
        <button class="btn btn-ghost btn-sm" data-action="go-recommend" style="margin-top:12px">🧭 到適性推薦看完整路線</button>
      </div>` : "";
    const search = `
      <div class="panel">
        <div class="panel-title">🔍 依內容找更多學習資源</div>
        <p class="muted" style="margin-top:-6px">用擷取到的關鍵字,一鍵搜尋相關教材(於新分頁開啟):</p>
        <div class="res-list">${reco.searchLinks.map(resItemHtml).join("")}</div>
      </div>`;
    return kbBlock + search;
  }

  function resItemHtml(r) {
    return `<a class="res-item" href="${esc(r.url)}" target="_blank" rel="noopener">
      <span class="res-ico">${r.ico || "🔗"}</span>
      <span class="res-meta"><b>${esc(r.title)}</b><span>${esc(r.url)}</span></span>
      <span class="res-type">${esc(r.type)}</span>
    </a>`;
  }

  function syllabusCard(s) {
    const stu = s.studentId ? Store.getStudent(s.studentId) : null;
    const units = (s.units || []).filter(u => !u.isGoal).length;
    return `<div class="student-card lv-${esc(s.level)} syllabus-card" data-id="${s.id}">
      <div class="sc-top">
        <span class="sc-ava">📑</span>
        <div style="flex:1;min-width:0">
          <div class="sc-name" style="font-size:16px">${esc(s.title)}</div>
          <span class="badge badge-${esc(s.level)}">${levelIcon(s.level)} ${esc(s.level)}</span>
        </div>
      </div>
      ${stu ? `<div class="tags"><span class="tag">${esc(stu.avatar)} ${esc(stu.name)}</span></div>` : ""}
      <div class="sc-stats">
        <div class="sc-stat"><b>${units}</b><span>單元</span></div>
        <div class="sc-stat"><b>${s.suggestedSessions || "—"}</b><span>建議堂數</span></div>
      </div>
    </div>`;
  }

  function outlineToText(s) {
    let out = `課程大綱：${s.title}\n適用程度：${s.level}\n建議堂數：約 ${s.suggestedSessions} 堂\n\n`;
    (s.units || []).forEach((u, i) => {
      out += `${u.isGoal ? "🎯 " : (i + 1) + ". "}${u.title}\n`;
      (u.items || []).forEach(it => out += `   - ${it}\n`);
    });
    if (s.keywords && s.keywords.length) out += `\n關鍵字：${s.keywords.join("、")}\n`;
    if (s.refUrl) out += `參考連結：${s.refUrl}\n`;
    return out;
  }

  function openSyllabusDetail(id) {
    const s = Store.getSyllabus(id);
    if (!s) return;
    const stu = s.studentId ? Store.getStudent(s.studentId) : null;
    modal(`📑 ${esc(s.title)}`, `
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap">
        <span class="badge badge-${esc(s.level)}">${levelIcon(s.level)} ${esc(s.level)}</span>
        <span class="muted">建議約 ${s.suggestedSessions} 堂</span>
        ${stu ? `<span class="tag">${esc(stu.avatar)} ${esc(stu.name)}</span>` : ""}
      </div>
      ${outlineHtml(s.units || [])}
      ${(s.keywords && s.keywords.length) ? `<div class="form-field" style="margin-top:12px"><label>關鍵字</label><div class="tags">${s.keywords.map(k => `<span class="tag">#${esc(k)}</span>`).join(" ")}</div></div>` : ""}
      ${s.refUrl ? `<div class="form-field" style="margin-top:12px"><label>參考連結</label><a class="log-url" href="${esc(s.refUrl)}" target="_blank" rel="noopener">🔗 ${esc(s.refUrl)}</a></div>` : ""}
      ${recoHtml(s.reco, s.level)}
    `, [
      { label: "🗑️ 刪除", cls: "btn-danger", onClick: (close) => {
        close(); confirmModal(`刪除大綱「${esc(s.title)}」？`, "此操作無法復原。", () => { Store.deleteSyllabus(id); renderSyllabus(); toast("已刪除"); });
      }},
      { label: "📋 複製文字", cls: "btn-ghost", onClick: () => {
        const text = outlineToText(s);
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast("已複製大綱文字")).catch(() => fallbackCopy(text));
        else fallbackCopy(text);
      }},
      { label: "✅ 完成", cls: "btn-primary", onClick: (close) => close() }
    ]);
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast("已複製大綱文字"); } catch (e) { toast("複製失敗", "err"); }
    ta.remove();
  }

  // ================= 適性推薦頁 =================
  function renderRecommend() {
    const students = Store.listStudents();
    const c = $("#content");
    if (!students.length) {
      c.innerHTML = `<div class="view-head"><div class="view-title">🧭 適性推薦</div></div>` +
        emptyState("🧭", "還沒有學員", "建立學員後，系統會依程度與主題推薦學習路線。", "前往學員頁", "go-students");
      bindActions(c);
      return;
    }
    if (!selectedStudentId || !Store.getStudent(selectedStudentId)) selectedStudentId = students[0].id;
    const s = Store.getStudent(selectedStudentId);

    // 預設主題：取該學員最近日誌主題，否則第一個
    const recentTopic = (Store.logsFor(s.id).find(l => l.topic) || {}).topic;
    const curTopic = window.__recoTopic || recentTopic || kbTopics()[0];
    window.__recoTopic = curTopic;

    const sOpts = students.map(x => `<option value="${x.id}" ${x.id === s.id ? "selected" : ""}>${esc(x.avatar)} ${esc(x.name)}（${esc(x.level)}）</option>`).join("");
    const tOpts = kbTopics().map(t => `<option value="${esc(t)}" ${t === curTopic ? "selected" : ""}>${KNOWLEDGE_BASE.topics[t].icon} ${esc(t)}</option>`).join("");

    c.innerHTML = `
      <div class="view-head"><div class="view-title">🧭 適性推薦引擎</div></div>
      <div class="panel">
        <div class="form-grid">
          <div class="form-field"><label>學員</label><select class="input" id="recoStudent">${sOpts}</select></div>
          <div class="form-field"><label>學習主題</label><select class="input" id="recoTopic">${tOpts}</select></div>
        </div>
      </div>
      <div id="recoResult"></div>`;

    $("#recoStudent").addEventListener("change", (e) => { selectedStudentId = e.target.value; window.__recoTopic = null; renderRecommend(); });
    $("#recoTopic").addEventListener("change", (e) => { window.__recoTopic = e.target.value; renderRecommend(); });
    renderRecoResult(s, curTopic);
  }

  function renderRecoResult(s, topic) {
    const kb = kbLookup(topic, s.level);
    const box = $("#recoResult");
    if (!kb) { box.innerHTML = emptyState("🤔", "找不到內容", "此主題尚無推薦資料。", "", ""); return; }

    const steps = kb.path.map((step, i) => `
      <div class="reco-step">
        <div class="reco-num">${i + 1}</div>
        <div class="reco-body"><h4>${esc(step.title)}</h4><p>${esc(step.desc)}</p></div>
      </div>`).join("");

    const res = kb.resources.map(r => `
      <a class="res-item" href="${esc(r.url)}" target="_blank" rel="noopener">
        <span class="res-ico">${r.ico || "🔗"}</span>
        <span class="res-meta"><b>${esc(r.title)}</b><span>${esc(r.url)}</span></span>
        <span class="res-type">${esc(r.type)}</span>
      </a>`).join("");

    const next = kbNextLevel(s.level);
    const nextHtml = next ? `<div class="panel" style="background:linear-gradient(135deg,#fff7e6,#fff);">
      <div class="panel-title">🚀 下一階段建議</div>
      <p class="muted" style="margin:0">當 ${esc(s.name)} 熟練「${esc(topic)}」的${esc(kb.level)}內容後，可挑戰 <b>${esc(next)}</b> 路線，逐步進階。</p>
    </div>` : `<div class="panel" style="background:linear-gradient(135deg,#ece4fb,#fff);">
      <div class="panel-title">🏆 已達最高階</div>
      <p class="muted" style="margin:0">${esc(s.name)} 已在最高階路線，鼓勵朝專題創作與實戰應用發展！</p>
    </div>`;

    box.innerHTML = `
      <div class="panel">
        <div class="panel-title">${kb.icon} ${esc(topic)} · <span class="badge badge-${esc(s.level)}">${levelIcon(s.level)} ${esc(kb.level)}</span></div>
        <p class="muted" style="margin:-4px 0 16px">${esc(kb.summary)}</p>
        <div class="reco-path" style="position:relative">
          <div class="reco-line"></div>
          ${steps}
        </div>
      </div>
      <div class="panel">
        <div class="panel-title">📚 推薦知識庫資源</div>
        <div class="res-list">${res}</div>
      </div>
      ${nextHtml}`;
  }

  // ================= 月結薪資頁 =================
  function renderPayroll() {
    const c = $("#content");
    const months = Store.monthsWithLogs();
    const settings = Store.getSettings();
    const curMonth = window.__payMonth || months[0] || new Date().toISOString().slice(0, 7);
    window.__payMonth = curMonth;

    const rep = Store.monthlyReport(curMonth);
    const modeLabel = settings.mode === "hour" ? "每小時" : "每堂";
    const unitLabel = settings.mode === "hour" ? "時數" : "堂數";

    const rows = rep.rows.map(r => `
      <tr>
        <td>${esc(r.student.avatar)} ${esc(r.student.name)} <span class="badge badge-${esc(r.student.level)}" style="margin-left:4px">${esc(r.student.level)}</span></td>
        <td class="num">${r.sessions}</td>
        <td class="num">${r.hours}</td>
        <td class="num pay-total">${settings.currency} ${r.pay.toLocaleString()}</td>
      </tr>`).join("");

    const tableHtml = rep.rows.length ? `
      <div style="overflow-x:auto">
      <table class="tbl">
        <thead><tr><th>學員</th><th class="num">堂數</th><th class="num">時數</th><th class="num">薪資</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td>合計</td><td class="num">${rep.totals.sessions}</td><td class="num">${rep.totals.hours}</td>
          <td class="num pay-total">${settings.currency} ${rep.totals.pay.toLocaleString()}</td></tr></tfoot>
      </table></div>` :
      `<div class="empty"><div class="big">🗓️</div><p>這個月份還沒有學習紀錄。</p></div>`;

    const monthOpts = (months.length ? months : [curMonth]).map(m => `<option value="${m}" ${m === curMonth ? "selected" : ""}>${m.replace("-", " 年 ")} 月</option>`).join("");

    c.innerHTML = `
      <div class="view-head">
        <div class="view-title">💰 月結薪資計算</div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm no-print" data-action="open-settings">⚙️ 津貼設定</button>
          <button class="btn btn-yellow btn-sm no-print" onclick="window.print()">🖨️ 列印結算單</button>
        </div>
      </div>
      <div class="panel">
        <div class="payroll-controls">
          <div class="form-field" style="flex:1;min-width:160px"><label>結算月份</label>
            <select class="input" id="payMonth">${monthOpts}</select></div>
        </div>
      </div>
      <div class="stat-row">
        <div class="stat-tile"><div class="num">${rep.totals.sessions}</div><div class="lbl">本月總堂數</div></div>
        <div class="stat-tile green"><div class="num">${rep.totals.hours}</div><div class="lbl">本月總時數</div></div>
        <div class="stat-tile purple"><div class="num" style="font-size:24px">${settings.currency}${rep.totals.pay.toLocaleString()}</div><div class="lbl">本月薪資合計</div></div>
      </div>
      <div class="panel">
        <div class="panel-title">🧾 ${esc(curMonth)} 結算單</div>
        <p class="muted" style="margin-top:-6px">計薪方式：${modeLabel} ${settings.currency} ${settings.allowancePerSession.toLocaleString()} · 薪資 = ${unitLabel} × 津貼</p>
        ${tableHtml}
      </div>`;
    bindActions(c);
    $("#payMonth").addEventListener("change", (e) => { window.__payMonth = e.target.value; renderPayroll(); });
  }

  // ================= 設定 =================
  function openSettings() {
    const s = Store.getSettings();
    modal("⚙️ 津貼與計薪設定", `
      <form id="setForm">
        <div class="form-field"><label>計薪方式</label>
          <div class="seg" id="modeSeg">
            <button type="button" class="seg-opt ${s.mode !== "hour" ? "sel" : ""}" data-mode="session">📗 按堂數計</button>
            <button type="button" class="seg-opt ${s.mode === "hour" ? "sel" : ""}" data-mode="hour">⏱️ 按時數計</button>
          </div>
        </div>
        <div class="form-grid" style="margin-top:12px">
          <div class="form-field"><label>幣別符號</label>
            <input class="input" id="setCur" maxlength="4" value="${esc(s.currency)}" /></div>
          <div class="form-field"><label id="rateLbl">${s.mode === "hour" ? "每小時津貼" : "每堂津貼"}</label>
            <input class="input" id="setRate" type="number" min="0" step="10" value="${esc(s.allowancePerSession)}" /></div>
        </div>
        <p class="muted" style="margin-top:10px;font-size:13px">薪資公式：<b>薪資 = <span id="fmlUnit">堂數</span> × 津貼</b>。此設定只影響目前帳號。</p>
      </form>`, [
      { label: "取消", cls: "btn-ghost", onClick: (close) => close() },
      { label: "儲存設定", cls: "btn-primary", onClick: (close) => {
        const mode = $("#modeSeg .sel")?.dataset.mode || "session";
        Store.saveSettings({
          mode,
          currency: $("#setCur").value.trim() || "NT$",
          allowancePerSession: Math.max(0, parseInt($("#setRate").value) || 0),
          ratePerHour: 0
        });
        close();
        toast("設定已儲存");
        if (currentView === "payroll") renderPayroll();
      }}
    ]);
    $("#modeSeg").addEventListener("click", (e) => {
      const b = e.target.closest("[data-mode]"); if (!b) return;
      $$("#modeSeg .seg-opt").forEach(x => x.classList.remove("sel")); b.classList.add("sel");
      const isHour = b.dataset.mode === "hour";
      $("#rateLbl").textContent = isHour ? "每小時津貼" : "每堂津貼";
      $("#fmlUnit").textContent = isHour ? "時數" : "堂數";
    });
  }

  // ================= 匯出 / 匯入 =================
  function doExport() {
    const data = Store.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `學習營備份_${data.account.name}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("備份已下載");
  }

  function doImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(reader.result);
        confirmModal("匯入備份？", "會覆蓋目前帳號的學員、日誌與設定。", () => {
          Store.importData(obj);
          toast("匯入成功！", "ok");
          switchView(currentView);
        });
      } catch (err) { toast("檔案讀取失敗：" + err.message, "err"); }
      e.target.value = "";
    };
    reader.readAsText(file);
  }

  // ================= 共用元件 =================
  function emptyState(icon, title, desc, btnLabel, action) {
    return `<div class="panel"><div class="empty">
      <div class="big">${icon}</div>
      <h3 style="margin-bottom:6px">${esc(title)}</h3>
      <p>${esc(desc)}</p>
      ${btnLabel ? `<button class="btn btn-primary" data-action="${action}" style="margin-top:12px">${esc(btnLabel)}</button>` : ""}
    </div></div>`;
  }

  function bindActions(root) {
    $$("[data-action]", root).forEach(el => el.addEventListener("click", () => {
      const a = el.dataset.action;
      if (a === "add-student") openStudentForm(null);
      if (a === "add-log") openLogForm(null);
      if (a === "go-students") switchView("students");
      if (a === "go-recommend") switchView("recommend");
      if (a === "open-settings") openSettings();
    }));
  }

  // 通用彈窗：buttons = [{label, cls, onClick(close)}]
  function modal(title, bodyHtml, buttons = []) {
    const root = $("#modalRoot");
    const back = document.createElement("div");
    back.className = "modal-back";
    back.innerHTML = `<div class="modal">
      <div class="modal-head"><h3>${title}</h3><button class="modal-x">✕</button></div>
      <div class="modal-body">${bodyHtml}</div>
      ${buttons.length ? `<div class="modal-foot"></div>` : ""}
    </div>`;
    root.appendChild(back);
    const close = () => back.remove();
    $(".modal-x", back).addEventListener("click", close);
    back.addEventListener("click", (e) => { if (e.target === back) close(); });
    const foot = $(".modal-foot", back);
    buttons.forEach(b => {
      const btn = document.createElement("button");
      btn.className = "btn " + (b.cls || "btn-ghost");
      btn.textContent = b.label;
      btn.addEventListener("click", () => b.onClick(close));
      foot.appendChild(btn);
    });
    return close;
  }

  function confirmModal(title, desc, onYes) {
    modal(title, `<p class="muted" style="margin:0">${esc(desc)}</p>`, [
      { label: "取消", cls: "btn-ghost", onClick: (close) => close() },
      { label: "確定", cls: "btn-danger", onClick: (close) => { close(); onYes(); } }
    ]);
  }

  // ================= 啟動 =================
  function init() {
    bindAuth();
    bindShell();
    const acct = Store.currentAccount();
    if (acct) enterApp(acct); else renderAuth();
  }
  document.addEventListener("DOMContentLoaded", init);
})();
