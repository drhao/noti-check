// 遮蔽病例文字中有固定格式的識別資料。姓名等沒有固定格式的內容無法可靠偵測，要由使用者自行刪除。
// 日期與檢驗數值是比對定義的依據，寧可漏遮也不要誤遮。
const RULES = [
  // 有標題的欄位（病歷號、健保卡號、姓名）：保留標題，只遮後面的值
  {
    label: "病歷號",
    re: /(?<=(?:病歷號碼?|病歷編號|病歷\s?No\.?|chart\s*(?:no|number)\.?|MRN|medical\s+record\s+(?:no|number)\.?)\s*[:：#]?\s*)(?=[A-Z-]*\d)[A-Z0-9-]{4,}/gi,
  },
  { label: "健保卡號", re: /(?<=健保卡(?:號碼?|卡號)?\s*[:：#]?\s*)\d{4}[\s-]?\d{4}[\s-]?\d{4}(?!\d)/g },
  { label: "姓名", re: /(?<=姓名\s*[:：]\s*)[^\s,，、;；。/()（）]{2,20}/g },
  { label: "姓名", re: /(?<=姓名\s+)[\u4e00-\u9fff]{2,4}(?![\u4e00-\u9fff])/g },
  {
    label: "姓名",
    re: /(?<=patient(?:'s)?\s+name\s*[:：]\s*)[A-Z][A-Z.'-]*(?:,?[ ][A-Z][A-Z.'-]*){0,3}/gi,
  },
  // 有固定格式的值
  { label: "證號", re: /(?<![A-Z0-9])[A-Z][1289A-D]\d{8}(?!\d)/gi },
  { label: "電子郵件", re: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi },
  { label: "電話", re: /(?<![\d.-])(?:\+886[\s-]?|0)9\d{2}[\s-]?\d{3}[\s-]?\d{3}(?![\d.])/g },
  { label: "電話", re: /(?<![\d./-])(?:\(0\d{1,3}\)\s?|0\d{1,3}-)\d{3,4}-?\d{3,4}(?:\s?(?:#|分機)\s?\d{1,6})?(?![\d.-])/g },
];

/**
 * @returns {{text:string, count:number, parts:Array<{text:string, masked:boolean}>}}
 * parts 供畫面標示遮蔽處，依序接起來就是 text
 */
export function redact(input) {
  const src = String(input || "");
  const hits = [];
  for (const { label, re } of RULES) {
    for (const m of src.matchAll(re)) hits.push({ start: m.index, end: m.index + m[0].length, label });
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);

  const parts = [];
  let pos = 0;
  let count = 0;
  for (const h of hits) {
    if (h.start < pos) continue; // 與前一處重疊
    if (h.start > pos) parts.push({ text: src.slice(pos, h.start), masked: false });
    parts.push({ text: `[已遮蔽${h.label}]`, masked: true });
    pos = h.end;
    count += 1;
  }
  if (pos < src.length) parts.push({ text: src.slice(pos), masked: false });
  return { text: parts.map((p) => p.text).join(""), count, parts };
}
