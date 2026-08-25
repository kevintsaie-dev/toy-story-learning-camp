/* ===================================================================
   適性推薦知識庫 — 預設學習路線樹 + 推薦資源
   依「學習主題」與「當前程度（初級 / 中級 / 高級）」匹配。
   每個主題各程度含：path（學習路線樹步驟）與 resources（推薦資源）。
   =================================================================== */
const KNOWLEDGE_BASE = {
  topics: {
    "程式設計 Python": {
      icon: "🐍",
      levels: {
        "初級": {
          summary: "從零開始建立程式思維，學會用 Python 解決生活小問題。",
          path: [
            { title: "認識程式與環境", desc: "安裝 Python、認識 IDLE / VS Code，寫出第一支 Hello World。" },
            { title: "變數與資料型態", desc: "數字、字串、布林值，學會 input / print 互動。" },
            { title: "條件判斷 if / else", desc: "用邏輯讓程式做決定，完成猜數字小遊戲。" },
            { title: "迴圈 for / while", desc: "重複執行、九九乘法表、累加計算。" },
            { title: "清單與函式", desc: "list 操作與自訂 function，把程式模組化。" }
          ],
          resources: [
            { title: "Python 官方新手教學", type: "文件", url: "https://docs.python.org/zh-tw/3/tutorial/", ico: "📘" },
            { title: "Code.org 程式一小時", type: "互動", url: "https://code.org/learn", ico: "🎮" },
            { title: "freeCodeCamp Python 入門", type: "影片", url: "https://www.freecodecamp.org/learn/", ico: "🎬" }
          ]
        },
        "中級": {
          summary: "掌握資料結構與模組化，開始寫出有結構的小型專案。",
          path: [
            { title: "字典與集合", desc: "dict / set 應用，資料查找與去重。" },
            { title: "檔案讀寫與例外處理", desc: "讀寫 txt / csv，try-except 讓程式更穩健。" },
            { title: "模組與套件", desc: "import 標準庫、pip 安裝第三方套件。" },
            { title: "物件導向 OOP 入門", desc: "class 與物件，建立自己的資料模型。" },
            { title: "小專案：待辦清單 App", desc: "整合所學，完成可儲存的 CLI 應用。" }
          ],
          resources: [
            { title: "Automate the Boring Stuff", type: "電子書", url: "https://automatetheboringstuff.com/", ico: "📗" },
            { title: "Real Python 教學站", type: "文章", url: "https://realpython.com/", ico: "🧠" },
            { title: "LeetCode 簡單題練習", type: "練習", url: "https://leetcode.cn/", ico: "⌨️" }
          ]
        },
        "高級": {
          summary: "進入實戰工程：測試、非同步、Web / 資料分析與部署。",
          path: [
            { title: "進階 OOP 與設計模式", desc: "繼承、多型、常見設計模式。" },
            { title: "測試與品質", desc: "pytest 單元測試、型別註記 typing。" },
            { title: "非同步與並行", desc: "asyncio、多執行緒 / 多程序基礎。" },
            { title: "Web 或資料應用", desc: "FastAPI / Flask 建 API，或 pandas 資料分析。" },
            { title: "打包與部署", desc: "虛擬環境、requirements、部署到雲端。" }
          ],
          resources: [
            { title: "FastAPI 官方文件", type: "文件", url: "https://fastapi.tiangolo.com/", ico: "🚀" },
            { title: "pandas 使用手冊", type: "文件", url: "https://pandas.pydata.org/docs/", ico: "🐼" },
            { title: "Full Stack Python", type: "指南", url: "https://www.fullstackpython.com/", ico: "🏗️" }
          ]
        }
      }
    },

    "英語會話 English": {
      icon: "🗣️",
      levels: {
        "初級": {
          summary: "建立勇敢開口的信心，掌握日常自我介紹與基礎句型。",
          path: [
            { title: "字母與發音 KK / 自然發音", desc: "認識母音子音，敢念、念得出來。" },
            { title: "常用問候與自我介紹", desc: "Hello / How are you，介紹名字與興趣。" },
            { title: "數字、時間、日期", desc: "問時間、講日期、買東西數金額。" },
            { title: "基本句型 be / do 動詞", desc: "I am… / Do you…？造出完整句子。" },
            { title: "情境對話：點餐與問路", desc: "餐廳、商店、問路的實用短句。" }
          ],
          resources: [
            { title: "BBC Learning English", type: "影片", url: "https://www.bbc.co.uk/learningenglish", ico: "🎬" },
            { title: "Duolingo 英語", type: "互動", url: "https://www.duolingo.com/", ico: "🦉" },
            { title: "ESL Fast 短文聽力", type: "聽力", url: "https://www.eslfast.com/", ico: "🎧" }
          ]
        },
        "中級": {
          summary: "延伸話題廣度，能就熟悉主題流暢表達意見。",
          path: [
            { title: "時態總複習", desc: "現在 / 過去 / 未來與完成式的差異。" },
            { title: "描述與比較", desc: "形容詞、比較級，描述人事物。" },
            { title: "表達意見與感受", desc: "I think / In my opinion，說出想法。" },
            { title: "情境角色扮演", desc: "訂旅館、看醫生、面試模擬。" },
            { title: "短講練習 2 分鐘", desc: "就一個主題有條理地說出想法。" }
          ],
          resources: [
            { title: "TED-Ed 短講", type: "影片", url: "https://ed.ted.com/", ico: "🎓" },
            { title: "VoiceTube 看影片學英文", type: "影片", url: "https://tw.voicetube.com/", ico: "📺" },
            { title: "Cambridge 中級文法", type: "文件", url: "https://dictionary.cambridge.org/grammar/", ico: "📘" }
          ]
        },
        "高級": {
          summary: "邁向流利與精準，能討論抽象議題並做正式簡報。",
          path: [
            { title: "慣用語與片語動詞", desc: "讓表達更地道自然。" },
            { title: "議題辯論與論述", desc: "正反論點、有邏輯地說服。" },
            { title: "簡報與公開演說", desc: "架構、轉場、肢體語言。" },
            { title: "聽力精聽與跟讀", desc: "新聞 / Podcast 影子跟讀。" },
            { title: "寫作與口說整合", desc: "先寫大綱再流暢口說。" }
          ],
          resources: [
            { title: "TED Talks", type: "影片", url: "https://www.ted.com/talks", ico: "🎤" },
            { title: "The Economist", type: "閱讀", url: "https://www.economist.com/", ico: "📰" },
            { title: "BBC 6 Minute English", type: "Podcast", url: "https://www.bbc.co.uk/learningenglish/english/features/6-minute-english", ico: "🎙️" }
          ]
        }
      }
    },

    "數學 Math": {
      icon: "➗",
      levels: {
        "初級": {
          summary: "打穩四則運算與分數基礎，建立數感。",
          path: [
            { title: "四則運算與運算順序", desc: "加減乘除、先乘除後加減。" },
            { title: "分數與小數", desc: "通分、約分、互相轉換。" },
            { title: "因數與倍數", desc: "最大公因數、最小公倍數。" },
            { title: "基本幾何圖形", desc: "周長、面積、角度概念。" },
            { title: "應用題與圖表", desc: "把文字題轉成算式。" }
          ],
          resources: [
            { title: "Khan Academy 數學", type: "互動", url: "https://zh.khanacademy.org/math", ico: "🧮" },
            { title: "均一教育平台", type: "影片", url: "https://www.junyiacademy.org/", ico: "🎬" },
            { title: "Math is Fun", type: "文件", url: "https://www.mathsisfun.com/", ico: "📐" }
          ]
        },
        "中級": {
          summary: "跨入代數與比例思維，處理未知數。",
          path: [
            { title: "一元一次方程式", desc: "移項、解未知數。" },
            { title: "比與比例", desc: "正比、反比與應用。" },
            { title: "座標與函數入門", desc: "在平面上畫點與直線。" },
            { title: "統計與機率初步", desc: "平均數、中位數、簡單機率。" },
            { title: "幾何證明基礎", desc: "全等、相似的判別。" }
          ],
          resources: [
            { title: "Khan Academy 代數", type: "互動", url: "https://zh.khanacademy.org/math/algebra", ico: "🧮" },
            { title: "Desmos 繪圖計算機", type: "工具", url: "https://www.desmos.com/calculator", ico: "📈" },
            { title: "均一：國中數學", type: "影片", url: "https://www.junyiacademy.org/", ico: "🎬" }
          ]
        },
        "高級": {
          summary: "銜接高中與進階：函數、三角與微積分預備。",
          path: [
            { title: "二次函數與方程式", desc: "拋物線、判別式。" },
            { title: "指數與對數", desc: "運算律與圖形。" },
            { title: "三角函數", desc: "sin / cos / tan 與單位圓。" },
            { title: "數列與級數", desc: "等差、等比與求和。" },
            { title: "微積分預備", desc: "極限與變化率的直覺。" }
          ],
          resources: [
            { title: "3Blue1Brown 微積分本質", type: "影片", url: "https://www.3blue1brown.com/topics/calculus", ico: "🎬" },
            { title: "Khan Academy 微積分", type: "互動", url: "https://zh.khanacademy.org/math/calculus-1", ico: "🧮" },
            { title: "Paul's Online Math Notes", type: "文件", url: "https://tutorial.math.lamar.edu/", ico: "📓" }
          ]
        }
      }
    },

    "鋼琴 Piano": {
      icon: "🎹",
      levels: {
        "初級": {
          summary: "認識鍵盤與樂理基礎，雙手能彈簡單旋律。",
          path: [
            { title: "坐姿、手型與鍵盤位置", desc: "中央 C、正確手型。" },
            { title: "認識五線譜與音名", desc: "高音譜記號、基本節奏。" },
            { title: "右手單音旋律", desc: "簡單童謠彈奏。" },
            { title: "左手伴奏基礎", desc: "基本和弦與分解。" },
            { title: "雙手合奏小曲", desc: "小星星、歡樂頌。" }
          ],
          resources: [
            { title: "musictheory.net 樂理", type: "互動", url: "https://www.musictheory.net/lessons", ico: "🎼" },
            { title: "Piano Marvel 試用", type: "工具", url: "https://pianomarvel.com/", ico: "🎹" },
            { title: "Hoffman Academy", type: "影片", url: "https://www.hoffmanacademy.com/", ico: "🎬" }
          ]
        },
        "中級": {
          summary: "強化讀譜與和聲，能詮釋有情感的樂曲。",
          path: [
            { title: "音階與琶音練習", desc: "各大調音階、指法。" },
            { title: "常用和弦與轉位", desc: "I-IV-V-vi 進行。" },
            { title: "踏板運用", desc: "延音踏板換踏時機。" },
            { title: "樂曲詮釋與強弱", desc: "力度記號與句法。" },
            { title: "小奏鳴曲挑戰", desc: "古典小品完整演奏。" }
          ],
          resources: [
            { title: "IMSLP 免費樂譜庫", type: "樂譜", url: "https://imslp.org/", ico: "📄" },
            { title: "musictheory.net 進階", type: "互動", url: "https://www.musictheory.net/exercises", ico: "🎼" },
            { title: "Pianote", type: "影片", url: "https://www.pianote.com/", ico: "🎬" }
          ]
        },
        "高級": {
          summary: "追求技巧與音樂性，準備演出與檢定曲目。",
          path: [
            { title: "高階技巧", desc: "八度、快速音群、顫音。" },
            { title: "複音音樂與賦格", desc: "巴赫作品的聲部處理。" },
            { title: "浪漫派表現力", desc: "彈性速度 rubato 與音色。" },
            { title: "背譜與舞台表現", desc: "記憶策略與台風。" },
            { title: "檢定 / 音樂會曲目", desc: "完整曲目打磨。" }
          ],
          resources: [
            { title: "IMSLP 樂譜庫", type: "樂譜", url: "https://imslp.org/", ico: "📄" },
            { title: "tonebase Piano", type: "課程", url: "https://www.tonebase.co/piano", ico: "🎹" },
            { title: "ABRSM 檢定資源", type: "文件", url: "https://www.abrsm.org/", ico: "🏅" }
          ]
        }
      }
    },

    "繪畫 Art": {
      icon: "🎨",
      levels: {
        "初級": {
          summary: "從觀察與線條開始，享受畫畫的樂趣。",
          path: [
            { title: "認識工具與握筆", desc: "鉛筆、蠟筆、色鉛筆。" },
            { title: "線條與基本形狀", desc: "直線、曲線、幾何組合。" },
            { title: "觀察與臨摹", desc: "畫出眼前的簡單物件。" },
            { title: "認識色彩", desc: "三原色與混色。" },
            { title: "完成第一張作品", desc: "主題創作與上色。" }
          ],
          resources: [
            { title: "Kids Art Hub", type: "影片", url: "https://www.artforkidshub.com/", ico: "🎬" },
            { title: "Google Arts & Culture", type: "欣賞", url: "https://artsandculture.google.com/", ico: "🖼️" },
            { title: "Ctrl+Paint 免費課", type: "教學", url: "https://www.ctrlpaint.com/", ico: "🖌️" }
          ]
        },
        "中級": {
          summary: "掌握明暗與構圖，作品更有立體感。",
          path: [
            { title: "光影與明暗", desc: "球體、方體的漸層。" },
            { title: "透視基礎", desc: "一點 / 兩點透視。" },
            { title: "構圖與比例", desc: "三分法、視覺重心。" },
            { title: "色彩學進階", desc: "對比色、色調氛圍。" },
            { title: "主題創作", desc: "靜物 / 風景寫生。" }
          ],
          resources: [
            { title: "Proko 素描教學", type: "影片", url: "https://www.proko.com/", ico: "✏️" },
            { title: "Ctrl+Paint", type: "教學", url: "https://www.ctrlpaint.com/", ico: "🖌️" },
            { title: "Color Hunt 配色", type: "工具", url: "https://colorhunt.co/", ico: "🎨" }
          ]
        },
        "高級": {
          summary: "發展個人風格，完成主題性完整作品集。",
          path: [
            { title: "人體結構與動態", desc: "比例、骨架、動勢。" },
            { title: "進階光影與材質", desc: "金屬、玻璃、皮膚質感。" },
            { title: "數位繪圖流程", desc: "圖層、筆刷、上色流程。" },
            { title: "個人風格探索", desc: "從臨摹到原創。" },
            { title: "作品集製作", desc: "系列創作與呈現。" }
          ],
          resources: [
            { title: "New Masters Academy", type: "課程", url: "https://www.nma.art/", ico: "🏛️" },
            { title: "ArtStation Learning", type: "課程", url: "https://www.artstation.com/learning", ico: "💻" },
            { title: "Krita 免費繪圖軟體", type: "工具", url: "https://krita.org/", ico: "🖥️" }
          ]
        }
      }
    }
  }
};

