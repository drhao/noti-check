// Service worker：右鍵選單 → 把選取文字帶進側邊欄
// 選取文字可能是病例內容，只放 storage.session（記憶體，關閉瀏覽器即清除），不寫入磁碟
const MENUS = {
  "noti-check-lookup": { title: "查詢病例定義：「%s」", kind: "lookup" },
  "noti-check-screen": { title: "用這段文字比對通報定義", kind: "case" },
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    for (const [id, { title }] of Object.entries(MENUS)) {
      chrome.contextMenus.create({ id, title, contexts: ["selection"] });
    }
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const menu = MENUS[info.menuItemId];
  const text = (info.selectionText || "").trim();
  if (!menu || !text) return;

  // 關鍵：sidePanel.open() 必須在使用者手勢的同步鏈中呼叫，
  // 任何 await 都會打斷手勢而被瀏覽器擋下，所以先開、後寫 storage。
  const opening =
    tab && tab.id != null
      ? chrome.sidePanel.open({ tabId: tab.id })
      : tab && tab.windowId != null
      ? chrome.sidePanel.open({ windowId: tab.windowId })
      : Promise.reject(new Error("no tab"));

  opening
    .catch((e) => console.warn("開啟側邊欄失敗（可能需使用者手動開啟）", e))
    .finally(() => chrome.storage.session.set({ pending: { kind: menu.kind, text } }));
});
