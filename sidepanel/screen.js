// 「比對病例」分頁：把病例文字、規則與條文組成提示詞，讓使用者貼到自己的 AI
// 病例文字只存在這個頁面的記憶體裡，不寫入儲存空間，也不連網傳送
import { buildPrompt } from "../shared/prompt.js";
import { redact } from "../shared/redact.js";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function mountScreen(root) {
  let diseases = [];
  let wanted = ""; // 指定疾病可能比資料先到

  const body = el("div", "screen-body");
  root.appendChild(body);

  const caseLabel = el("label", "screen-label", "病例文字");
  caseLabel.htmlFor = "case-text";
  const caseText = el("textarea", "case-text");
  caseText.id = "case-text";
  caseText.rows = 9;
  caseText.placeholder = "貼上病歷摘要、檢驗結果或口述內容。症狀、日期、檢驗、旅遊史與接觸史寫得越完整，比對越準。";
  caseText.autocomplete = "off";
  caseText.spellcheck = false;
  const maskNote = el("p", "screen-hint");
  const preview = el("div", "mask-preview");
  body.append(caseLabel, caseText, maskNote, preview);

  const targetLabel = el("label", "screen-label", "想確認的疾病（可不選）");
  targetLabel.htmlFor = "case-target";
  const target = el("select", "case-target");
  target.id = "case-target";
  body.append(targetLabel, target, el("p", "screen-hint", "不論有沒有選，都會一併找出其他可能符合的疾病。"));

  const compactLabel = el("label", "screen-check");
  const compact = el("input");
  compact.type = "checkbox";
  compact.id = "case-compact";
  compactLabel.append(compact, "精簡版（AI 顯示內容太長時再勾選）");
  body.appendChild(compactLabel);

  const actions = el("div", "screen-actions");
  const copy = el("button", "primary-btn", "複製比對提示詞");
  const clear = el("button", "plain-btn", "清除");
  actions.append(copy, clear);
  const status = el("p", "screen-status");
  status.setAttribute("role", "status");
  body.append(actions, status);

  const notice = el("div", "screen-notice");
  notice.append(
    el("p", "", "複製後貼到你使用的 AI。本工具不會傳送病例；貼到外部 AI 後，資料由該服務處理，請先確認所屬機構的規範。"),
    el("p", "", "AI 的回答是依條文字面的提示，不是診斷，引用的條文也未經本工具核對。是否通報請由醫師或防疫人員判定，並以疾管署最新公告為準。")
  );
  body.appendChild(notice);

  function refresh() {
    const r = redact(caseText.value);
    const empty = !caseText.value.trim();
    maskNote.textContent =
      !empty && r.count
        ? `已自動遮蔽 ${r.count} 處，AI 會看到下面的內容。其他姓名、地址等請自行刪除：`
        : "身分證字號、電話、病歷號會自動遮蔽。姓名、地址等無法可靠辨識，請自行刪除；出生日期建議改成年齡。";
    preview.hidden = empty || !r.count;
    preview.textContent = "";
    if (!preview.hidden) for (const p of r.parts) preview.appendChild(p.masked ? el("mark", "", p.text) : document.createTextNode(p.text));
    copy.disabled = empty || !diseases.length;
    clear.disabled = empty && !target.value;
    status.textContent = "";
  }

  function renderTargets() {
    const current = wanted || target.value;
    target.textContent = "";
    const none = el("option", "", "不指定");
    none.value = "";
    target.appendChild(none);
    const groups = new Map();
    for (const d of diseases) {
      const cat = d.source_category || "其他";
      if (!groups.has(cat)) {
        const g = el("optgroup");
        g.label = cat;
        groups.set(cat, g);
        target.appendChild(g);
      }
      const o = el("option", "", d.name);
      o.value = d.name;
      groups.get(cat).appendChild(o);
    }
    target.value = diseases.some((d) => d.name === current) ? current : "";
    if (diseases.length) wanted = "";
  }

  caseText.addEventListener("input", refresh);
  target.addEventListener("change", refresh);
  compact.addEventListener("change", refresh);
  clear.addEventListener("click", () => {
    caseText.value = "";
    target.value = "";
    refresh();
    caseText.focus();
  });
  copy.addEventListener("click", async () => {
    const prompt = buildPrompt({
      diseases,
      caseText: redact(caseText.value).text,
      target: target.value,
      compact: compact.checked,
      today: today(),
    });
    try {
      await navigator.clipboard.writeText(prompt);
      status.textContent = `已複製（約 ${Math.round(prompt.length / 1000)} 千字）。貼到 AI 的對話框送出即可。`;
    } catch (e) {
      console.warn("複製失敗", e);
      status.textContent = "複製失敗，請再按一次。";
    }
  });

  renderTargets();
  refresh();

  return {
    setDiseases(list) {
      diseases = list;
      const before = status.textContent;
      renderTargets();
      refresh();
      status.textContent = before; // 背景更新資料時保留「已複製」訊息
    },
    setTarget(name) {
      wanted = name;
      renderTargets();
      refresh();
    },
    setCase(text) {
      caseText.value = text;
      refresh();
    },
  };
}