/** 取得所有主題名稱 */
function kbTopics() { return Object.keys(KNOWLEDGE_BASE.topics); }

/** 依主題 + 程度取得推薦內容；找不到程度時退回該主題的初級 */
function kbLookup(topic, level) {
  const t = KNOWLEDGE_BASE.topics[topic];
  if (!t) return null;
  const lv = t.levels[level] || t.levels["初級"];
  return { icon: t.icon, level: t.levels[level] ? level : "初級", ...lv };
}

/** 依程度給出「下一階段」建議 */
function kbNextLevel(level) {
  if (level === "初級") return "中級";
  if (level === "中級") return "高級";
  return null;
}

/* 主題關鍵字提示 — 供課程大綱依內容自動比對推薦主題 */
const TOPIC_HINTS = {
  "程式設計 Python": ["python", "程式", "程式設計", "程式碼", "變數", "資料型態", "函式", "函數", "迴圈", "條件", "演算法", "物件", "class", "code", "coding", "字串", "清單", "list", "程式語言", "除錯"],
  "英語會話 English": ["english", "英語", "英文", "會話", "對話", "文法", "grammar", "發音", "音標", "單字", "字彙", "vocabulary", "口說", "聽力", "時態", "句型", "會話練習"],
  "數學 Math": ["數學", "math", "算術", "方程式", "函數", "代數", "幾何", "分數", "小數", "三角", "微積分", "統計", "機率", "座標", "比例", "因數", "倍數"],
  "鋼琴 Piano": ["鋼琴", "piano", "樂理", "音樂", "音階", "和弦", "琶音", "五線譜", "節奏", "踏板", "樂譜", "指法", "視譜", "彈奏"],
  "繪畫 Art": ["繪畫", "繪圖", "畫畫", "art", "素描", "構圖", "透視", "光影", "明暗", "色彩", "上色", "人體", "drawing", "sketch", "水彩", "線條"]
};

/**
 * 依一段文字內容比對最相關的知識庫主題。
 * 回傳 { topic, score } 或 null（無明顯匹配）。
 */
function kbMatchTopic(text) {
  const lower = String(text || "").toLowerCase();
  let best = null;
  for (const [topic, hints] of Object.entries(TOPIC_HINTS)) {
    let score = 0;
    for (const h of hints) {
      const needle = h.toLowerCase();
      let idx = lower.indexOf(needle), n = 0;
      while (idx !== -1 && n < 8) { score++; n++; idx = lower.indexOf(needle, idx + needle.length); }
    }
    if (!best || score > best.score) best = { topic, score };
  }
  return best && best.score > 0 ? best : null;
}
