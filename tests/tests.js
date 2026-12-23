// 在瀏覽器執行，不需要安裝任何工具：
//   python3 -m http.server 8000   → 開啟 http://localhost:8000/tests/
const data = await (await fetch("../data/diseases.json")).json();
const names = new Set(data.map((d) => d.name));
const lib = await import("../shared/data.js");
const { ALIASES } = await import("../shared/aliases.js").catch(() => ({ ALIASES: null }));
const manifest = await (await fetch("../manifest.json")).json();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const search = (q) => lib.searchDiseases(data, q).map((d) => d.name);

function equal(actual, expected, what = "") {
  const [a, e] = [JSON.stringify(actual), JSON.stringify(expected)];
  if (a !== e) throw new Error(`${what} 預期 ${e}，實際 ${a}`);
}
function ok(value, what) {
  if (!value) throw new Error(what);
}

// 開一個側邊欄；回傳操作用的小工具
async function panel(params, waitMs = 700) {
  const frame = document.createElement("iframe");
  frame.src = "harness.html?" + new URLSearchParams(params);
  document.body.appendChild(frame);
  await new Promise((r) => (frame.onload = r));
  await sleep(waitMs);
  const doc = frame.contentDocument;
  return {
    T: frame.contentWindow.T,
    win: frame.contentWindow,
    text: (sel) => doc.querySelector(sel)?.textContent ?? "",
    results: doc.querySelector(".results"),
    async type(q) {
      const input = doc.querySelector(".search-input");
      input.value = q;
      input.dispatchEvent(new Event("input"));
      await sleep(300);
    },
    async clickFirst(sel) {
      doc.querySelector(sel).click();
      await sleep(50);
    },
    // 模擬過了幾小時後，定期檢查被觸發
    async later(hours) {
      const now = frame.contentWindow.Date.now();
      frame.contentWindow.Date.now = () => now + hours * 3600 * 1000;
      frame.contentWindow.T.intervals.forEach((f) => f());
      await sleep(400);
    },
  };
}

const tests = {
  "內建資料是完整資料集": () => {
    ok(lib.isValidDataset(data), "內建資料未通過檢查");
    for (const n of ["流感併發重症", "流行性斑疹傷寒"]) ok(names.has(n), "缺少 " + n);
  },
  "每個縮寫都指向資料中存在的疾病": () => {
    for (const [alias, targets] of Object.entries(ALIASES))
      for (const t of targets) ok(names.has(t), `${alias} → ${t} 不存在`);
  },
  "每個縮寫都搜得到，而且排在最前面": () => {
    for (const [alias, targets] of Object.entries(ALIASES)) {
      const top = search(alias).slice(0, targets.length).sort();
      equal(top, [...targets].sort(), alias);
    }
  },
  "名稱與英文名搜尋": () => {
    equal(search("麻疹")[0], "麻疹");
    equal(search("Ｒａｂｉｅｓ")[0], "狂犬病", "全形");
    equal(search("Pertussis")[0], "百日咳");
    equal(search(""), []);
    equal(search("不存在的病"), []);
  },
  "不完整的資料集會被拒絕": () => {
    equal(lib.isValidDataset(data.slice(0, 3)), false, "筆數太少");
    equal(lib.isValidDataset({}), false, "不是陣列");
    equal(lib.isValidDataset(data.map(() => ({}))), false, "沒有名稱");
  },
  "manifest 要求的 Chrome 版本支援 sidePanel.open()": () => {
    ok(Number(manifest.minimum_chrome_version) >= 116, "minimum_chrome_version 應至少為 116");
  },
  "英文名使用正式名稱": async () => {
    const p = await panel({ cache: "fresh" });
    await p.type("百日咳");
    equal(p.text(".disease-eng"), "Pertussis");
  },
  "右鍵查詢在資料載入前到達，仍會顯示結果": async () => {
    const p = await panel({ cache: "fresh", load: 600, pending: "during", text: "登革熱" }, 1500);
    equal(p.text(".disease-name"), "登革熱");
  },
  "右鍵查詢在載入後到達，會顯示結果": async () => {
    const p = await panel({ cache: "fresh", pending: 400, text: "登革熱" }, 1000);
    equal(p.text(".disease-name"), "登革熱");
  },
  "離線時使用內建資料": async () => {
    const p = await panel({ remote: "off" });
    ok(p.text(".status-line").includes("內建備援"), p.text(".status-line"));
  },
  "線上只回傳幾筆時，不覆蓋既有資料": async () => {
    const p = await panel({ remote: "partial" });
    equal(p.T.fetches, 1, "抓取次數");
    ok(!p.T.store.diseasesCache, "不完整資料被寫入快取");
    ok(p.text(".status-line").includes(`共 ${data.length} 種`), p.text(".status-line"));
  },
  "側邊欄長時間開著會更新，未過期則不抓": async () => {
    const p = await panel({ cache: "fresh", remote: "ok" });
    await p.later(1);
    equal(p.T.fetches, 0, "1 小時後");
    await p.later(6);
    equal(p.T.fetches, 1, "7 小時後");
    ok(p.text(".status-line").includes("線上最新"), p.text(".status-line"));
  },
  "背景更新時留在正在看的疾病，並保留捲動位置": async () => {
    const p = await panel({ cache: "fresh", remote: "ok" });
    p.results.style.cssText = "height:200px;flex:none";
    await p.type("麻疹");
    await p.clickFirst(".result-btn");
    const name = p.text(".disease-name");
    ok(name, "沒有進入疾病頁");
    p.results.scrollTop = 120;
    await p.later(7);
    equal(p.text(".disease-name"), name);
    ok(p.text(".field-emphasis .field-body").startsWith("[新版]"), "內容沒有更新");
    equal(p.results.scrollTop, 120, "捲動位置");
    ok(p.text(".back-btn"), "返回清單按鈕不見了");
  },
};

const log = document.getElementById("log");
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  const li = document.createElement("li");
  try {
    await fn();
    li.className = "ok";
    li.textContent = "通過　" + name;
  } catch (e) {
    failed += 1;
    li.className = "fail";
    li.textContent = `失敗　${name}：${e.message}`;
  }
  log.appendChild(li);
}
const total = Object.keys(tests).length;
document.getElementById("summary").textContent = failed ? `${failed}/${total} 項失敗` : `全部通過（${total} 項）`;
