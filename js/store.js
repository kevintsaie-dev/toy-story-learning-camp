/* ===================================================================
   Store — 資料存取層（localStorage）
   多帳號隔離：每個帳號有獨立命名空間，資料互不干擾。
   =================================================================== */
const Store = (() => {
  const ACCTS_KEY = "slp:accounts";
  const CURRENT_KEY = "slp:currentAccount";

  const read = (k, fallback) => {
    try {
      const raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  };
  const write = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { return false; }
  };

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // 簡易雜湊（安全碼比對用，非加密等級，僅避免明碼）
  const hashPin = (pin) => {
    if (!pin) return "";
    let h = 5381;
    for (let i = 0; i < pin.length; i++) h = ((h << 5) + h + pin.charCodeAt(i)) >>> 0;
    return "h" + h.toString(36);
  };

  // ---------- 帳號 ----------
  const listAccounts = () => read(ACCTS_KEY, []);
  const saveAccounts = (list) => write(ACCTS_KEY, list);

  const createAccount = (name, pin, avatar) => {
    const list = listAccounts();
    const acct = { id: uid(), name: name.trim(), pin: hashPin(pin), avatar: avatar || "🚀", createdAt: Date.now() };
    list.push(acct);
    saveAccounts(list);
    // 初始化該帳號的預設設定
    write(nk(acct.id, "settings"), defaultSettings());
    return acct;
  };

  const deleteAccount = (id) => {
    saveAccounts(listAccounts().filter(a => a.id !== id));
    ["students", "logs", "settings"].forEach(seg => localStorage.removeItem(nk(id, seg)));
    if (getCurrentId() === id) localStorage.removeItem(CURRENT_KEY);
  };

  const verifyPin = (acct, pin) => acct.pin === hashPin(pin);
  const getCurrentId = () => read(CURRENT_KEY, null);
  const setCurrent = (id) => write(CURRENT_KEY, id);
  const clearCurrent = () => localStorage.removeItem(CURRENT_KEY);
  const currentAccount = () => listAccounts().find(a => a.id === getCurrentId()) || null;

  // 命名空間 key
  const nk = (acctId, seg) => `slp:acct:${acctId}:${seg}`;
  const cur = (seg) => nk(getCurrentId(), seg);

  const defaultSettings = () => ({ allowancePerSession: 500, currency: "NT$", ratePerHour: 0, mode: "session" });

  // ---------- 設定 ----------
  const getSettings = () => Object.assign(defaultSettings(), read(cur("settings"), {}));
  const saveSettings = (s) => write(cur("settings"), s);

  // ---------- 學員 ----------
  const listStudents = () => read(cur("students"), []);
  const getStudent = (id) => listStudents().find(s => s.id === id) || null;
  const saveStudents = (list) => write(cur("students"), list);

  const upsertStudent = (data) => {
    const list = listStudents();
    if (data.id) {
      const i = list.findIndex(s => s.id === data.id);
      if (i >= 0) list[i] = Object.assign(list[i], data);
    } else {
      data.id = uid();
      data.createdAt = Date.now();
      list.push(data);
    }
    saveStudents(list);
    return data;
  };
  const deleteStudent = (id) => {
    saveStudents(listStudents().filter(s => s.id !== id));
    saveLogs(listLogs().filter(l => l.studentId !== id));
  };

  // ---------- 學習日誌 ----------
  const listLogs = () => read(cur("logs"), []);
  const saveLogs = (list) => write(cur("logs"), list);
  const logsFor = (studentId) => listLogs().filter(l => l.studentId === studentId)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const upsertLog = (data) => {
    const list = listLogs();
    if (data.id) {
      const i = list.findIndex(l => l.id === data.id);
      if (i >= 0) list[i] = Object.assign(list[i], data);
    } else {
      data.id = uid();
      data.createdAt = Date.now();
      list.push(data);
    }
    saveLogs(list);
    return data;
  };
  const deleteLog = (id) => saveLogs(listLogs().filter(l => l.id !== id));

  // ---------- 課程大綱 ----------
  const listSyllabi = () => read(cur("syllabi"), []).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const saveSyllabi = (list) => write(cur("syllabi"), list);
  const getSyllabus = (id) => listSyllabi().find(x => x.id === id) || null;
  const upsertSyllabus = (data) => {
    const list = read(cur("syllabi"), []);
    if (data.id) {
      const i = list.findIndex(x => x.id === data.id);
      if (i >= 0) list[i] = Object.assign(list[i], data);
      else list.push(data);
    } else {
      data.id = uid();
      data.createdAt = Date.now();
      list.push(data);
    }
    saveSyllabi(list);
    return data;
  };
  const deleteSyllabus = (id) => saveSyllabi(read(cur("syllabi"), []).filter(x => x.id !== id));

  // ---------- 統計 ----------
  // 某學員：總堂數、總時數
  const studentStats = (studentId) => {
    const logs = logsFor(studentId);
    const hours = logs.reduce((s, l) => s + (Number(l.hours) || 0), 0);
    return { sessions: logs.length, hours: Math.round(hours * 10) / 10 };
  };

  // 月結：指定 YYYY-MM，回傳每位學員該月堂數/時數與薪資
  const monthlyReport = (ym) => {
    const settings = getSettings();
    const students = listStudents();
    const logs = listLogs().filter(l => (l.date || "").slice(0, 7) === ym);
    const rows = students.map(s => {
      const mine = logs.filter(l => l.studentId === s.id);
      const hours = Math.round(mine.reduce((a, l) => a + (Number(l.hours) || 0), 0) * 10) / 10;
      const sessions = mine.length;
      const pay = settings.mode === "hour"
        ? Math.round(hours * settings.allowancePerSession)
        : sessions * settings.allowancePerSession;
      return { student: s, sessions, hours, pay };
    }).filter(r => r.sessions > 0);

    const totals = rows.reduce((t, r) => ({
      sessions: t.sessions + r.sessions,
      hours: Math.round((t.hours + r.hours) * 10) / 10,
      pay: t.pay + r.pay
    }), { sessions: 0, hours: 0, pay: 0 });

    return { ym, settings, rows, totals };
  };

  // 有日誌紀錄的月份清單（新到舊）
  const monthsWithLogs = () => {
    const set = new Set(listLogs().map(l => (l.date || "").slice(0, 7)).filter(Boolean));
    return [...set].sort().reverse();
  };

  // ---------- 匯出 / 匯入 ----------
  const exportData = () => {
    const acct = currentAccount();
    return {
      _app: "toy-story-learning-camp",
      _version: 1,
      exportedAt: new Date().toISOString(),
      account: { name: acct.name, avatar: acct.avatar },
      settings: getSettings(),
      students: listStudents(),
      logs: listLogs(),
      syllabi: listSyllabi()
    };
  };
  const importData = (obj) => {
    if (!obj || obj._app !== "toy-story-learning-camp") throw new Error("檔案格式不符");
    if (Array.isArray(obj.students)) saveStudents(obj.students);
    if (Array.isArray(obj.logs)) saveLogs(obj.logs);
    if (Array.isArray(obj.syllabi)) saveSyllabi(obj.syllabi);
    if (obj.settings) saveSettings(Object.assign(defaultSettings(), obj.settings));
  };

  return {
    uid, listAccounts, createAccount, deleteAccount, verifyPin,
    getCurrentId, setCurrent, clearCurrent, currentAccount,
    getSettings, saveSettings,
    listStudents, getStudent, upsertStudent, deleteStudent,
    listLogs, logsFor, upsertLog, deleteLog,
    listSyllabi, getSyllabus, upsertSyllabus, deleteSyllabus,
    studentStats, monthlyReport, monthsWithLogs,
    exportData, importData
  };
})();
